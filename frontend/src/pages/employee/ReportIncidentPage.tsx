import { useRef, useState, type ChangeEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ImagePlus, Send, X } from "lucide-react";
import { useCreateIncident } from "../../api/hooks/useIncidents";
import { uploadIncidentAttachment } from "../../api/hooks/useAttachments";
import { useAppSelector } from "../../hooks/useAppSelector";
import { Button, MapBlock } from "../../components/ui";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import { formatApiError } from "../../utils/formatApiError";
import { isImageFile } from "../../utils/attachmentUrl";
import { PageHeader } from "../../components/layout/PageHeader";
import {
  btnGhost,
  btnLink,
  mutedText,
  textError,
  textarea,
} from "../../theme/classes";

type Form = { title: string; description: string; location: string };

export function ReportIncidentPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const create = useCreateIncident();
  const cityId = useAppSelector((s) => s.city.selectedCityId);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { register, handleSubmit, formState, control } = useForm<Form>({
    defaultValues: { title: "", description: "", location: "" },
  });
  const locationValue = useWatch({ control, name: "location" }) ?? "";

  const clearImage = () => {
    setImageFile(null);
    setImageError(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const onImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    setImageError(null);
    const file = e.target.files?.[0];
    if (!file) {
      clearImage();
      return;
    }
    if (!isImageFile(file)) {
      setImageError(t("report.imageInvalid"));
      e.target.value = "";
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    if (imageFile && !isImageFile(imageFile)) {
      setImageError(t("report.imageInvalid"));
      return;
    }
    if (!cityId) {
      setSubmitError(t("city.selectRequired"));
      return;
    }
    try {
      const res = (await create.mutateAsync({
        title: values.title,
        description: values.description,
        location: values.location,
        cityId,
      })) as {
        incident?: { id?: number };
      };
      const id = res.incident?.id;
      if (id && imageFile) {
        await uploadIncidentAttachment(id, imageFile);
      }
      if (id) navigate(`/user/incidents/${id}`, { state: { justSubmitted: true } });
      else navigate("/user/incidents");
    } catch (err) {
      setSubmitError(formatApiError(err, t));
    }
  });

  const busy = formState.isSubmitting || create.isPending;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title={t("report.title")} lead={t("report.lead")} revealTitle={false} />
      <form className="space-y-4" onSubmit={onSubmit}>
        <div>
          <Label htmlFor="title">{t("report.titleField")}</Label>
          <Input id="title" {...register("title", { required: true })} />
        </div>
        <div>
          <Label htmlFor="location">{t("report.location")}</Label>
          <p className={`mb-2 text-xs ${mutedText}`}>{t("report.locationHint")}</p>
          <Input id="location" {...register("location", { required: true })} />
          {locationValue.trim() ? (
            <div className="mt-3">
              <MapBlock location={locationValue} title={t("report.locationPreview")} />
            </div>
          ) : null}
        </div>
        <div>
          <Label htmlFor="description">{t("report.description")}</Label>
          <textarea
            id="description"
            rows={6}
            className={textarea}
            {...register("description", { required: true })}
          />
        </div>
        <div>
          <Label htmlFor="report-image">{t("report.image")}</Label>
          <p className={`mb-2 text-xs ${mutedText}`}>{t("report.imageHint")}</p>
          <input
            ref={fileInputRef}
            id="report-image"
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={onImageChange}
            aria-describedby={imageError ? "report-image-error" : undefined}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              className="inline-flex items-center gap-2"
              onClick={() => fileInputRef.current?.click()}
              disabled={busy}
            >
              <ImagePlus className="h-4 w-4 shrink-0" aria-hidden />
              {imageFile ? t("report.imageChange") : t("report.imagePick")}
            </Button>
            {imageFile ? (
              <button
                type="button"
                className={`${btnGhost} inline-flex items-center gap-1.5 text-error`}
                onClick={clearImage}
                disabled={busy}
              >
                <X className="h-4 w-4" aria-hidden />
                {t("report.imageRemove")}
              </button>
            ) : null}
          </div>
          {imageFile ? (
            <p className={`mt-2 text-sm ${mutedText}`}>
              {imageFile.name} ({Math.round(imageFile.size / 1024)} KB)
            </p>
          ) : null}
          {previewUrl ? (
            <img
              src={previewUrl}
              alt=""
              className="mt-3 max-h-48 w-auto max-w-full rounded-lg border border-border object-contain"
            />
          ) : null}
          {imageError ? (
            <p id="report-image-error" className={`mt-2 ${textError}`}>
              {imageError}
            </p>
          ) : null}
        </div>
        <p className={`text-xs ${mutedText}`}>{t("report.routingNote")}</p>
        {submitError ? <p className={textError}>{submitError}</p> : null}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={busy} className="inline-flex items-center gap-2">
            <Send className="h-4 w-4" aria-hidden />
            {busy ? t("report.submitting") : t("report.submit")}
          </Button>
          <Link to="/user/incidents" className={`${btnLink} self-center`}>
            {t("report.cancel")}
          </Link>
        </div>
      </form>
    </div>
  );
}
