(() => {
  "use strict";

  const RAW = window.BOBS_DATA;
  const GROCERY = RAW;
  if (!RAW || !Array.isArray(RAW.produce)) {
    console.error("BOBS_DATA missing or invalid");
    return;
  }

  const $ = (id) => document.getElementById(id);
  const monthNow = new Date().getMonth() + 1;
  let viewedMonth = monthNow;
  let filter = "all";
  let search = "";
  let originSearch = "";

  const APP_VERSION = "2026.12.30-9";
  const KEY = "bobs_list_state_v4";

  const AISLE_DEFS = Array.isArray(GROCERY.aisles) && GROCERY.aisles.length
    ? GROCERY.aisles.map((a) => (typeof a === "string" ? { name: a, icon: "🛒", colours: ["#eeebe6", "#8d8478"] } : a))
    : [
        { name: "Fresh Produce", icon: "🥬", colours: ["#e3f3df", "#4e9a45"] },
        { name: "Bakery", icon: "🍞", colours: ["#fff0cc", "#d99a12"] },
        { name: "Chilled & Dairy", icon: "🥛", colours: ["#e0edff", "#3f7fd6"] },
        { name: "Meat & Fish", icon: "🐟", colours: ["#ffe1e4", "#d65368"] },
        { name: "Freezer", icon: "❄️", colours: ["#d9f4f4", "#1f9a9e"] },
        { name: "Cupboard", icon: "🥫", colours: ["#fbe5d6", "#c4672f"] },
        { name: "Drinks", icon: "🧃", colours: ["#eee3fb", "#8a5ac2"] },
        { name: "Household", icon: "🧽", colours: ["#e5e9ef", "#66758c"] },
        { name: "Other", icon: "🛒", colours: ["#eeebe6", "#8d8478"] }
      ];
  const AISLE_ORDER = AISLE_DEFS.map((a) => a.name);
  const AISLE_META = Object.fromEntries(AISLE_DEFS.map((a) => [a.name, a]));
  const SUBCATEGORY_ORDER = GROCERY.subcategories || {};
  const EXTRA_CATALOGUE = Array.isArray(GROCERY.catalogue) ? GROCERY.catalogue : [];
  const MONTHS = GROCERY.months || RAW.months || [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ];
  const SOURCES = RAW.meta?.sources || [];
  const STAPLES = Array.isArray(GROCERY.staples) ? GROCERY.staples : [];
  const ORGANIC_LABELS = GROCERY.organicLabels || {
    high: "Higher priority",
    moderate: "Moderate priority",
    low: "Lower priority",
    unranked: "Not specifically ranked"
  };

  // Legacy ID migration map for older localStorage entries only
  const DUPES = {
    parsnips: "parsnip",
    pears: "pear",
    "carrot-storage": "carrot",
    strawberries: "strawberry",
    raspberries: "raspberry",
    cherries: "cherry",
    passionfruit: "passion-fruit",
    mangoes: "mango",
    avocados: "avocado",
    peppers: "pepper",
    "sweet-potatoes": "sweet-potato",
    pomegranates: "pomegranate"
  };

  // Build a clean, non-mutated produce list once
  function buildProduceList(rawList) {
    const merged = new Map();
    for (const p of rawList) {
      const id = DUPES[p.id] || p.id;
      const existing = merged.get(id);
      if (!existing) {
        merged.set(id, {
          ...p,
          id,
          altNames: p.altNames ? [...p.altNames] : [],
          months: p.months ? { ...p.months } : {}
        });
        continue;
      }
      const months = { ...existing.months };
      for (const [k, val] of Object.entries(p.months || {})) {
        if (!months[k]) {
          months[k] = { ...val };
        } else if (val.origin && months[k].origin && !months[k].origin.includes(val.origin)) {
          months[k] = {
            ...months[k],
            origin: months[k].origin + "; also listed: " + val.origin + (val.verification ? " (unverified)" : "")
          };
        }
      }
      existing.months = months;
      if (p.name && p.name !== existing.name) {
        existing.altNames = [...new Set([...(existing.altNames || []), p.name])];
      }
      if (p.notes && !existing.notes) existing.notes = p.notes;
      if (p.organicPriority === "high") existing.organicPriority = "high";
    }
    return [...merged.values()];
  }

  const PRODUCE = buildProduceList(RAW.produce);

  // ---- State (with migration) ----
  let saved = { items: [], hiddenIds: [], aisleMap: {}, favourites: [], staples: [] };
  try {
    const raw =
      localStorage.getItem(KEY) ||
      localStorage.getItem("bobs_list_state_v3") ||
      localStorage.getItem("bobs_list_state_v2") ||
      localStorage.getItem("bobs_list_state_v1");
    if (raw) saved = { ...saved, ...JSON.parse(raw) };
  } catch (_) {}

  const state = {
    items: Array.isArray(saved.items) ? saved.items : [],
    hiddenIds: Array.isArray(saved.hiddenIds) ? saved.hiddenIds : [],
    aisleMap: saved.aisleMap || {},
    favourites: Array.isArray(saved.favourites) ? saved.favourites : [],
    staples: Array.isArray(saved.staples) ? saved.staples : [],
    view: saved.view === "list" ? "list" : "grid"
  };

  // ---- Helpers ----
  const norm = (s) => (s || "").trim().toLowerCase();
  const monthName = (n) => MONTHS[n - 1] || "";
  const isVeg = (p) => (p.group ? p.group === "vegetable" : p.kind === "veg");
  const isFruit = (p) => (p.group ? p.group === "fruit" : !isVeg(p));
  const isHerb = (p) => p.group === "herb" || p.kind === "leaf";

  let toastTimer = null;
  const toast = (msg) => {
    if ($("addStatus")) $("addStatus").textContent = msg;
    const t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 1900);
  };

  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (_) {
      toast("Could not save changes on this device");
    }
  };

  const monthItems = (n) => PRODUCE.filter((p) => p.months && p.months[n]);

  function organicLabel(p) {
    const key = p.organicPriority || "unranked";
    return ORGANIC_LABELS[key] || ORGANIC_LABELS.unranked || "Not specifically ranked";
  }

  // ---- Catalogue ----
  function makeCatalogue() {
    const map = new Map();
    const add = (id, name, aisle, subcategory, aliases = [], produceId = null, isStaple = false) => {
      if (map.has(id)) return;
      map.set(id, {
        id,
        name,
        aisle,
        subcategory,
        aliases: [name.toLowerCase(), ...aliases].map(norm),
        produceId,
        isStaple
      });
    };

    PRODUCE.forEach((p) =>
      add(
        p.id,
        p.name,
        "Fresh Produce",
        p.subcategory || (isVeg(p) ? "Vegetables" : isHerb(p) ? "Herbs" : "Fruit"),
        [p.name.toLowerCase().replace(/s$/, ""), ...(p.altNames || [])],
        p.id,
        false
      )
    );

    STAPLES.forEach((x, i) => {
      const sid = x.id || ("staple-" + i);
      add(
        sid,
        x.name,
        x.aisle,
        x.aisle === "Bakery" ? "Bread" : x.aisle === "Cupboard" ? "Oils & Condiments" : "Chilled Foods",
        [],
        null,
        true
      );
      const row = map.get(sid);
      if (row && x.icon) row.icon = x.icon;
    });

    EXTRA_CATALOGUE.forEach((x) => {
      if (Array.isArray(x)) add(x[0], x[1], x[2], x[3], x[4] || []);
      else {
        add(x.id, x.name, x.aisle, x.subcategory, x.aliases || []);
        const row = map.get(x.id);
        if (row && x.icon) row.icon = x.icon;
      }
    });
    return [...map.values()];
  }

  const CATALOGUE = makeCatalogue();

  // Normalise persisted items against current catalogue
  state.items = state.items
    .map((i) => (DUPES[i.produceId] ? { ...i, produceId: DUPES[i.produceId] } : i))
    .map((i) => {
      const cat =
        CATALOGUE.find((c) => c.produceId && c.produceId === i.produceId) ||
        CATALOGUE.find((c) => norm(c.name) === norm(i.name));
      const key = cat?.id || i.catalogueItemId || norm(i.name);
      const mappedAisle = key && state.aisleMap[key];
      return {
        ...i,
        aisle: mappedAisle || (AISLE_ORDER.includes(i.aisle) ? i.aisle : cat?.aisle || "Other"),
        subcategory: i.subcategory || cat?.subcategory || "Uncategorised",
        catalogueItemId: i.catalogueItemId || cat?.id || null,
        isFavourite: !!i.isFavourite
      };
    });

  // Deduplicate after migration
  {
    const seen = new Map();
    const deduped = [];
    for (const item of state.items) {
      const key =
        (item.produceId && "p:" + item.produceId) ||
        (item.catalogueItemId && "c:" + item.catalogueItemId) ||
        "n:" + norm(item.name);
      const prev = seen.get(key);
      if (!prev) {
        seen.set(key, item);
        deduped.push(item);
      } else {
        if (!item.ticked) prev.ticked = false;
        if (item.isFavourite) prev.isFavourite = true;
        if (item.quantity && !prev.quantity) {
          prev.quantity = item.quantity;
          prev.unit = item.unit || prev.unit;
        }
      }
    }
    state.items = deduped;
  }

  // ---- List actions ----
  function findExistingItem(name, produceId, catalogueItem) {
    const pid = produceId || catalogueItem?.produceId || null;
    const cid = catalogueItem?.id || null;
    const n = norm(name);
    return state.items.find((i) => {
      if (pid && i.produceId === pid) return true;
      if (cid && i.catalogueItemId === cid) return true;
      if (n && norm(i.name) === n) return true;
      if (pid && i.produceId && (DUPES[pid] === i.produceId || DUPES[i.produceId] === pid)) return true;
      return false;
    });
  }

  function addItem(name, aisle = "Other", produceId = null, catalogueItem = null, label = null) {
    const cat =
      catalogueItem ||
      (produceId && CATALOGUE.find((x) => x.produceId === produceId)) ||
      CATALOGUE.find((x) => norm(x.name) === norm(name));
    const resolvedProduceId = produceId || cat?.produceId || null;
    const mapKey = cat?.id || resolvedProduceId || norm(name);
    const chosenAisle =
      (aisle && aisle !== "Auto" && aisle !== "" ? aisle : null) ||
      state.aisleMap[mapKey] ||
      cat?.aisle ||
      "Other";

    const existing = findExistingItem(name, resolvedProduceId, cat);
    if (existing) {
      existing.ticked = false;
      save();
      renderList();
      renderSeason();
      toast("Already on your list");
      return;
    }
    state.items.push({
      id: Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      catalogueItemId: cat?.id || null,
      name: label || cat?.name || name,
      aisle: chosenAisle,
      subcategory: cat?.subcategory || "Uncategorised",
      produceId: resolvedProduceId,
      ticked: false,
      quantity: "",
      unit: "",
      notes: "",
      isFavourite: !!(cat?.id && state.favourites.includes(cat.id))
    });
    save();
    renderList();
    renderSeason();
    toast("Added " + (cat?.name || name));
  }

  function hideProduce(id) {
    if (!state.hiddenIds.includes(id)) {
      state.hiddenIds.push(id);
      save();
      renderSeason();
      toast("Hidden from this device");
    }
  }

  function restoreHidden() {
    state.hiddenIds = [];
    save();
    renderSeason();
    toast("Hidden produce restored");
  }

  // ---- Suggestions ----
  function fuzzyScore(query, candidate) {
    if (candidate.startsWith(query)) return 0;
    if (candidate.includes(query)) return 2;
    let qi = 0;
    for (const ch of candidate) {
      if (ch === query[qi]) qi++;
      if (qi === query.length) return 4 + (candidate.length - query.length) * 0.02;
    }
    return 99;
  }

  function suggestionsFor(query) {
    const q = norm(query);
    const boost = (c) =>
      c.isStaple || PRODUCE.find((p) => p.id === c.produceId)?.months?.[monthNow] ? 0.5 : 0;
    if (!q) return CATALOGUE.filter(boost).sort((a, b) => a.isStaple - b.isStaple).slice(0, 40);
    return CATALOGUE.map((c) => {
      const names = [c.name, ...c.aliases];
      let score = 99;
      names.forEach((n, i) => {
        if (n === q) score = Math.min(score, i === 0 ? 0 : 1);
        else if (n.startsWith(q)) score = Math.min(score, i === 0 ? 2 : 3);
        else if (n.includes(q)) score = Math.min(score, i === 0 ? 5 : 6);
        else if (q.length >= 4) score = Math.min(score, fuzzyScore(q, n) + 8);
      });
      if (state.favourites.includes(c.id)) score -= 0.25;
      return { c, score: score - boost(c) };
    })
      .filter((x) => x.score < 20)
      .sort((a, b) => a.score - b.score || a.c.name.localeCompare(b.c.name))
      .slice(0, 8)
      .map((x) => x.c);
  }

  function renderSuggestions() {
    const input = $("quickAddInput");
    const box = $("suggestionList");
    if (!input || !box) return;
    const items = suggestionsFor(input.value);
    box.textContent = "";
    if (!items.length) {
      box.hidden = true;
      input.setAttribute("aria-expanded", "false");
      return;
    }
    items.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "suggestion-option";
      b.setAttribute("role", "option");
      const n = document.createElement("span");
      n.className = "suggestion-name";
      n.textContent = c.name;
      const m = document.createElement("span");
      m.className = "suggestion-meta";
      m.textContent = c.aisle + " · " + c.subcategory;
      b.append(n, m);
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        addItem(c.name, $("quickAddAisle").value || c.aisle, c.produceId, c);
        input.value = "";
        renderSuggestions();
        input.focus();
      });
      box.append(b);
    });
    box.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }

  // ---- Emoji / colour helpers (Twemoji SVGs; Unicode kept in data) ----
  const KIND_DEFAULT_EMOJI = { citrus: "🍊", leaf: "🥬", fruit: "🧺", veg: "🌱", herb: "🌿" };

  function kindOf(p) {
    if (p?.kind) return p.kind;
    if (p?.group === "herb") return "leaf";
    if (p?.group === "fruit") return "fruit";
    if (p?.group === "vegetable") return "veg";
    return "veg";
  }

  function emojiOf(p) {
    if (p?.emoji) return p.emoji;
    return KIND_DEFAULT_EMOJI[kindOf(p)] || "🌱";
  }

  function hueOf(p) {
    if (Array.isArray(p?.hue) && p.hue.length >= 2) return p.hue;
    return [35, 40];
  }

  /** Twemoji filename: hex codepoints, omit U+FE0F variation selector. */
  function twemojiFile(emoji) {
    const cps = [];
    for (const ch of emoji || "") {
      const cp = ch.codePointAt(0);
      if (cp === 0xfe0f) continue;
      cps.push(cp.toString(16));
    }
    return cps.length ? cps.join("-") + ".svg" : "";
  }

  /**
   * Resolve icon URL candidates (semantic first, then Twemoji, never blank).
   * Semantic paths: produce/{id}, aisle/{id}, ui/{name}, or explicit "produce/apple".
   */
  function iconCandidates(spec) {
    const out = [];
    if (!spec) return out;
    if (typeof spec === "string") {
      if (spec.includes("/")) {
        out.push("./icons/" + spec.replace(/^icons\//, "") + (spec.endsWith(".svg") ? "" : ".svg"));
      } else if (/^[a-z0-9-]+$/i.test(spec)) {
        out.push("./icons/produce/" + spec + ".svg");
        out.push("./icons/catalogue/" + spec + ".svg");
        out.push("./icons/ui/" + spec + ".svg");
      } else {
        // Unicode emoji → Twemoji codepoint file
        const f = twemojiFile(spec);
        if (f) out.push("./icons/emoji/" + f);
      }
      return out;
    }
    // produce / catalogue / staple object
    if (spec.icon) out.push(...iconCandidates(spec.icon));
    if (spec.id) {
      out.push("./icons/produce/" + spec.id + ".svg");
      out.push("./icons/catalogue/" + spec.id + ".svg");
    }
    if (spec.catalogueItemId) {
      out.push("./icons/catalogue/" + spec.catalogueItemId + ".svg");
    }
    if (spec.emoji) {
      const f = twemojiFile(spec.emoji);
      if (f) out.push("./icons/emoji/" + f);
    }
    return out;
  }

  /**
   * Render icon <img> trying candidates in order; Unicode / 🛒 text fallback.
   */
  function emojiNode(spec, className = "emoji") {
    const glyph =
      (typeof spec === "string" && !spec.includes("/") && /[^a-z0-9-]/i.test(spec) && spec) ||
      (spec && spec.emoji) ||
      "🛒";
    const candidates = iconCandidates(spec);
    if (!candidates.length) {
      const span = document.createElement("span");
      span.className = className + " emoji-fallback";
      span.textContent = glyph;
      span.setAttribute("aria-hidden", "true");
      return span;
    }
    const img = document.createElement("img");
    img.className = className;
    img.alt = "";
    img.draggable = false;
    img.loading = "lazy";
    img.decoding = "async";
    img.width = 32;
    img.height = 32;
    let i = 0;
    img.src = candidates[0];
    img.addEventListener("error", () => {
      i += 1;
      if (i < candidates.length) {
        img.src = candidates[i];
        return;
      }
      const span = document.createElement("span");
      span.className = className + " emoji-fallback";
      span.textContent = glyph || "🛒";
      span.setAttribute("aria-hidden", "true");
      img.replaceWith(span);
    });
    return img;
  }

  // ---- Produce card (safe DOM) ----
  function card(p) {
    const m = p.months?.[viewedMonth];
    const priority = p.organicPriority === "high";
    const unverified = !!(m?.verification);
    const on = state.items.some((i) => i.produceId === p.id && !i.ticked);

    const el = document.createElement("article");
    el.className = "produce-card";
    const [hue, sat] = hueOf(p);
    el.style.setProperty("--tint", `hsl(${hue} ${sat}% 93%)`);
    el.style.setProperty("--edge", `hsl(${hue} ${sat}% 79%)`);

    const row = document.createElement("div");
    row.className = "card-row";

    const icon = document.createElement("span");
    icon.className = "card-emoji";
    icon.setAttribute("aria-hidden", "true");
    icon.append(emojiNode(p, "emoji"));

    const more = document.createElement("button");
    more.type = "button";
    more.className = "card-main";
    more.setAttribute("aria-expanded", "false");

    const h = document.createElement("span");
    h.className = "item-title";
    h.textContent = p.name;

    const origin = document.createElement("span");
    origin.className = "origin-cue";
    const originText = (m?.origin || "See origin notes").split(" — ")[0];
    origin.textContent = originText + (unverified ? " · unverified" : "");

    const tags = document.createElement("span");
    tags.className = "badge-row";
    if (m?.status === "peak") {
      const x = document.createElement("span");
      x.className = "mini-badge peak";
      x.textContent = "Peak now";
      tags.append(x);
    } else if (m) {
      const x = document.createElement("span");
      x.className = "mini-badge";
      x.textContent = "In season";
      tags.append(x);
    }
    if (priority) {
      const x = document.createElement("span");
      x.className = "mini-badge organic";
      x.textContent = "Organic priority";
      tags.append(x);
    }
    if (unverified) {
      const x = document.createElement("span");
      x.className = "mini-badge unverified";
      x.textContent = "Draft origin";
      tags.append(x);
    }

    const cue = document.createElement("span");
    cue.className = "details-cue";
    cue.textContent = "Tap for details";

    more.append(h, origin, tags, cue);
    more.setAttribute("aria-label", p.name + " — tap for details");

    const add = document.createElement("button");
    add.type = "button";
    add.className = "btn-add-item" + (on ? " in-list" : "");
    add.textContent = on ? "✓" : "+";
    add.setAttribute("aria-label", (on ? "On your list: " : "Add to list: ") + p.name);
    add.addEventListener("click", (e) => {
      e.stopPropagation();
      addItem(p.name, "Fresh Produce", p.id);
    });

    row.append(icon, more, add);

    const detail = document.createElement("div");
    detail.className = "card-detail";
    detail.id = "detail-" + p.id;

    const lines = [
      ["Season", m?.origin || "No UK season listed for this month"],
      ["Evidence confidence", unverified ? "Low for this month’s origin (unverified draft lead)" : p.evidenceConfidence || "Not recorded"],
      ["UK import partners", (p.commonUkImportOrigins || []).join(", ") || "Not recorded"],
      ["Notes", p.notes || "None"],
      ["Organic priority", organicLabel(p)],
      ["Buying direction", p.buyingDirection || "Compare the labelled origin, freshness and growing method."],
      ["Origin evidence", p.originEvidenceType || "No product-specific import ranking in this release."],
      ["Handling", p.skinHandlingNote || "Wash produce before preparation and follow normal food-hygiene practice."],
      ["Evidence note", p.evidenceNote || "No additional evidence note recorded."],
      ["Sources", (p.sourceIds || []).join(", ") || "Not recorded"]
    ];

    lines.forEach(([k, v]) => {
      const d = document.createElement("p");
      d.className = "detail-line";
      const b = document.createElement("b");
      b.textContent = k + ": ";
      d.append(b, document.createTextNode(v));
      detail.append(d);
    });

    const actions = document.createElement("div");
    actions.className = "card-actions-extra";
    const hideBtn = document.createElement("button");
    hideBtn.type = "button";
    hideBtn.className = "btn-hide";
    hideBtn.textContent = "Hide on this device";
    hideBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      hideProduce(p.id);
    });
    actions.append(hideBtn);
    detail.append(actions);

    more.setAttribute("aria-controls", detail.id);
    more.addEventListener("click", () => {
      const open = el.classList.toggle("is-open");
      more.setAttribute("aria-expanded", String(open));
      cue.textContent = open ? "Tap to close" : "Tap for details";
      more.setAttribute("aria-label", p.name + (open ? " — tap to close details" : " — tap for details"));
    });

    el.append(row, detail);
    return el;
  }

  // ---- Renderers ----
  function renderMonthPicker() {
    const sel = $("monthSelect");
    if (!sel) return;
    sel.textContent = "";
    MONTHS.forEach((m, i) => {
      const opt = document.createElement("option");
      opt.value = String(i + 1);
      opt.textContent = m;
      if (i + 1 === viewedMonth) opt.selected = true;
      sel.append(opt);
    });
    sel.onchange = (e) => {
      viewedMonth = +e.target.value;
      renderSeason();
      renderGuide();
    };
  }

  function renderSeason() {
    const q = norm(search);
    let items = monthItems(viewedMonth).filter((p) => !state.hiddenIds.includes(p.id));
    items = items.filter((p) => {
      if (filter === "peak" && p.months[viewedMonth]?.status !== "peak") return false;
      if (filter === "uk") {
        const m = p.months[viewedMonth];
        const uk = m?.ukSeason === true || /🇬🇧|UK|British|Yorkshire|Wye Valley/i.test(m?.origin || "");
        if (!uk) return false;
      }
      if (filter === "fruit" && !isFruit(p)) return false;
      if (filter === "vegetable" && !isVeg(p)) return false;
      if (filter === "organic" && p.organicPriority !== "high") return false;
      return !q || [p.name, ...(p.altNames || [])].some((n) => norm(n).includes(q));
    });
    items.sort((a, b) => {
      const sa = a.months[viewedMonth]?.status;
      const sb = b.months[viewedMonth]?.status;
      if (sa === sb) return a.name.localeCompare(b.name);
      return sa === "peak" ? -1 : 1;
    });

    const heading = $("seasonHeading");
    const intro = $("seasonIntro");
    const count = $("seasonCount");
    const restoreBtn = $("restoreHiddenBtn");
    if (heading) heading.textContent = `What’s good in ${monthName(viewedMonth)}?`;
    if (intro) intro.textContent = "Seasonal UK produce, plus well-timed imports worth looking out for.";
    if (count) count.textContent = `${items.length} items`;
    if (restoreBtn) restoreBtn.classList.toggle("hidden", !state.hiddenIds.length);

    const grid = $("produceGrid");
    if (!grid) return;
    grid.textContent = "";
    if (!items.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No produce matches this view. Try another filter or month.";
      grid.append(empty);
      return;
    }
    items.forEach((p) => grid.append(card(p)));
  }

  function renderGuide() {
    const items = monthItems(viewedMonth);
    const peak = items.filter((p) => p.months[viewedMonth]?.status === "peak").length;
    const summary = $("guideSummary");
    if (summary) {
      summary.textContent = "";
      const strong = document.createElement("strong");
      strong.textContent = `${monthName(viewedMonth)}: ${items.length} seasonal entries`;
      const p = document.createElement("p");
      p.textContent = `${peak} marked as peak availability. Use the season screen to explore individual crops and their evidence.`;
      summary.append(strong, p);
    }

    const grid = $("monthGrid");
    if (!grid) return;
    grid.textContent = "";
    MONTHS.forEach((m, i) => {
      const n = i + 1;
      const c = monthItems(n).length;
      const btn = document.createElement("button");
      btn.className = "month-card" + (n === viewedMonth ? " current" : "");
      btn.type = "button";
      const b = document.createElement("b");
      b.textContent = m;
      const small = document.createElement("small");
      small.textContent = `${c} seasonal entries${n === viewedMonth ? " · selected" : ""}`;
      btn.append(b, small);
      btn.addEventListener("click", () => {
        viewedMonth = n;
        const sel = $("monthSelect");
        if (sel) sel.value = String(viewedMonth);
        renderGuide();
        renderSeason();
        showScreen("seasonScreen");
      });
      grid.append(btn);
    });
  }

  function renderOrganic() {
    const list = PRODUCE.filter((p) => p.organicPriority === "high").sort(
      (a, b) => (b.panMultipleResiduePercent || 0) - (a.panMultipleResiduePercent || 0)
    );
    const count = $("organicCount");
    if (count) count.textContent = `${list.length} listed products`;
    const root = $("organicList");
    if (!root) return;
    root.textContent = "";
    list.forEach((p) => {
      const el = document.createElement("article");
      el.className = "organic-card";
      const head = document.createElement("div");
      head.className = "organic-card-head";
      const h = document.createElement("h3");
      h.textContent = p.name;
      const badge = document.createElement("span");
      badge.className = "priority-label";
      badge.textContent = "Higher priority";
      head.append(h, badge);
      const note = document.createElement("p");
      note.textContent = p.organicEvidence || "Included in PAN UK’s 2026 organic-priority analysis.";
      const stats = document.createElement("div");
      stats.className = "stat-row";
      if (p.panMultipleResiduePercent != null) {
        const s = document.createElement("span");
        s.className = "stat";
        const b = document.createElement("b");
        b.textContent = p.panMultipleResiduePercent + "%";
        s.append(b, document.createTextNode(" PAN multiple-residue figure"));
        stats.append(s);
      }
      if (p.hseSamplesTested != null) {
        const s = document.createElement("span");
        s.className = "stat";
        const b = document.createElement("b");
        b.textContent = String(p.hseSamplesTested);
        s.append(b, document.createTextNode(" HSE samples"));
        stats.append(s);
      }
      if (p.hseMultipleResidueSamples != null) {
        const s = document.createElement("span");
        s.className = "stat";
        const b = document.createElement("b");
        b.textContent = String(p.hseMultipleResidueSamples);
        s.append(b, document.createTextNode(" HSE samples with multiple residues"));
        stats.append(s);
      }
      if (p.hseAboveMrlSamples != null) {
        const s = document.createElement("span");
        s.className = "stat";
        const b = document.createElement("b");
        b.textContent = String(p.hseAboveMrlSamples);
        s.append(b, document.createTextNode(" above MRL"));
        stats.append(s);
      }
      const note2 = document.createElement("p");
      note2.className = "evidence-note";
      note2.textContent =
        "Residue detection is not the same as a health-risk finding. See source notes for sample and methodology limitations.";
      el.append(head, note, stats, note2);
      root.append(el);
    });
  }

  function renderOrigins() {
    const q = norm(originSearch);
    const items = PRODUCE.filter(
      (p) =>
        (!q || [p.name, ...(p.altNames || [])].some((n) => norm(n).includes(q))) &&
        (p.commonUkImportOrigins?.length || Object.keys(p.months || {}).length)
    ).sort((a, b) => a.name.localeCompare(b.name));

    const root = $("originList");
    if (!root) return;
    root.textContent = "";
    items.forEach((p) => {
      const el = document.createElement("article");
      el.className = "origin-card";
      const h = document.createElement("h3");
      h.textContent = p.name;
      const m = p.months?.[viewedMonth];
      const season = document.createElement("p");
      season.textContent = m
        ? `${monthName(viewedMonth)} seasonal note: ${m.origin}`
        : `${monthName(viewedMonth)}: no UK seasonal entry recorded.`;
      const label = document.createElement("p");
      label.textContent = p.originEvidenceType || "Origin information is indicative; check current pack label.";
      const countries = document.createElement("div");
      countries.className = "origin-countries";
      (p.commonUkImportOrigins || []).forEach((c) => {
        const s = document.createElement("span");
        s.className = "country-chip";
        s.textContent = c;
        countries.append(s);
      });
      const buying = document.createElement("p");
      buying.textContent = p.buyingDirection || "Compare actual origin, harvest timing and production method.";
      el.append(h, season, label, countries, buying);
      root.append(el);
    });
  }

  function renderSources() {
    const root = $("sourceList");
    if (!root) return;
    root.textContent = "";
    SOURCES.forEach((s) => {
      const el = document.createElement("article");
      el.className = "source-card";
      const id = document.createElement("span");
      id.className = "source-id";
      id.textContent = s.id;
      const h = document.createElement("h3");
      h.textContent = s.title;
      const p = document.createElement("p");
      p.textContent = `${s.organisation} · ${s.date}. ${s.use}`;
      const lim = document.createElement("p");
      lim.textContent = "Limitation: " + s.limitation;
      const a = document.createElement("a");
      a.href = s.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "Open source ↗";
      el.append(id, h, p, lim, a);
      root.append(el);
    });
  }

  function paint(el, aisle) {
    const meta = AISLE_META[aisle] || AISLE_META.Other || { colours: ["#eeebe6", "#8d8478"] };
    const [pale, strong] = meta.colours || ["#eeebe6", "#8d8478"];
    el.style.setProperty("--pale", pale);
    el.style.setProperty("--strong", strong);
  }

  function renderStaples() {
    const root = $("staplesChips");
    if (!root) return;
    root.textContent = "";
    const all = [
      ...STAPLES,
      ...CATALOGUE.filter((c) => state.staples.includes(c.id) || state.favourites.includes(c.id)).map((c) => ({
        name: c.name,
        aisle: c.aisle,
        catalogueId: c.id
      }))
    ];
    const unique = [...new Map(all.map((x) => [norm(x.name), x])).values()];

    AISLE_ORDER.forEach((aisle) => {
      const group = unique.filter((x) => x.aisle === aisle);
      if (!group.length) return;
      const title = document.createElement("h3");
      title.textContent = aisle;
      const wrap = document.createElement("div");
      wrap.className = "staples-chips";
      group.forEach((x) => {
        const c =
          CATALOGUE.find((z) => z.id === x.catalogueId) ||
          CATALOGUE.find((z) => norm(z.name) === norm(x.name));
        const on = state.items.some(
          (i) =>
            !i.ticked &&
            (norm(i.name) === norm(x.name) || (c?.produceId && i.produceId === c.produceId))
        );
        const b = document.createElement("button");
        b.type = "button";
        b.className = "staple-chip";
        paint(b, aisle);
        b.textContent = (on ? "✓ " : "+ ") + x.name;
        b.setAttribute("aria-pressed", String(on));
        b.addEventListener("click", () => addItem(x.name, x.aisle, c?.produceId, c));
        wrap.append(b);
      });
      root.append(title, wrap);
    });
  }

  function findExact(text) {
    const t = norm(text);
    for (const v of [t, t.replace(/s$/, ""), t.replace(/es$/, "")]) {
      const hit =
        CATALOGUE.find((c) => norm(c.name) === v) ||
        CATALOGUE.find((c) => c.aliases.includes(v));
      if (hit) return hit;
    }
    return null;
  }

  function parseList(text) {
    return text
      .split(/\n/)
      .map((l) => l.replace(/^\s*\[[^\]]*\]\s*[^:]+:/, ""))
      .join("\n")
      .split(/[\n,;•]+/)
      .map((l) =>
        l
          .replace(/^\s*(?:[-*–·▪☐✓]+|\d+[.)](?=\s))\s*/, "")
          .replace(/[.!]+$/, "")
          .trim()
      )
      .filter(Boolean)
      .map((raw) => {
        const bare = raw.replace(/^\d+\s*(?:x\s+|x(?=[a-z])|\s)/i, "");
        const exact = findExact(raw);
        const cat = exact || findExact(bare);
        return {
          cat,
          label: !exact && bare !== raw ? raw : cat?.name || raw,
          aisle: cat?.aisle || "Other"
        };
      });
  }

  let pending = [];

  function resetPaste() {
    pending = [];
    const rows = $("pasteRows");
    if (rows) rows.textContent = "";
    const go = $("pasteGo");
    if (go) go.textContent = "Check list";
  }

  function previewPaste() {
    pending = parseList($("pasteText")?.value || "");
    const root = $("pasteRows");
    if (!root) return;
    root.textContent = "";
    pending.forEach((p) => {
      p.keep = true;
      const row = document.createElement("div");
      row.className = "paste-row";
      paint(row, p.aisle);
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = true;
      box.addEventListener("change", () => {
        p.keep = box.checked;
        countPending();
      });
      label.append(box, document.createTextNode(p.label));
      const sel = document.createElement("select");
      sel.setAttribute("aria-label", "Aisle for " + p.label);
      AISLE_ORDER.forEach((a) => {
        const op = document.createElement("option");
        op.value = a;
        op.textContent = a;
        if (a === p.aisle) op.selected = true;
        sel.append(op);
      });
      sel.addEventListener("change", () => {
        p.aisle = sel.value;
        paint(row, p.aisle);
      });
      row.append(label, sel);
      root.append(row);
    });
    countPending();
  }

  function countPending() {
    const n = pending.filter((p) => p.keep).length;
    const go = $("pasteGo");
    if (go) go.textContent = `Add ${n} item${n === 1 ? "" : "s"}`;
  }

  function submitPaste() {
    if (!pending.length) {
      previewPaste();
      return;
    }
    const chosen = pending.filter((p) => p.keep);
    chosen.forEach((p) => addItem(p.label, p.aisle, p.cat?.produceId || null, p.cat, p.label));
    const sheet = $("pasteSheet");
    if (sheet) sheet.close();
    const ta = $("pasteText");
    if (ta) ta.value = "";
    resetPaste();
    toast(`Pasted ${chosen.length} item${chosen.length === 1 ? "" : "s"}`);
  }

  function renderList() {
    renderStaples();
    const remaining = state.items.filter((i) => !i.ticked).length;
    const ticked = state.items.length - remaining;
    const badge = $("navBadge");
    if (badge) {
      badge.textContent = String(remaining);
      badge.classList.toggle("hidden", !remaining);
    }
    const summary = $("listSummary");
    if (summary) {
      summary.textContent = state.items.length
        ? `${remaining} left to grab · ${ticked} done`
        : "Your list is empty";
    }
    const clearBtn = $("clearTickedBtn");
    if (clearBtn) clearBtn.classList.toggle("hidden", !ticked);

    const root = $("listGroups");
    if (!root) return;
    root.textContent = "";
    root.className = "list-groups " + state.view + "-view";
    document.querySelectorAll("[data-view]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.view === state.view))
    );

    if (!state.items.length) {
      const title = document.createElement("h2");
      title.className = "tile-heading";
      title.textContent = `Good in ${monthName(monthNow)}`;
      const grid = document.createElement("div");
      grid.className = "tile-grid";
      monthItems(monthNow)
        .filter((p) => !state.hiddenIds.includes(p.id))
        .sort((a, b) => ((b.months[monthNow]?.status === "peak") - (a.months[monthNow]?.status === "peak")))
        .slice(0, 6)
        .forEach((p) =>
          grid.append(tile({ name: p.name, produceId: p.id, aisle: "Fresh Produce" }, () => addItem(p.name, "Fresh Produce", p.id)))
        );
      const all = document.createElement("button");
      all.type = "button";
      all.className = "btn-primary";
      all.textContent = "Add weekly staples";
      all.addEventListener("click", () => STAPLES.forEach((s) => addItem(s.name, s.aisle)));
      root.append(title, grid, all);
      return;
    }

    const section = (label, items, done) => {
      if (!items.length) return;
      const h = document.createElement("h2");
      h.className = "tile-heading";
      h.textContent = label;
      const grid = document.createElement("div");
      grid.className = "tile-grid";
      items
        .sort((a, b) => a.name.localeCompare(b.name))
        .forEach((item) =>
          grid.append(
            tile(item, () => {
              item.ticked = !item.ticked;
              save();
              renderList();
              renderSeason();
            }, done)
          )
        );
      root.append(h, grid);
    };
    AISLE_ORDER.forEach((a) => section(a, state.items.filter((i) => !i.ticked && i.aisle === a)));
    section("In the basket", state.items.filter((i) => i.ticked), true);
  }

  const aisleIcon = (aisle) => (AISLE_META[aisle] || AISLE_META.Other || {}).icon || "🛒";

  /**
   * Icon resolution for list tiles / chips:
   * produce semantic icon → aisle semantic icon → Twemoji/cart. Never blank.
   */
  function resolveListGlyph(item, produce) {
    if (produce) return produce;
    if (item?.produceId) {
      const p = PRODUCE.find((x) => x.id === item.produceId);
      if (p) return p;
    }
    // Catalogue / staple with semantic icon
    const cat =
      (item?.catalogueItemId && CATALOGUE.find((c) => c.id === item.catalogueItemId)) ||
      (item?.name && CATALOGUE.find((c) => norm(c.name) === norm(item.name)));
    if (cat?.icon) return cat;
    if (cat?.id) return { id: cat.id, icon: "catalogue/" + cat.id };
    if (item?.catalogueItemId) return { id: item.catalogueItemId, icon: "catalogue/" + item.catalogueItemId };
    const aisle = item?.aisle;
    const meta = aisle && AISLE_META[aisle];
    if (meta?.iconFile) return meta.iconFile;
    if (meta?.id) return "aisle/" + meta.id;
    if (meta?.icon) return meta.icon;
    return "🛒";
  }

  function tile(item, onTap, done) {
    const n = norm(item.name).replace(/s$/, "");
    const fresh = item.aisle === "Fresh Produce";
    const p = PRODUCE.find((x) => x.id === item.produceId) ||
      (fresh ? PRODUCE.find((x) => norm(x.name) === n) : null);
    const known = item.produceId || item.catalogueItemId;

    const b = document.createElement("button");
    b.type = "button";
    b.className = "tile" + (done ? " ticked" : "");
    if (done !== undefined || item.ticked !== undefined) b.setAttribute("aria-pressed", String(!!done));
    paint(b, item.aisle);

    const icon = document.createElement("span");
    icon.className = "tile-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.append(emojiNode(resolveListGlyph(item, p), "emoji"));
    const name = document.createElement("span");
    name.className = "tile-name";
    name.textContent = item.name;
    const chips = document.createElement("span");
    chips.className = "tile-chips";
    const chip = (text, kind) => {
      const c = document.createElement("span");
      c.className = "mini-badge " + kind;
      c.textContent = text;
      chips.append(c);
    };
    const m = p?.months?.[monthNow];
    if (m) {
      const flag = (m.origin || "").match(/\p{Regional_Indicator}{2}/u)?.[0] || "";
      if (m.verification) chip(flag + " Unverified", "unverified");
      else chip((flag + (m.status === "peak" ? " Peak" : " In season")).trim(), m.status === "peak" ? "peak" : "");
    }
    if (p?.organicPriority === "high") chip("Organic", "organic");

    b.append(icon, name, chips);
    b.addEventListener("click", onTap);
    return b;
  }

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
    const tab = ["seasonScreen", "listScreen"].includes(id) ? id : "moreScreen";
    document.querySelectorAll(".nav-tab").forEach((b) =>
      b.classList.toggle("active", b.dataset.screen === tab)
    );
    document.querySelector(".month-control")?.classList.toggle("hidden", ["listScreen", "moreScreen", "organicScreen", "sourcesScreen"].includes(id));
    window.scrollTo(0, 0);
    if (id === "guideScreen") renderGuide();
    if (id === "organicScreen") renderOrganic();
    if (id === "originsScreen") renderOrigins();
    if (id === "sourcesScreen") renderSources();
  }

  async function shareList() {
    const text = state.items.filter((i) => !i.ticked).map((i) => i.name).join("\n");
    if (!text) return toast("Nothing left to send");
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        toast("List copied");
      }
    } catch (e) {
      if (e.name !== "AbortError") toast("Could not send the list");
    }
  }

  async function exportList() {
    if (!state.items.length) return toast("Your list is empty");
    const data = {
      app: "bobs-list",
      format: 1,
      items: state.items.map(({ name, aisle, ticked }) => ({ name, aisle, ticked }))
    };
    const file = new File(
      [JSON.stringify(data, null, 2)],
      `bobs-list-${new Date().toISOString().slice(0, 10)}.json`,
      { type: "application/json" }
    );
    if (navigator.canShare?.({ files: [file] })) {
      try {
        return await navigator.share({ files: [file] });
      } catch (e) {
        if (e.name === "AbortError") return;
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function importList(file) {
    if (file.size > 200000) return toast("That file is too large");
    const text = await file.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch (_) {
      if (/\.json$/i.test(file.name)) return toast("That backup is damaged");
    }
    if (!data) {
      showScreen("listScreen");
      resetPaste();
      $("pasteText").value = text;
      $("pasteSheet").showModal();
      previewPaste();
      return;
    }
    if (data.app !== "bobs-list" || !Array.isArray(data.items)) return toast("Not a Bob’s List backup");
    let added = 0;
    data.items.slice(0, 500).forEach((x) => {
      const name = typeof x?.name === "string" ? x.name.trim().slice(0, 80) : "";
      if (!name) return;
      const cat = findExact(name);
      if (findExistingItem(name, cat?.produceId, cat)) return;
      addItem(name, AISLE_ORDER.includes(x.aisle) ? x.aisle : cat?.aisle || "Other", cat?.produceId || null, cat, name);
      if (x.ticked) state.items[state.items.length - 1].ticked = true;
      added++;
    });
    save();
    renderList();
    renderSeason();
    toast(`Imported ${added} new item${added === 1 ? "" : "s"}`);
  }

  function init() {
    $("shareListBtn").addEventListener("click", shareList);
    $("exportBtn").addEventListener("click", exportList);
    $("importBtn").addEventListener("click", () => $("importFile").click());
    $("importFile").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      e.target.value = "";
      if (file) await importList(file).catch(() => toast("Could not read that file"));
    });
    renderMonthPicker();
    renderSeason();
    renderGuide();
    renderOrganic();
    renderOrigins();
    renderSources();
    renderList();

    $("regularsBtn")?.addEventListener("click", () => $("regularsSheet")?.showModal());
    $("pasteBtn")?.addEventListener("click", () => $("pasteSheet")?.showModal());
    $("pasteText")?.addEventListener("input", resetPaste);
    $("pasteGo")?.addEventListener("click", submitPaste);

    document.querySelectorAll("[data-screen]").forEach((b) =>
      b.addEventListener("click", () => showScreen(b.dataset.screen))
    );
    document.querySelector("[data-home]")?.addEventListener("click", (e) => {
      e.preventDefault();
      showScreen("seasonScreen");
    });

    $("restoreHiddenBtn")?.addEventListener("click", restoreHidden);

    $("filterStrip")?.addEventListener("click", (e) => {
      const b = e.target.closest("[data-filter]");
      if (!b) return;
      filter = b.dataset.filter;
      document.querySelectorAll(".filter-pill").forEach((x) => {
        x.classList.toggle("active", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      renderSeason();
    });

    $("produceSearch")?.addEventListener("input", (e) => {
      search = e.target.value;
      renderSeason();
    });
    $("originSearch")?.addEventListener("input", (e) => {
      originSearch = e.target.value;
      renderOrigins();
    });

    let suggestionIndex = -1;

    $("quickAddInput")?.addEventListener("input", () => {
      suggestionIndex = -1;
      renderSuggestions();
    });
    $("quickAddInput")?.addEventListener("keydown", (e) => {
      const box = $("suggestionList");
      const options = box ? [...box.querySelectorAll("button")] : [];
      if (e.key === "Escape") {
        if (box) box.hidden = true;
        suggestionIndex = -1;
        return;
      }
      if (e.key === "ArrowDown" && options.length && box && !box.hidden) {
        e.preventDefault();
        suggestionIndex = (suggestionIndex + 1) % options.length;
        options.forEach((o, i) => o.classList.toggle("active", i === suggestionIndex));
        options[suggestionIndex]?.focus();
        $("quickAddInput")?.focus();
        return;
      }
      if (e.key === "ArrowUp" && options.length && box && !box.hidden) {
        e.preventDefault();
        suggestionIndex = suggestionIndex <= 0 ? options.length - 1 : suggestionIndex - 1;
        options.forEach((o, i) => o.classList.toggle("active", i === suggestionIndex));
        return;
      }
      if (e.key === "Enter") {
        if (box && !box.hidden && options.length) {
          e.preventDefault();
          const pick = suggestionIndex >= 0 ? options[suggestionIndex] : options[0];
          pick?.click();
          suggestionIndex = -1;
        }
      }
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".autocomplete-wrap")) {
        const box = $("suggestionList");
        if (box) box.hidden = true;
        $("quickAddInput")?.setAttribute("aria-expanded", "false");
        suggestionIndex = -1;
      }
    });

    $("quickAddForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("quickAddInput")?.value.trim();
      if (!name) return;
      const match = findExact(name);
      if (match) {
        addItem(match.name, $("quickAddAisle")?.value || match.aisle, match.produceId, match);
      } else {
        addItem(name, $("quickAddAisle")?.value || "Other");
      }
      $("quickAddInput").value = "";
      renderSuggestions();
      if ($("quickAddAisle")) $("quickAddAisle").value = "";
    });

    $("openAddBtn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      $("addSheet").showModal();
      $("addStatus").textContent = "";
      $("quickAddInput").value = "";
      renderSuggestions();
      $("quickAddInput").focus();
    });
    document.querySelectorAll("[data-view]").forEach((b) =>
      b.addEventListener("click", () => {
        state.view = b.dataset.view;
        save();
        renderList();
      })
    );
    ["guideScreen", "organicScreen", "originsScreen", "sourcesScreen"].forEach((id) => {
      const back = document.createElement("button");
      back.type = "button";
      back.className = "text-btn";
      back.textContent = "‹ More";
      back.addEventListener("click", () => showScreen("moreScreen"));
      $(id).prepend(back);
    });
    $("appVersion").textContent = APP_VERSION;
    $("updateBtn").addEventListener("click", async () => {
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        await reg.update();
        toast("Checked for updates");
      } catch (_) {
        toast("Could not check for updates");
      }
    });
    const header = document.querySelector(".app-header");
    window.addEventListener("scroll", () => {
      if (window.scrollY > 48) header.classList.add("compact");
      else if (window.scrollY < 4) header.classList.remove("compact");
    }, { passive: true });
    $("clearTickedBtn")?.addEventListener("click", () => {
      state.items = state.items.filter((i) => !i.ticked);
      save();
      renderList();
      renderSeason();
      toast("Cleared ticked items");
    });
  }

  init();
})();
