import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { parseProductShippingScope } from "@/lib/product-shipping";
import type { CatalogProduct } from "@/lib/catalog";

// Share the active category list between the header and catalog for each request.
export const getPublicCategories = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("name")
    .eq("active", true)
    .order("sort_order");
  if (error) throw error;
  return (data ?? []).map((category) => category.name);
});

export async function getPublicCatalog() {
  const supabase = await createClient();
  const [
    { data: productRows, error: productError },
    categories,
  ] = await Promise.all([
    supabase
      .from("products")
      .select(
        "sku,slug,name,description,image_url,price,sale_price,stock,available,sale_mode,youtube_url,shipping_scope,installation_required,categories!inner(name,active),product_images(public_url,sort_order)",
      )
      .eq("active", true)
      .eq("categories.active", true)
      .order("created_at"),
    getPublicCategories(),
  ]);
  if (productError) throw productError;
  const products: CatalogProduct[] = (productRows ?? []).map((product) => {
    const category = Array.isArray(product.categories)
      ? product.categories[0]
      : product.categories;
    return {
      sku: product.sku,
      name: product.name,
      image: product.image_url,
      price: product.price == null ? undefined : Number(product.price),
      description: product.description,
      saleMode: product.sale_mode,
      salePrice:
        product.sale_price == null ? undefined : Number(product.sale_price),
      slug: product.slug,
      stock: product.stock,
      available: product.available,
      youtubeUrl: product.youtube_url ?? undefined,
      shippingScope: parseProductShippingScope(product.shipping_scope),
      installationRequired: product.installation_required,
      images: [...product.product_images]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((image) => image.public_url),
      category: category?.name ?? "Sin categoría",
    };
  });
  const { data: settings } = await supabase
    .from("store_settings")
    .select("whatsapp_number")
    .eq("id", true)
    .maybeSingle();
  return {
    products,
    categories,
    whatsappNumber: settings?.whatsapp_number ?? "",
  };
}
