/** Display label for incident category (DB stores Arabic names). */
export function categoryLabel(
  category: { name: string } | null | undefined,
  language: string,
  t: (key: string, options?: { defaultValue?: string }) => string
): string {
  if (!category?.name) return "—";
  const key = `categories.${category.name}`;
  const translated = t(key, { defaultValue: category.name });
  if (language.startsWith("ar")) return category.name;
  return translated !== key ? translated : category.name;
}
