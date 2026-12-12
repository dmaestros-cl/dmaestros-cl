"use client";

import { usePathname } from "next/navigation";
import type { CatalogProduct } from "@/lib/catalog";
import { useEffect, useRef } from "react";

const pixelId = "2802990606763221";

type Pixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  loaded: boolean;
  version: string;
  disablePushState: boolean;
  push?: Pixel;
};

declare global {
  interface Window {
    fbq?: Pixel;
    _fbq?: Pixel;
  }
}

// Initialize on demand so a direct product visit can queue its event before PageView.
function send(event: string, data?: Record<string, unknown>) {
  if (!["dmaestros.cl", "www.dmaestros.cl"].includes(location.hostname)) return false;
  try {
    if (!window.fbq) {
      const fbq: Pixel = Object.assign((...args: unknown[]) => {
        if (fbq.callMethod) fbq.callMethod(...args);
        else fbq.queue.push(args);
      }, { queue: [] as unknown[][], loaded: true, version: "2.0", disablePushState: true });
      fbq.push = fbq;
      window.fbq = window._fbq = fbq;
      fbq("set", "autoConfig", false, pixelId);
      fbq("init", pixelId);
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(script);
    }
    window.fbq("trackSingle", pixelId, event, data ?? {});
    return true;
  } catch {
    // Tracking failures must never interrupt checkout.
    return false;
  }
}

export function trackProduct(event: "ViewContent" | "AddToCart", product: CatalogProduct) {
  if (product.saleMode !== "buy" || !product.price || product.price <= 0 ||
      !(product.image || product.images?.[0])) return;
  const offer = product.salePrice;
  send(event, {
    content_ids: [product.sku],
    content_type: "product",
    value: offer && offer > 0 && offer < product.price ? offer : product.price,
    currency: "CLP",
  });
}

type PurchaseProps = {
  transactionId: string;
  amount: number;
  lines: { sku: string; quantity: number }[];
};

export function MetaPurchase({ transactionId, amount, lines }: PurchaseProps) {
  useEffect(() => {
    if (!lines.length || !(amount > 0)) return;
    const key = "dmaestros-meta-purchase-" + transactionId;
    try {
      if (localStorage.getItem(key)) return;
      const sent = send("Purchase", {
        content_ids: lines.map(line => line.sku),
        contents: lines.map(line => ({ id: line.sku, quantity: line.quantity })),
        content_type: "product",
        currency: "CLP",
        value: amount,
      });
      if (sent) localStorage.setItem(key, "1");
    } catch {
      // Skip tracking when storage is unavailable.
    }
  }, [transactionId, amount, lines]);
  return null;
}

export function MetaPixel() {
  const pathname = usePathname();
  const lastView = useRef<string | null>(null);
  const track = /^\/(?:tienda|productos\/[^/]+|informacion\/[^/]+|carrito|checkout)?$/.test(pathname);

  useEffect(() => {
    if (!track) {
      lastView.current = null;
      return;
    }
    if (lastView.current !== pathname) {
      send("PageView");
      lastView.current = pathname;
    }
  }, [pathname, track]);

  return null;
}
