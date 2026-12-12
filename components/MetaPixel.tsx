"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";

const pixelId = "2802990606763221";

declare global {
  interface Window {
    fbq?: (...args: string[]) => void;
  }
}

export function MetaPixel() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const lastView = useRef<string | null>(null);
  const track = /^\/(?:tienda|productos\/[^/]+|informacion\/[^/]+|carrito|checkout)?$/.test(pathname);

  useEffect(() => {
    if (!track) {
      lastView.current = null;
      return;
    }
    if (ready && window.fbq && lastView.current !== pathname) {
      window.fbq("trackSingle", pixelId, "PageView");
      lastView.current = pathname;
    }
  }, [pathname, track, ready]);

  if (!track) return null;

  return (
    <Script id="dmaestros-meta-pixel" strategy="afterInteractive" onReady={() => setReady(true)}>
      {`
        if (['dmaestros.cl', 'www.dmaestros.cl'].includes(location.hostname)) {
          !function(f,b,e,v,n,t,s){
            if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=true;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=true;t.src=v;
            s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)
          }(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
          // Route changes are tracked by usePathname above.
          fbq.disablePushState = true;
          fbq('set', 'autoConfig', false, '${pixelId}');
          fbq('init', '${pixelId}');
        }
      `}
    </Script>
  );
}
