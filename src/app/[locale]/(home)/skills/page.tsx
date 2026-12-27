import { useTranslations } from "next-intl";
import type { SkillItem } from "@/components/shared/SkillItem";
import { ListPage } from "@/features/site/list-page";

export default function Page() {
  const t = useTranslations("skills");
  const items: SkillItem[] = t.raw("items");

  return (
    <ListPage
      title={t("title")}
      rows={items.map((item) => ({
        date: item.experience,
        title: item.name,
        href: item.link,
        note: item.description,
      }))}
    />
  );
}
