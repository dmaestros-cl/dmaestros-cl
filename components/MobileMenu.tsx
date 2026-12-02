"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { CategoryNavLink } from "@/components/ResponsiveCategoryNav";

export function MobileMenu({ links }: { links: CategoryNavLink[] }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  return (
    <div className="mobile-menu-control">
      <button type="button" aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open} aria-controls={menuId} onClick={() => setOpen((current) => !current)}>
        <span>MENÚ</span><i aria-hidden="true" />
      </button>
      {open && (
        <nav id={menuId} className="mobile-menu-panel" aria-label="Menú móvil">
          {links.map(({ label, href }) => <Link href={href} key={href} onNavigate={() => setOpen(false)}>{label}</Link>)}
          <a href="mailto:contacto@dmaestros.cl" onClick={() => setOpen(false)}>Contacto</a>
        </nav>
      )}
    </div>
  );
}
