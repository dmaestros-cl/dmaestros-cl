import type { Metadata } from "next";
import { CartProvider } from "@/components/CartProvider";
import { MetaPixel } from "@/components/MetaPixel";
import { SiteFooter } from "@/components/SiteFooter";
import { NavigationScrollReset } from "@/components/NavigationScrollReset";
import { StoreCategoriesProvider } from "@/components/StoreCategoriesProvider";
import { getPublicCategories } from "@/lib/catalog-db";
import "./globals.css";

export const metadata: Metadata = {
  title: "DMaestros | Muebles y juguetes en madera",
  description: "Piezas de madera noble hechas a mano con dedicación y pasión.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const categories = await getPublicCategories();

  return (
    <html lang="es" data-scroll-behavior="smooth">
      <body>
        <MetaPixel />
        <CartProvider>
          <StoreCategoriesProvider categories={categories}>{children}</StoreCategoriesProvider>
          <SiteFooter />
          <NavigationScrollReset />
        </CartProvider>
      </body>
    </html>
  );
}
