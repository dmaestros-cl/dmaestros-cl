import { getPublicCatalog } from "@/lib/catalog-db";

const site = "https://www.dmaestros.cl";

function csvRow(values: string[]) {
  return values.map(value => '"' + value.replace(/\s+/g, " ").trim().replaceAll('"', '""') + '"').join(",");
}

export async function GET() {
  const { products } = await getPublicCatalog();
  const rows = [csvRow([
    "id", "title", "description", "availability", "condition", "price",
    "link", "image_link", "brand", "product_type", "sale_price",
  ])];

  for (const p of products) {
    if (p.saleMode !== "buy" || !p.price || p.price <= 0) continue;
    const image = p.image || p.images?.[0];
    if (!image) continue;

    rows.push(csvRow([
      p.sku, p.name, p.description?.trim() || p.name + " - " + p.category,
      p.available === false ? "out of stock" : "in stock",
      "new", p.price + " CLP",
      site + "/productos/" + encodeURIComponent(p.slug || p.sku),
      new URL(image, site).href, "DMaestros", p.category,
      p.salePrice && p.salePrice > 0 && p.salePrice < p.price ? p.salePrice + " CLP" : "",
    ]));
  }

  return new Response(rows.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
