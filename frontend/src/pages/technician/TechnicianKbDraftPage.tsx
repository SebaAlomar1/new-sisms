import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { BookMarked } from "lucide-react";
import { useKbCategories, useCreateKbDraft } from "../../api/hooks/useKnowledgeBase";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import { formatApiError } from "../../utils/formatApiError";
import {
  alertSuccess,
  mutedText,
  pageLead,
  pageTitle,
  sectionIconWarning,
  select,
  textError,
  textarea,
} from "../../theme/classes";

type Form = { title: string; content: string; categoryId: string; attachmentsUrl: string };

export function TechnicianKbDraftPage() {
  const { t } = useTranslation();
  const cats = useKbCategories();
  const create = useCreateKbDraft();
  const [saved, setSaved] = useState(false);
  const { register, handleSubmit, reset, formState } = useForm<Form>({
    defaultValues: { title: "", content: "", categoryId: "", attachmentsUrl: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSaved(false);
    const categoryId = Number.parseInt(values.categoryId, 10);
    if (!Number.isFinite(categoryId)) return;
    const attachmentsUrl = values.attachmentsUrl.trim();
    await create.mutateAsync({
      title: values.title.trim(),
      content: values.content,
      categoryId,
      attachmentsUrl: attachmentsUrl.length > 0 ? attachmentsUrl : null,
    });
    setSaved(true);
    reset({ title: "", content: "", categoryId: "", attachmentsUrl: "" });
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className={`flex items-center gap-2 ${pageTitle}`}>
          <BookMarked className={`h-6 w-6 ${sectionIconWarning}`} aria-hidden />
          {t("techKbDraft.title")}
        </h1>
        <p className={pageLead}>{t("techKbDraft.lead")}</p>
      </div>

      {cats.isLoading ? <p className={mutedText}>{t("techKbDraft.loadingCats")}</p> : null}
      {cats.isError ? (
        <p className={textError}>{t("techKbDraft.catsError", { message: formatApiError(cats.error, t) })}</p>
      ) : null}

      {saved ? <p className={alertSuccess}>{t("techKbDraft.success")}</p> : null}

      <form className="space-y-4" onSubmit={onSubmit}>
        <div>
          <Label htmlFor="kb-title">{t("techKbDraft.articleTitle")}</Label>
          <Input id="kb-title" {...register("title", { required: true })} />
        </div>
        <div>
          <Label htmlFor="kb-category">{t("techKbDraft.category")}</Label>
          <select
            id="kb-category"
            className={select}
            disabled={!cats.data?.length}
            {...register("categoryId", { required: true })}
          >
            <option value="" disabled>
              {t("techKbDraft.selectCategory")}
            </option>
            {(cats.data ?? []).map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="kb-content">{t("kb.contentLabel")}</Label>
          <textarea id="kb-content" rows={10} className={textarea} {...register("content", { required: true })} />
        </div>
        <div>
          <Label htmlFor="kb-attach">{t("techKbDraft.attachmentsUrl")}</Label>
          <Input id="kb-attach" type="url" placeholder="https://…" {...register("attachmentsUrl")} />
        </div>
        {create.isError ? (
          <p className={textError}>{t("techKbDraft.error", { message: formatApiError(create.error, t) })}</p>
        ) : null}
        <Button type="submit" disabled={formState.isSubmitting || create.isPending || !cats.data?.length}>
          {create.isPending ? t("techKbDraft.submitting") : t("techKbDraft.submit")}
        </Button>
      </form>
    </div>
  );
}
