import { useRef, useState, type ChangeEvent } from "react";
import { useTranslation } from "react-i18next";
import { Download, ExternalLink, Paperclip, Upload } from "lucide-react";
import {
  useIncidentAttachments,
  useUploadIncidentAttachment,
  type IncidentAttachment,
} from "../../api/hooks/useAttachments";
import { Button } from "../ui/Button";
import { formatApiError } from "../../utils/formatApiError";
import {
  bodyText,
  btnSecondary,
  card,
  cardPadding,
  mutedText,
  sectionIconPrimary,
  sectionTitle,
  textError,
} from "../../theme/classes";
import {
  attachmentDisplayName,
  attachmentUrl,
  isImageMime,
} from "../../utils/attachmentUrl";

export type IncidentAttachmentsProps = {
  incidentId: number;
  canUpload: boolean;
};

function AttachmentRow({
  incidentId,
  row,
  onPreview,
}: {
  incidentId: number;
  row: IncidentAttachment;
  onPreview: (payload: { url: string; name: string }) => void;
}) {
  const { t } = useTranslation();
  const url = attachmentUrl(incidentId, row);
  const name = attachmentDisplayName(row.filePath);
  const image = isImageMime(row.fileType);

  return (
    <li className={`${card} bg-bg-secondary/80 p-3`}>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-text-main">{name}</p>
        <p className={`mt-0.5 text-xs ${mutedText}`}>
          {row.fileType} · {new Date(row.uploadedAt).toLocaleString()}
        </p>
      </div>
      {image ? (
        <button type="button" className="mt-2 block text-start" onClick={() => onPreview({ url, name })}>
          <img
            src={url}
            alt={name}
            className="max-h-48 max-w-full rounded-md border border-border object-contain"
          />
        </button>
      ) : null}
      <div className="mt-2 flex flex-wrap gap-2">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btnSecondary} gap-1.5 px-3 py-1.5 text-xs`}
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          {t("incidentDetail.attachmentsView")}
        </a>
        <a
          href={url}
          download={name}
          className={`${btnSecondary} gap-1.5 px-3 py-1.5 text-xs`}
        >
          <Download className="h-3.5 w-3.5" aria-hidden />
          {t("incidentDetail.attachmentsDownload")}
        </a>
      </div>
    </li>
  );
}

export function IncidentAttachments({ incidentId, canUpload }: IncidentAttachmentsProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ url: string; name: string } | null>(null);
  const list = useIncidentAttachments(incidentId);
  const upload = useUploadIncidentAttachment(incidentId);

  const onFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadError(null);
    try {
      await upload.mutateAsync(file);
    } catch (err) {
      setUploadError(formatApiError(err, t));
    }
  };

  return (
    <section className={cardPadding}>
      <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
        <Paperclip className={sectionIconPrimary} aria-hidden />
        {t("incidentDetail.attachmentsTitle")}
      </h2>

      {list.isLoading ? <p className={`mt-3 ${bodyText}`}>{t("incidentDetail.attachmentsLoading")}</p> : null}
      {list.isError ? (
        <p className={`mt-3 ${textError}`}>
          {t("incidentDetail.attachmentsListError", { message: formatApiError(list.error, t) })}
        </p>
      ) : null}

      {!list.isLoading && !list.isError && (list.data?.length ?? 0) === 0 ? (
        <p className={`mt-3 ${bodyText}`}>{t("incidentDetail.attachmentsEmpty")}</p>
      ) : null}

      {list.data && list.data.length > 0 ? (
        <ul className="mt-4 space-y-3">
          {list.data.map((row) => (
            <AttachmentRow key={row.id} incidentId={incidentId} row={row} onPreview={setPreview} />
          ))}
        </ul>
      ) : null}

      {canUpload ? (
        <div className="mt-4 border-t border-border pt-4">
          <input
            ref={fileInputRef}
            type="file"
            className="sr-only"
            onChange={onFileChange}
            aria-label={t("incidentDetail.attachmentsPick")}
          />
          <Button
            type="button"
            disabled={upload.isPending}
            className="inline-flex items-center gap-2"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" aria-hidden />
            {upload.isPending ? t("incidentDetail.attachmentsUploading") : t("incidentDetail.attachmentsUpload")}
          </Button>
          {uploadError ? <p className={`mt-2 ${textError}`}>{uploadError}</p> : null}
        </div>
      ) : (
        <p className={`mt-3 text-xs ${mutedText}`}>{t("incidentDetail.attachmentsReadOnly")}</p>
      )}
      {preview ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal>
          <div className="w-full max-w-4xl rounded-2xl border border-white/15 bg-slate-950/95 p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="truncate text-sm font-semibold text-slate-100">{preview.name}</p>
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="rounded-md border border-white/20 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"
              >
                {t("common.close")}
              </button>
            </div>
            <img src={preview.url} alt={preview.name} className="max-h-[75vh] w-full rounded-xl object-contain" />
          </div>
        </div>
      ) : null}
    </section>
  );
}
