import { useTranslations } from "next-intl";
import type { ProjectItem } from "@/components/shared/ProjectItem";
import { ListPage } from "@/features/site/list-page";
import { firstSentence } from "@/features/site/text";

export default function Page() {
  const t = useTranslations();
  const items: ProjectItem[] = t.raw("projects.items");

  return (
    <ListPage
      current="works"
      title={t("nav.works")}
      large
      rows={items.map((item) => ({
        date: item.period,
        title: item.title,
        href: item.link || item.github,
        note: firstSentence(item.description ?? ""),
      }))}
    />
  );
}
