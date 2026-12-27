import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SiteNav, type Section } from "./site-nav";
import { SomaLogo } from "./soma-logo";

export function SiteHeader({
  current,
  lookAtCenter,
}: {
  current?: Section;
  lookAtCenter?: boolean;
}) {
  const t = useTranslations("nav");

  return (
    <header className="hdr">
      <Link href="/" aria-label={t("home")} className="hdr-logo">
        <SomaLogo lookAtCenter={lookAtCenter} />
      </Link>
      <SiteNav current={current} className="hdr-nav" />
    </header>
  );
}
