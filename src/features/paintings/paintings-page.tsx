import { useTranslations } from "next-intl";
import { siteClassName } from "@/features/site/fonts";
import { SiteHeader } from "@/features/site/site-header";
import { paintings } from "./manifest";
import { orderPaintings } from "./order";
import { PAINTING_ORDER } from "./painting-order";
import { PaintingsViewer } from "./paintings-viewer";
import "@/features/site/site.css";

export function PaintingsPage() {
  const t = useTranslations("nav");

  return (
    <div className={`${siteClassName} gal`}>
      <div className="gal-head">
        <SiteHeader current="paintings" lookAtCenter />
      </div>
      <h1 className="sr-only">{t("paintings")}</h1>
      <PaintingsViewer paintings={orderPaintings(paintings, PAINTING_ORDER)} />
    </div>
  );
}
