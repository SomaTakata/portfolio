import { useTranslations } from "next-intl";
import type { TimelineItem } from "@/components/shared/TimelineItem";
import { ListPage } from "@/features/site/list-page";

export default function Page() {
  const t = useTranslations();
  const items: TimelineItem[] = t.raw("experience.items");

  return (
    <ListPage
      current="experience"
      title={t("nav.experience")}
      rows={items.map((item) => ({
        date: item.period,
        title: item.title,
        href: item.link,
        note: item.description,
      }))}
    />
  );
}
