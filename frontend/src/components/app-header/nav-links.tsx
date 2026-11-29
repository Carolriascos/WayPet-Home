"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLinksProps = {
  unreadCount: number;
  isAdmin: boolean;
};

const LINKS = [
  { href: "/", label: "Casos" },
  { href: "/reportar", label: "Reportar" },
  { href: "/mis-reportes", label: "Mis reportes" },
  { href: "/coincidencias", label: "Coincidencias" },
  { href: "/avistamientos", label: "Avistamientos" },
  { href: "/avisos", label: "Avisos" },
];

export default function NavLinks({ unreadCount, isAdmin }: NavLinksProps) {
  const pathname = usePathname();

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  }

  const links = isAdmin ? [...LINKS, { href: "/admin", label: "Admin" }] : LINKS;

  return (
    <>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={isActive(link.href) ? "page" : undefined}
        >
          {link.label}
          {link.href === "/avisos" && unreadCount > 0 && (
            <span className="badge" aria-label={`${unreadCount} avisos sin leer`}>
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Link>
      ))}
    </>
  );
}