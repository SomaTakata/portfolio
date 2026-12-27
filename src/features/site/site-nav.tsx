import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const ITEMS = [
  { key: "experience", href: "/experience" },
  { key: "works", href: "/works" },
  { key: "news", href: "/news" },
  { key: "paintings", href: "/gallery" },
  { key: "resume", href: "/resume" },
] as const;

export type Section = (typeof ITEMS)[number]["key"];

export function SiteNav({ current, className = "" }: { current?: Section; className?: string }) {
  const t = useTranslations("nav");

  return (
    <nav aria-label={t("label")} className={`nav ${className}`}>
      {ITEMS.map(({ key, href }) => (
        <Link key={key} href={href} aria-current={key === current ? "page" : undefined}>
          {t(key)}
        </Link>
      ))}
    </nav>
  );
}
