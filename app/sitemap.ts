import type { MetadataRoute } from "next";
import { getPublicCatalog } from "@/lib/catalog-db";
import { createClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = await createClient();
  const [{ products }, { data, error }] = await Promise.all([
    getPublicCatalog(),
    db.from("footer_links").select("slug").eq("active", true).not("slug", "is", null),
  ]);
  if (error) throw error;

  const paths = new Set([
    "/",
    "/tienda",
    ...products.map(p => "/productos/" + encodeURIComponent(p.slug || p.sku)),
    ...(data ?? []).filter(page => page.slug).map(page => "/informacion/" + encodeURIComponent(page.slug)),
  ]);
  return Array.from(paths, path => ({ url: "https://www.dmaestros.cl" + path }));
}
