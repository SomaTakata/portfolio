import { useTranslations } from "next-intl";
import type { NewsItem } from "@/components/shared/NewsItem";
import { ListPage } from "@/features/site/list-page";

export default function Page() {
  const t = useTranslations();
  const items: NewsItem[] = t.raw("news.items");

  return (
    <ListPage
      current="news"
      title={t("nav.news")}
      rows={items.map((item) => ({
        date: item.date,
        title: item.title,
        href: item.link,
        note: item.type,
      }))}
    />
  );
}
