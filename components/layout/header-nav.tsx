"use client";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";
export function HeaderNav({ items }: { items: { href: string; label: string }[] }) {
  const locale = useLocale();
  const pathname = usePathname();
  return (
    <nav
      className="hidden lg:flex items-center gap-2 text-sm text-ink-soft"
      aria-label={
        locale === "az"
          ? "Əsas naviqasiya"
          : locale === "ru"
            ? "Основная навигация"
            : "Main navigation"
      }
    >
      {items.map((item) => {
        const active =
          pathname?.endsWith(item.href) ||
          (item.href === "/elanlar" && pathname?.includes("/elan/"));
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3.5 py-2 transition-colors ${active ? "bg-teal/10 text-teal-deep font-semibold" : "hover:text-ink hover:bg-black/[.03]"}`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
