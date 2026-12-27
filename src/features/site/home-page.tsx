import { useLocale, useTranslations } from "next-intl";
import { siteConfig } from "@/constants/site.config";
import { Intro } from "@/features/intro/intro";
import { Link } from "@/i18n/navigation";
import { siteClassName } from "./fonts";
import { Phrases } from "./phrases";
import { SiteNav } from "./site-nav";
import { SomaLogo } from "./soma-logo";
import { firstSentence } from "./text";
import "./site.css";

export function HomePage() {
  const t = useTranslations("home");
  const locale = useLocale();
  const tagline = t("tagline");
  const name = firstSentence(tagline);
  const { socials } = siteConfig;
  const links = [
    ["GitHub", socials.github],
    ["X", locale === "ja" ? socials.x_jp : socials.x_global],
    ["Zenn", socials.zenn],
    ["LinkedIn", socials.linkedin],
  ];
  const other = locale === "ja" ? "en" : "ja";

  return (
    <div className={`${siteClassName} home`}>
      <Intro>
        <h1 aria-label="Soma" className="home-logo">
          <SomaLogo />
        </h1>
      </Intro>
      <div className="home-bottom">
        <p className="home-tagline phrased">
          <Phrases text={name} />
          {/* 全角の「。」の後は空けない */}
          {name.endsWith(".") ? " " : ""}
          <br />
          <Phrases text={tagline.slice(name.length).trim()} />
        </p>
        <SiteNav className="home-nav" />
        <div className="home-links">
          {links.map(([label, href]) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          ))}
          <Link href="/" locale={other} lang={other} hrefLang={other}>
            {other === "ja" ? "日本語" : "English"}
          </Link>
        </div>
      </div>
    </div>
  );
}
