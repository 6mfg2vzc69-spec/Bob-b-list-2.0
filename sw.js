const CACHE_NAME = "bobs-list-v2026.12.30-9";

// Core shell + data — install must succeed even if a non-critical asset fails.
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./data/grocery.json",
  "./data/seasonality.json"
];

const ICON_ASSETS = [
  "./apple-touch-icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png"
];

// Twemoji subset — optional; install still succeeds if one fails
const EMOJI_ASSETS = [
  "./icons/emoji/1f30d.svg",
  "./icons/emoji/1f330.svg",
  "./icons/emoji/1f331.svg",
  "./icons/emoji/1f334.svg",
  "./icons/emoji/1f336.svg",
  "./icons/emoji/1f338.svg",
  "./icons/emoji/1f33a.svg",
  "./icons/emoji/1f33c.svg",
  "./icons/emoji/1f33d.svg",
  "./icons/emoji/1f33e.svg",
  "./icons/emoji/1f33f.svg",
  "./icons/emoji/1f343.svg",
  "./icons/emoji/1f344.svg",
  "./icons/emoji/1f345.svg",
  "./icons/emoji/1f346.svg",
  "./icons/emoji/1f347.svg",
  "./icons/emoji/1f348.svg",
  "./icons/emoji/1f349.svg",
  "./icons/emoji/1f34a.svg",
  "./icons/emoji/1f34b.svg",
  "./icons/emoji/1f34c.svg",
  "./icons/emoji/1f34d.svg",
  "./icons/emoji/1f34e.svg",
  "./icons/emoji/1f350.svg",
  "./icons/emoji/1f351.svg",
  "./icons/emoji/1f352.svg",
  "./icons/emoji/1f353.svg",
  "./icons/emoji/1f35e.svg",
  "./icons/emoji/1f360.svg",
  "./icons/emoji/1f383.svg",
  "./icons/emoji/1f409.svg",
  "./icons/emoji/1f41f.svg",
  "./icons/emoji/1f4c4.svg",
  "./icons/emoji/1f534.svg",
  "./icons/emoji/1f5d3.svg",
  "./icons/emoji/1f6d2.svg",
  "./icons/emoji/1f7e0.svg",
  "./icons/emoji/1f7e1.svg",
  "./icons/emoji/1f7e2.svg",
  "./icons/emoji/1f7e3.svg",
  "./icons/emoji/1f951.svg",
  "./icons/emoji/1f952.svg",
  "./icons/emoji/1f954.svg",
  "./icons/emoji/1f955.svg",
  "./icons/emoji/1f957.svg",
  "./icons/emoji/1f95b.svg",
  "./icons/emoji/1f95d.svg",
  "./icons/emoji/1f965.svg",
  "./icons/emoji/1f966.svg",
  "./icons/emoji/1f96b.svg",
  "./icons/emoji/1f96c.svg",
  "./icons/emoji/1f96d.svg",
  "./icons/emoji/1f9c3.svg",
  "./icons/emoji/1f9c4.svg",
  "./icons/emoji/1f9c5.svg",
  "./icons/emoji/1f9e1.svg",
  "./icons/emoji/1f9fa.svg",
  "./icons/emoji/1f9fd.svg",
  "./icons/emoji/1fad0.svg",
  "./icons/emoji/1fad1.svg",
  "./icons/emoji/1fad8.svg",
  "./icons/emoji/1fada.svg",
  "./icons/emoji/1fadb.svg",
  "./icons/emoji/2618.svg",
  "./icons/emoji/26aa.svg",
  "./icons/emoji/2744.svg"
];

const SEMANTIC_ICON_ASSETS = [
  "./icons/produce/apple.svg",
  "./icons/produce/asparagus.svg",
  "./icons/produce/aubergine.svg",
  "./icons/produce/avocado.svg",
  "./icons/produce/avocados.svg",
  "./icons/produce/baby-spinach.svg",
  "./icons/produce/banana.svg",
  "./icons/produce/basil.svg",
  "./icons/produce/beetroot.svg",
  "./icons/produce/bitter-gourd.svg",
  "./icons/produce/blackberry.svg",
  "./icons/produce/blackcurrant.svg",
  "./icons/produce/blood-oranges.svg",
  "./icons/produce/blueberry.svg",
  "./icons/produce/bottle-gourd.svg",
  "./icons/produce/british-asparagus.svg",
  "./icons/produce/broad-bean.svg",
  "./icons/produce/broccoli.svg",
  "./icons/produce/brussels-sprouts.svg",
  "./icons/produce/butternut-squash.svg",
  "./icons/produce/cabbage.svg",
  "./icons/produce/carrot-storage.svg",
  "./icons/produce/carrot.svg",
  "./icons/produce/cassava.svg",
  "./icons/produce/cauliflower.svg",
  "./icons/produce/celeriac.svg",
  "./icons/produce/celery.svg",
  "./icons/produce/cherries.svg",
  "./icons/produce/cherry.svg",
  "./icons/produce/chestnut.svg",
  "./icons/produce/chicory.svg",
  "./icons/produce/chilli.svg",
  "./icons/produce/chinese-leaf-napa-cabbage.svg",
  "./icons/produce/clementines.svg",
  "./icons/produce/coconut.svg",
  "./icons/produce/coriander-leaf.svg",
  "./icons/produce/coriander-seed.svg",
  "./icons/produce/courgette.svg",
  "./icons/produce/cranberry.svg",
  "./icons/produce/cucumber.svg",
  "./icons/produce/damson.svg",
  "./icons/produce/dates.svg",
  "./icons/produce/dill.svg",
  "./icons/produce/dragon-fruit.svg",
  "./icons/produce/elderberry.svg",
  "./icons/produce/elderflower.svg",
  "./icons/produce/fennel.svg",
  "./icons/produce/figs.svg",
  "./icons/produce/forced-rhubarb.svg",
  "./icons/produce/french-bean.svg",
  "./icons/produce/garlic.svg",
  "./icons/produce/ginger.svg",
  "./icons/produce/globe-artichoke.svg",
  "./icons/produce/gooseberry.svg",
  "./icons/produce/grapefruit.svg",
  "./icons/produce/grapes.svg",
  "./icons/produce/green-beans.svg",
  "./icons/produce/green-chilli.svg",
  "./icons/produce/greengage.svg",
  "./icons/produce/guava.svg",
  "./icons/produce/jerusalem-artichoke.svg",
  "./icons/produce/kale.svg",
  "./icons/produce/kiwi.svg",
  "./icons/produce/kohlrabi.svg",
  "./icons/produce/leek.svg",
  "./icons/produce/lemon.svg",
  "./icons/produce/lettuce.svg",
  "./icons/produce/lime.svg",
  "./icons/produce/loganberry.svg",
  "./icons/produce/lychees.svg",
  "./icons/produce/mandarin-clementine.svg",
  "./icons/produce/mangetout.svg",
  "./icons/produce/mango.svg",
  "./icons/produce/mangoes.svg",
  "./icons/produce/marrow.svg",
  "./icons/produce/melon.svg",
  "./icons/produce/mint.svg",
  "./icons/produce/morel-mushrooms.svg",
  "./icons/produce/mushroom.svg",
  "./icons/produce/nectarine.svg",
  "./icons/produce/new-potatoes.svg",
  "./icons/produce/okra.svg",
  "./icons/produce/onion.svg",
  "./icons/produce/orange.svg",
  "./icons/produce/pak-choi.svg",
  "./icons/produce/papaya.svg",
  "./icons/produce/parsley.svg",
  "./icons/produce/parsnip.svg",
  "./icons/produce/parsnips.svg",
  "./icons/produce/passion-fruit.svg",
  "./icons/produce/passionfruit.svg",
  "./icons/produce/pea.svg",
  "./icons/produce/peach.svg",
  "./icons/produce/peaches-nectarines.svg",
  "./icons/produce/pear.svg",
  "./icons/produce/pears.svg",
  "./icons/produce/pepper.svg",
  "./icons/produce/peppers.svg",
  "./icons/produce/pineapple.svg",
  "./icons/produce/plantain.svg",
  "./icons/produce/plum.svg",
  "./icons/produce/pomegranate.svg",
  "./icons/produce/pomegranates.svg",
  "./icons/produce/potato.svg",
  "./icons/produce/pre-packed-salad-baby-leaf.svg",
  "./icons/produce/pumpkin.svg",
  "./icons/produce/purple-sprouting-broccoli.svg",
  "./icons/produce/quince.svg",
  "./icons/produce/radish.svg",
  "./icons/produce/raspberries.svg",
  "./icons/produce/raspberry.svg",
  "./icons/produce/red-cabbage.svg",
  "./icons/produce/red-onion.svg",
  "./icons/produce/redcurrant.svg",
  "./icons/produce/rhubarb.svg",
  "./icons/produce/rocket.svg",
  "./icons/produce/runner-bean.svg",
  "./icons/produce/samphire.svg",
  "./icons/produce/savoy-cabbage.svg",
  "./icons/produce/shallot.svg",
  "./icons/produce/sorrel.svg",
  "./icons/produce/spinach.svg",
  "./icons/produce/spring-greens.svg",
  "./icons/produce/spring-onion.svg",
  "./icons/produce/squash.svg",
  "./icons/produce/strawberries.svg",
  "./icons/produce/strawberry.svg",
  "./icons/produce/summer-squash.svg",
  "./icons/produce/swede.svg",
  "./icons/produce/sweet-potato.svg",
  "./icons/produce/sweet-potatoes.svg",
  "./icons/produce/sweetcorn.svg",
  "./icons/produce/swiss-chard.svg",
  "./icons/produce/taro.svg",
  "./icons/produce/tayberry.svg",
  "./icons/produce/tomato.svg",
  "./icons/produce/turmeric.svg",
  "./icons/produce/turnip.svg",
  "./icons/produce/vine-tomatoes.svg",
  "./icons/produce/watercress.svg",
  "./icons/produce/watermelon.svg",
  "./icons/produce/white-cabbage.svg",
  "./icons/produce/white-potato.svg",
  "./icons/produce/wild-mushrooms.svg",
  "./icons/produce/winter-squash.svg",
  "./icons/produce/yam.svg",
  "./icons/catalogue/almonds.svg",
  "./icons/catalogue/apple-juice.svg",
  "./icons/catalogue/avocados.svg",
  "./icons/catalogue/bacon.svg",
  "./icons/catalogue/bagels.svg",
  "./icons/catalogue/baked-beans.svg",
  "./icons/catalogue/balsamic-vinegar.svg",
  "./icons/catalogue/bananas.svg",
  "./icons/catalogue/basmati-rice.svg",
  "./icons/catalogue/bicarbonate.svg",
  "./icons/catalogue/bin-bags.svg",
  "./icons/catalogue/blueberries.svg",
  "./icons/catalogue/broccoli.svg",
  "./icons/catalogue/brown-rice.svg",
  "./icons/catalogue/butter.svg",
  "./icons/catalogue/carrots.svg",
  "./icons/catalogue/caster-sugar.svg",
  "./icons/catalogue/cheddar-cheese.svg",
  "./icons/catalogue/cheddar.svg",
  "./icons/catalogue/chicken-breast.svg",
  "./icons/catalogue/chickpeas.svg",
  "./icons/catalogue/chopped-tomatoes.svg",
  "./icons/catalogue/coconut-milk.svg",
  "./icons/catalogue/coffee.svg",
  "./icons/catalogue/cornflakes.svg",
  "./icons/catalogue/cream-cheese.svg",
  "./icons/catalogue/crisps.svg",
  "./icons/catalogue/croissants.svg",
  "./icons/catalogue/cucumber.svg",
  "./icons/catalogue/dishwasher-tablets.svg",
  "./icons/catalogue/eggs.svg",
  "./icons/catalogue/extra-virgin-olive-oil.svg",
  "./icons/catalogue/free-range-eggs.svg",
  "./icons/catalogue/fresh-basil.svg",
  "./icons/catalogue/fresh-coriander.svg",
  "./icons/catalogue/frozen-berries.svg",
  "./icons/catalogue/frozen-peas.svg",
  "./icons/catalogue/frozen-spinach.svg",
  "./icons/catalogue/garlic.svg",
  "./icons/catalogue/greek-yoghurt.svg",
  "./icons/catalogue/green-grapes.svg",
  "./icons/catalogue/hula-hoops.svg",
  "./icons/catalogue/hummus.svg",
  "./icons/catalogue/ice-cream.svg",
  "./icons/catalogue/kidney-beans.svg",
  "./icons/catalogue/kitchen-roll.svg",
  "./icons/catalogue/laundry-detergent.svg",
  "./icons/catalogue/lemons.svg",
  "./icons/catalogue/lettuce.svg",
  "./icons/catalogue/limes.svg",
  "./icons/catalogue/minced-beef.svg",
  "./icons/catalogue/mozzarella.svg",
  "./icons/catalogue/natural-yoghurt.svg",
  "./icons/catalogue/noodles.svg",
  "./icons/catalogue/oat-milk.svg",
  "./icons/catalogue/olive-oil.svg",
  "./icons/catalogue/onions.svg",
  "./icons/catalogue/orange-juice.svg",
  "./icons/catalogue/oranges.svg",
  "./icons/catalogue/peanut-butter.svg",
  "./icons/catalogue/pears.svg",
  "./icons/catalogue/penne.svg",
  "./icons/catalogue/plain-flour.svg",
  "./icons/catalogue/porridge-oats.svg",
  "./icons/catalogue/rapeseed-oil.svg",
  "./icons/catalogue/red-onions.svg",
  "./icons/catalogue/roasting-potatoes.svg",
  "./icons/catalogue/salmon.svg",
  "./icons/catalogue/salted-butter.svg",
  "./icons/catalogue/sausages.svg",
  "./icons/catalogue/self-raising-flour.svg",
  "./icons/catalogue/semi-skimmed-milk.svg",
  "./icons/catalogue/skimmed-milk.svg",
  "./icons/catalogue/sourdough-loaf.svg",
  "./icons/catalogue/soy-sauce.svg",
  "./icons/catalogue/spaghetti.svg",
  "./icons/catalogue/spinach.svg",
  "./icons/catalogue/still-water.svg",
  "./icons/catalogue/tea-bags.svg",
  "./icons/catalogue/tinned-chopped-tomatoes.svg",
  "./icons/catalogue/tofu.svg",
  "./icons/catalogue/toilet-roll.svg",
  "./icons/catalogue/tomato-puree.svg",
  "./icons/catalogue/toothpaste.svg",
  "./icons/catalogue/tuna-steaks.svg",
  "./icons/catalogue/walnuts.svg",
  "./icons/catalogue/washing-up-liquid.svg",
  "./icons/catalogue/white-bread.svg",
  "./icons/catalogue/whole-milk.svg",
  "./icons/catalogue/wholemeal-bread.svg",
  "./icons/catalogue/wraps.svg",
  "./icons/aisle/bakery.svg",
  "./icons/aisle/chilled-dairy.svg",
  "./icons/aisle/cupboard.svg",
  "./icons/aisle/drinks.svg",
  "./icons/aisle/freezer.svg",
  "./icons/aisle/fresh-produce.svg",
  "./icons/aisle/household.svg",
  "./icons/aisle/meat-fish.svg",
  "./icons/aisle/other.svg",
  "./icons/ui/cart.svg",
  "./icons/ui/guide.svg",
  "./icons/ui/list.svg",
  "./icons/ui/organic.svg",
  "./icons/ui/origins.svg",
  "./icons/ui/season.svg",
  "./icons/ui/sources.svg"
];;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(CORE_ASSETS);
      await Promise.all(
        [...ICON_ASSETS, ...EMOJI_ASSETS, ...SEMANTIC_ICON_ASSETS].map((url) =>
          cache.add(url).catch((err) => {
            console.warn("[sw] optional asset failed:", url, err);
          })
        )
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("bobs-list-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

async function offlineShell() {
  return (
    (await caches.match("./index.html")) ||
    (await caches.match("./")) ||
    (await caches.match("/index.html")) ||
    Response.error()
  );
}

// Network-first: try network, fall back to cache, update cache on success.
async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch (_) {
    const cached = await caches.match(request);
    if (cached) return cached;
    if (request.mode === "navigate" || request.destination === "document") {
      return offlineShell();
    }
    return Response.error();
  }
}

// Stale-while-revalidate: return cache immediately (if any), refresh in background.
async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);

  return cached || (await networkPromise) || Response.error();
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const path = url.pathname;

  // App shell (HTML, JS, CSS, manifest) → network-first so deploys show up quickly
  if (
    request.mode === "navigate" ||
    path.endsWith(".html") ||
    path.endsWith(".js") ||
    path.endsWith(".css") ||
    path.endsWith("manifest.json") ||
    path === "/" ||
    path.endsWith("/")
  ) {
    event.respondWith(networkFirst(request));
    return;
  }

  // Data + icons → stale-while-revalidate (fast offline, still refreshes when online)
  if (
    path.includes("/data/") ||
    path.endsWith(".json") ||
    path.endsWith(".png") ||
    path.endsWith(".ico") ||
    path.endsWith(".svg") ||
    path.endsWith(".webp")
  ) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  // Everything else → network-first with cache fallback
  event.respondWith(networkFirst(request));
});
