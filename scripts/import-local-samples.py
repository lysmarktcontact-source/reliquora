"""Build the LOCAL-ONLY sample appliances from the CSV and photo folder.
Usage: python3 -I scripts/import-local-samples.py <products.csv> <photo folder>
Output is excluded from git and Vercel, and only read by `npm run dev`.
Stock, warranty and delivery claims in the CSV are deliberately not imported."""
import csv, json, re, shutil, sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
src_csv, photos = Path(sys.argv[1]), Path(sys.argv[2])
img_out = root / "public" / "local-samples"
data_out = root / ".data" / "local-samples.json"
img_out.mkdir(parents=True, exist_ok=True)
data_out.parent.mkdir(exist_ok=True)

products = []
for row in csv.DictReader(src_csv.open(encoding="utf-8-sig")):
    specs = dict(p.split(": ", 1) for p in row["Specs"].split(" | "))
    name, sku, model = row["Product_Name"], row["SKU"], specs["Model"]
    match = [f for f in photos.glob("*.jpg") if f"({model})_" in f.name]
    if len(match) != 1:
        sys.exit(f"{sku}: expected 1 photo for {model}, found {len(match)}")
    shutil.copyfile(match[0], img_out / f"{sku.lower()}.jpg")
    colour = re.search(r" - ([^-]+) \([^()]*\)$", name)
    products.append({
        "id": sku, "sku": sku,
        "slug": re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-"),
        "name": name, "brand": specs["Merk"], "category": "appliances",
        "summary": "Local design sample. Not for sale.",
        "description": ["This listing exists only on this computer, to preview the shop design."],
        "details": [{"label": "Brand", "value": specs["Merk"]}, {"label": "Model", "value": model},
                    {"label": "Type", "value": specs["Categorie"]}],
        "priceEur": round(float(row["Price"]) * 100),
        "availability": "out_of_stock", "stock": 0,
        "images": [{"src": f"/local-samples/{sku.lower()}.jpg", "alt": name, "width": 800, "height": 800}],
        "material": "", "colour": colour.group(1) if colour else "",
        "isDemo": True, "localOnly": True,
    })
products.sort(key=lambda p: p["sku"])
data_out.write_text(json.dumps(products, ensure_ascii=False, indent=2), encoding="utf-8")
print(len(products), "products;", len({p["slug"] for p in products}), "unique slugs;", [p["colour"] for p in products])
