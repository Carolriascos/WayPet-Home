"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useSessionStore } from "@/stores/session-store";

type Item = { href: string; label: string; icon: ReactNode; primary?: boolean };

const svgProps = {
  viewBox: "0 0 24 24",
  width: 26,
  height: 26,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const ITEMS: Item[] = [
  {
    href: "/",
    label: "Casos",
    icon: (
      <svg {...svgProps}>
        <path d="M3 11 12 4l9 7" />
        <path d="M5 10v10h14V10" />
      </svg>
    ),
  },
  {
    href: "/coincidencias",
    label: "Coincidencia",
    icon: (
      <svg {...svgProps}>
        <circle cx="9" cy="12" r="6" />
        <circle cx="15" cy="12" r="6" />
      </svg>
    ),
  },
  {
    href: "/reportar",
    label: "Reportar",
    primary: true,
    icon: (
      <svg {...svgProps} strokeWidth={2.4}>
        <path d="M12 5v14M5 12h14" />
      </svg>
    ),
  },
  {
    href: "/avisos",
    label: "Avisos",
    icon: (
      <svg {...svgProps}>
        <path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z" />
        <path d="M10 21h4" />
      </svg>
    ),
  },
  {
    href: "/avistamientos",
    label: "Avist.",
    icon: (
      <svg {...svgProps}>
        <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
    ),
  },
];

export default function BottomNav() {
  const pathname = usePathname();
  const unreadCount = useSessionStore((state) => state.unreadCount);

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <nav className="bottom-nav" aria-label="Navegación móvil">
      {ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={item.primary ? "bn-link bottom-nav-primary" : "bn-link"}
          aria-current={isActive(item.href) ? "page" : undefined}
        >
          <span className={item.primary ? "bn-icon bn-plus" : "bn-icon"}>{item.icon}</span>
          <span className="bn-label">{item.label}</span>
          {item.href === "/avisos" && unreadCount > 0 && (
            <span className="badge" aria-label={`${unreadCount} avisos sin leer`}>
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}