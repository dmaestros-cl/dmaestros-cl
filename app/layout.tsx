import type { Metadata } from "next";
import Script from "next/script";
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
        <Script id="dmaestros-ga4" strategy="afterInteractive">
          {`
            if (['dmaestros.cl', 'www.dmaestros.cl'].includes(location.hostname) &&
                !/^[/](admin|auth|cuenta|checkout[/]resultado)([/]|$)/.test(location.pathname)) {
              window.dataLayer = window.dataLayer || [];
              window.gtag = function () { window.dataLayer.push(arguments); };
              gtag('js', new Date());
              gtag('config', 'G-GJLB6SJTFE');
              const tag = document.createElement('script');
              tag.async = true;
              tag.src = 'https://www.googletagmanager.com/gtag/js?id=G-GJLB6SJTFE';
              document.head.appendChild(tag);
            }
          `}
        </Script>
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
