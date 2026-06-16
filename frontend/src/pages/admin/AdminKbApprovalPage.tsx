import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { BookMarked } from "lucide-react";
import {
  useAdminKbDrafts,
  useDeleteKbDraft,
  useKbCategories,
  usePublishKbArticle,
  useUpdateKbDraft,
  type KbDraftRow,
} from "../../api/hooks/useKnowledgeBase";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import { Modal } from "../../components/ui/Modal";
import { formatApiError } from "../../utils/formatApiError";
import {
  bodyText,
  btnDanger,
  btnPrimary,
  btnSecondary,
  cardPadding,
  mutedText,
  pageLead,
  pageTitle,
  sectionIconPrimary,
  sectionTitle,
  select,
  textError,
  textarea,
} from "../../theme/classes";

type EditForm = { title: string; content: string; categoryId: string; attachmentsUrl: string };

export function AdminKbApprovalPage() {
  const { t } = useTranslation();
  const drafts = useAdminKbDrafts();
  const cats = useKbCategories();
  const publish = usePublishKbArticle();
  const updateDraft = useUpdateKbDraft();
  const removeDraft = useDeleteKbDraft();
  const [lastErrorId, setLastErrorId] = useState<number | null>(null);
  const [editing, setEditing] = useState<KbDraftRow | null>(null);
  const [deleting, setDeleting] = useState<KbDraftRow | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState } = useForm<EditForm>({
    defaultValues: { title: "", content: "", categoryId: "", attachmentsUrl: "" },
  });

  useEffect(() => {
    if (!editing) return;
    reset({
      title: editing.title,
      content: editing.content,
      categoryId: String(editing.category.id),
      attachmentsUrl: editing.attachmentsUrl ?? "",
    });
    setActionError(null);
  }, [editing, reset]);

  const rows = drafts.data ?? [];

  const onEditSubmit = handleSubmit(async (values) => {
    if (!editing) return;
    const categoryId = Number.parseInt(values.categoryId, 10);
    if (!Number.isFinite(categoryId)) return;
    setActionError(null);
    const attachmentsUrl = values.attachmentsUrl.trim();
    try {
      await updateDraft.mutateAsync({
        articleId: editing.id,
        payload: {
          title: values.title.trim(),
          content: values.content,
          categoryId,
          attachmentsUrl: attachmentsUrl.length > 0 ? attachmentsUrl : null,
        },
      });
      setEditing(null);
    } catch (e) {
      setActionError(formatApiError(e, t));
    }
  });

  const confirmDelete = async () => {
    if (!deleting) return;
    setActionError(null);
    try {
      await removeDraft.mutateAsync(deleting.id);
      setDeleting(null);
    } catch (e) {
      setActionError(formatApiError(e, t));
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className={`flex items-center gap-2 ${pageTitle}`}>
          <BookMarked className={`h-6 w-6 ${sectionIconPrimary}`} aria-hidden />
          {t("adminKb.title")}
        </h1>
        <p className={pageLead}>{t("adminKb.lead")}</p>
      </div>

      {drafts.isLoading ? <p className={mutedText}>{t("adminKb.loading")}</p> : null}
      {drafts.isError ? (
        <p className={textError}>{t("adminKb.error", { message: formatApiError(drafts.error, t) })}</p>
      ) : null}

      {!drafts.isLoading && !drafts.isError && rows.length === 0 ? <p className={mutedText}>{t("adminKb.empty")}</p> : null}

      {rows.length > 0 ? (
        <div className="space-y-6">
          {rows.map((row) => (
            <article key={row.id} className={cardPadding}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <h2 className={sectionTitle}>{row.title}</h2>
                  <p className={`text-xs ${mutedText}`}>
                    {t("adminKb.meta", {
                      category: row.category.name,
                      author: row.author.fullName,
                      date: new Date(row.createdAt).toLocaleString(),
                    })}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col gap-2">
                  <Button
                    type="button"
                    disabled={publish.isPending || updateDraft.isPending || removeDraft.isPending}
                    onClick={async () => {
                      setLastErrorId(null);
                      try {
                        await publish.mutateAsync(row.id);
                        setLastErrorId(null);
                      } catch {
                        setLastErrorId(row.id);
                      }
                    }}
                  >
                    {publish.isPending ? t("adminKb.publishing") : t("adminKb.publish")}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={publish.isPending || updateDraft.isPending || removeDraft.isPending}
                    onClick={() => {
                      setEditing(row);
                      setActionError(null);
                    }}
                  >
                    {t("adminKb.editDraft")}
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    disabled={publish.isPending || updateDraft.isPending || removeDraft.isPending}
                    onClick={() => {
                      setDeleting(row);
                      setActionError(null);
                    }}
                  >
                    {t("adminKb.deleteDraft")}
                  </Button>
                </div>
              </div>
              <p className={`mt-3 line-clamp-4 whitespace-pre-wrap ${bodyText}`}>{row.content}</p>
              {lastErrorId === row.id && publish.isError ? (
                <p className={`mt-2 ${textError}`}>
                  {t("adminKb.publishError", { message: formatApiError(publish.error, t) })}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      ) : null}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={t("adminKb.editTitle")}
        description={editing ? t("adminKb.editLead", { title: editing.title }) : undefined}
        footer={
          <>
            <button type="button" className={btnSecondary} onClick={() => setEditing(null)}>
              {t("common.cancel")}
            </button>
            <button
              type="submit"
              form="kb-draft-edit-form"
              className={btnPrimary}
              disabled={formState.isSubmitting || updateDraft.isPending || !cats.data?.length}
            >
              {updateDraft.isPending ? t("adminKb.editSaving") : t("adminKb.editSave")}
            </button>
          </>
        }
      >
        <form id="kb-draft-edit-form" className="space-y-4" onSubmit={onEditSubmit}>
          <div>
            <Label htmlFor="edit-kb-title">{t("techKbDraft.articleTitle")}</Label>
            <Input id="edit-kb-title" {...register("title", { required: true })} />
          </div>
          <div>
            <Label htmlFor="edit-kb-category">{t("techKbDraft.category")}</Label>
            <select
              id="edit-kb-category"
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
            <Label htmlFor="edit-kb-content">{t("kb.contentLabel")}</Label>
            <textarea id="edit-kb-content" rows={8} className={textarea} {...register("content", { required: true })} />
          </div>
          <div>
            <Label htmlFor="edit-kb-attach">{t("techKbDraft.attachmentsUrl")}</Label>
            <Input id="edit-kb-attach" type="url" placeholder="https://…" {...register("attachmentsUrl")} />
          </div>
          {actionError && editing ? <p className={textError}>{t("adminKb.editError", { message: actionError })}</p> : null}
        </form>
      </Modal>

      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title={t("adminKb.deleteTitle")}
        description={deleting ? t("adminKb.deleteLead", { title: deleting.title }) : undefined}
        footer={
          <>
            <button type="button" className={btnSecondary} onClick={() => setDeleting(null)}>
              {t("common.cancel")}
            </button>
            <button
              type="button"
              className={btnDanger}
              disabled={removeDraft.isPending}
              onClick={() => void confirmDelete()}
            >
              {removeDraft.isPending ? t("adminKb.deleteSaving") : t("adminKb.deleteConfirm")}
            </button>
          </>
        }
      >
        <p className={`text-sm ${mutedText}`}>{t("adminKb.deleteWarning")}</p>
        {actionError && deleting ? <p className={`mt-3 ${textError}`}>{t("adminKb.deleteError", { message: actionError })}</p> : null}
      </Modal>
    </div>
  );
}
