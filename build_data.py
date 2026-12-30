import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
GROCERY_CSV = ROOT / "grocery_staples.csv"
SEASONALITY_CSV = ROOT / "produce_seasonality.csv"
BASE_SEASONALITY_JSON = ROOT / "seasonality.json"

def build():
    aisles, staples = [], []
    with GROCERY_CSV.open(newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            if row["record_type"] == "aisle":
                aisles.append(row["name"])
            elif row["record_type"] == "staple":
                staples.append({"name": row["name"], "aisle": row["aisle"]})

    base = json.loads(BASE_SEASONALITY_JSON.read_text(encoding="utf-8"))
    by_id = {item["id"]: dict(item, months={}) for item in base.get("produce", [])}

    with SEASONALITY_CSV.open(newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            pid = row["produce_id"]
            item = by_id.setdefault(pid, {
                "id": pid,
                "name": row["produce_name"],
                "category": row["category"],
                "months": {},
                "organicPriority": row["organic_priority"] or "unranked",
                "evidenceConfidence": row["evidence_confidence"] or "Low",
                "sourceIds": [s for s in row["source_ids"].split("|") if s],
            })
            if row["month"]:
                m_obj = {"status": row["status"], "origin": row["origin"]}
                if row["verification"]:
                    m_obj["verification"] = row["verification"]
                item["months"][str(int(row["month"]))] = m_obj

    produce_list = list(by_id.values())
    grocery_out = {
        "meta": {
            "appName": base["meta"].get("appName", "Bob's List"),
            "version": base["meta"].get("version", "2.0.0"),
            "lastReviewed": base["meta"].get("lastReviewed", "2026-12-28"),
        },
        "months": ["January","February","March","April","May","June","July","August","September","October","November","December"],
        "aisles": aisles,
        "staples": staples,
    }
    seasonality_out = {
        "meta": {**base["meta"], "produceCount": len(produce_list)},
        "produce": produce_list,
    }

    (ROOT / "grocery.json").write_text(json.dumps(grocery_out, indent=2, ensure_ascii=False), encoding="utf-8")
    (ROOT / "seasonality.json").write_text(json.dumps(seasonality_out, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Built grocery.json ({len(staples)} staples) and seasonality.json ({len(produce_list)} produce items).")

if __name__ == "__main__":
    build()
