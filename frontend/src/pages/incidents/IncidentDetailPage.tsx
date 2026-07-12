import { useMemo, useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Ban, Building2, CheckCircle2, Clock3, ListChecks, MessageSquare } from "lucide-react";
import { IncidentAttachments, IncidentSlaPanel, PriorityResponseEstimate, type IncidentSla } from "../../components/incidents";
import { canUploadIncidentAttachments } from "../../utils/incidentAccess";
import { useAppSelector } from "../../hooks/useAppSelector";
import {
  useApproveIncident,
  useCancelIncident,
  useIncidentDetail,
  usePostComment,
  useUpdateIncidentPriority,
  useUpdateIncidentStatus,
  type IncidentDetailResponse,
} from "../../api/hooks/useIncidents";
import { departmentLabel, useServiceDepartments } from "../../api/hooks/useDepartments";
import { useIncidentRealtime } from "../../hooks/useIncidentRealtime";
import { TimelineView, type TimelineItem } from "../../components/common/TimelineView";
import { StatusBadge } from "../../components/common/StatusBadge";
import { PriorityIcon } from "../../components/common/PriorityIcon";
import { Button, MapBlock } from "../../components/ui";
import { Label } from "../../components/ui/Label";
import {
  alertSuccess,
  bodyText,
  cardPadding,
  linkBack,
  mutedText,
  pageTitleLg,
  sectionIconPrimary,
  sectionTitle,
  select,
  textError,
  textarea,
} from "../../theme/classes";
import { statusOptionsForTechnician } from "../../utils/incidentStatus";
import { incidentStatusLabel } from "../../utils/incidentStatusLabel";
import { incidentPriorityLabel } from "../../utils/incidentPriorityLabel";

type AiAnalysisShape = {
  confidenceScore: number | null;
  predictedCategory?: { name: string } | null;
};

function normalizeTimeline(detail: IncidentDetailResponse): TimelineItem[] {
  const base = detail.timeline.map((item) => ({
    ...item,
    at: typeof item.at === "string" ? item.at : new Date(item.at as unknown as Date).toISOString(),
  })) as TimelineItem[];

  const inc = detail.incident as Record<string, unknown> & {
    createdAt?: string;
    priority?: string;
    aiAnalysis?: AiAnalysisShape | null;
  };
  const ai = inc.aiAnalysis;
  if (ai?.predictedCategory?.name) {
    const at =
      typeof inc.createdAt === "string"
        ? inc.createdAt
        : new Date(inc.createdAt as unknown as Date).toISOString();
    base.unshift({
      type: "AI",
      at,
      payload: {
        categoryName: ai.predictedCategory.name,
        confidenceScore: ai.confidenceScore,
        suggestedPriority: String(inc.priority ?? ""),
      },
    });
  }

  return base.sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
}

type CommentForm = { text: string };

function statusTone(status: string): string {
  if (status === "NEW") return "border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-300";
  if (status === "IN_PROGRESS") return "border-indigo-500/35 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300";
  if (status === "CLOSED") return "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  if (status === "RESOLVED") return "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  if (status === "NEEDS_INFO") return "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300";
  if (status === "PENDING_ROUTING") return "border-[#8E44AD]/35 bg-[#8E44AD]/10 text-[#8E44AD]";
  if (status === "WAITING_PARTS") return "border-[#E67E22]/35 bg-[#E67E22]/10 text-[#E67E22]";
  if (status === "WAITING_OTHER_ENTITY") return "border-[#5D6D7E]/35 bg-[#5D6D7E]/10 text-[#5D6D7E]";
  if (status === "TRANSFERRED_TO_OTHER_DEPT") return "border-[#48C9B0]/35 bg-[#48C9B0]/10 text-[#2f9f93]";
  if (status === "PARTIALLY_PROCESSED") return "border-[#F1C40F]/35 bg-[#F1C40F]/10 text-[#b08a00]";
  if (status === "CANCELLED_BY_CITIZEN") return "border-[#95A5A6]/35 bg-[#95A5A6]/10 text-[#6f7f80]";
  if (status === "UNPROCESSABLE") return "border-[#C0392B]/35 bg-[#C0392B]/10 text-[#C0392B]";
  if (status === "IN_EXECUTION") return "border-[#3498DB]/35 bg-[#3498DB]/10 text-[#3498DB]";
  if (status === "COMPLETED") return "border-[#2ECC71]/35 bg-[#2ECC71]/10 text-[#2ECC71]";
  if (status === "DELAYED") return "border-[#E74C3C]/35 bg-[#E74C3C]/10 text-[#E74C3C]";
  if (status === "CLOSED_WITHOUT_SOLUTION") return "border-[#7F8C8D]/35 bg-[#7F8C8D]/10 text-[#7F8C8D]";
  return "border-border bg-bg-secondary text-text-secondary";
}

function IncidentDetailInner({
  incidentId,
  listPath,
  adminIncidentTools,
}: {
  incidentId: number;
  listPath: string;
  adminIncidentTools?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const justSubmitted = Boolean((location.state as { justSubmitted?: boolean } | null)?.justSubmitted);
  const role = useAppSelector((s) => s.auth.user?.role);
  const userId = useAppSelector((s) => s.auth.user?.id);
  const { data, isLoading, isError } = useIncidentDetail(incidentId);
  useIncidentRealtime(incidentId);
  const postComment = usePostComment(incidentId);
  const updateStatus = useUpdateIncidentStatus(incidentId);
  const approveIncident = useApproveIncident(incidentId);
  const updatePriority = useUpdateIncidentPriority(incidentId);
  const cancelIncident = useCancelIncident(incidentId);
  const { register, handleSubmit, reset, formState } = useForm<CommentForm>({ defaultValues: { text: "" } });
  const [status, setStatus] = useState<string>("");
  const [resolutionSummary, setResolutionSummary] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [approveDeptId, setApproveDeptId] = useState<string>("");
  const [approveError, setApproveError] = useState<string | null>(null);
  const [priorityEdit, setPriorityEdit] = useState<string>("");
  const [priorityError, setPriorityError] = useState<string | null>(null);
  const incidentCityId = (data?.incident as { cityId?: number } | undefined)?.cityId ?? null;
  const departments = useServiceDepartments(incidentCityId);

  useEffect(() => {
    if (data?.incident) {
      setPriorityEdit(String((data.incident as { priority?: string }).priority ?? ""));
    }
  }, [data?.incident]);

  const timelineItems = useMemo(() => (data ? normalizeTimeline(data) : []), [data]);

  const onComment = handleSubmit(async (values) => {
    await postComment.mutateAsync(values.text);
    reset();
  });

  if (isLoading) return <p className={mutedText}>{t("incidentDetail.loading")}</p>;
  if (isError || !data) {
    return <p className={textError}>{t("incidentDetail.notFound")}</p>;
  }

  const inc = data.incident;
  const tech = inc.technician;
  const serviceDept = (inc as { serviceDepartment?: { nameAr: string; nameEn: string } | null })
    .serviceDepartment;
  const resolutionText = String((inc as { resolutionSummary?: string | null }).resolutionSummary ?? "");
  const cancelReasonText = String((inc as { cancelReason?: string | null }).cancelReason ?? "");
  const cancelledAt = (inc as { cancelledAt?: string | null }).cancelledAt;
  const terminalStatuses = new Set([
    "CLOSED",
    "RESOLVED",
    "COMPLETED",
    "CLOSED_WITHOUT_SOLUTION",
    "CANCELLED_BY_CITIZEN",
    "UNPROCESSABLE",
  ]);
  const canCancelAsCitizen =
    role === "EMPLOYEE" &&
    inc.creator.id === userId &&
    !terminalStatuses.has(String(inc.status));
  const statusChoices =
    role === "TECHNICIAN" ? statusOptionsForTechnician(String(inc.status)) : [];
  const canChangeStatus = role === "TECHNICIAN" && statusChoices.length > 0;
  const showStatusReadOnly = role === "ADMIN" && Boolean(adminIncidentTools);
  const canApproveAndForward =
    role === "ADMIN" && String(inc.status) === "NEW";
  const priorityLocked = ["CLOSED", "CLOSED_WITHOUT_SOLUTION", "CANCELLED_BY_CITIZEN"].includes(
    String(inc.status)
  );
  const canEditPriority =
    !priorityLocked &&
    ((role === "ADMIN" && Boolean(adminIncidentTools)) ||
      (role === "EMPLOYEE" &&
        inc.creator.id === userId &&
        String(inc.status) === "NEW"));
  const needsResolutionNote = status === "CLOSED" || status === "RESOLVED" || status === "COMPLETED";
  const canUploadAttachments =
    Boolean(userId && role) &&
    canUploadIncidentAttachments(role!, userId!, {
      creatorId: inc.creator.id,
      technicianId: tech?.id ?? null,
    });
  const isReporterView = role === "EMPLOYEE" && !adminIncidentTools;
  const showPriorityEstimate =
    isReporterView && !terminalStatuses.has(String(inc.status));

  const locationText = String((inc as { location?: string }).location ?? "");

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {justSubmitted && isReporterView ? (
        <p className={alertSuccess} role="status">
          {t("incidentDetail.submitSuccessBanner")}
        </p>
      ) : null}
      <div>
        <Link to={listPath} className={`${linkBack} gap-1.5`}>
          <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden />
          {t("incidentDetail.back")}
        </Link>
        <h1 className={`mt-2 ${pageTitleLg}`}>{inc.title}</h1>
        <div className={`mt-2 flex flex-wrap items-center gap-3 ${bodyText}`}>
          <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${statusTone(String(inc.status))}`}>
            <StatusBadge status={String(inc.status)} />
          </span>
          <PriorityIcon priority={String(inc.priority)} />
          <span>#{inc.id}</span>
          {locationText ? <span>{locationText}</span> : null}
        </div>
        {showPriorityEstimate ? (
          <div className="mt-3 max-w-2xl">
            <PriorityResponseEstimate
              priority={String(inc.priority)}
              cityId={(inc as { cityId?: number }).cityId}
            />
          </div>
        ) : null}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className={cardPadding}>
            <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
              <Building2 className={sectionIconPrimary} aria-hidden />
              {t("incidentDetail.routingSection")}
            </h2>
            <p className={`mt-2 ${bodyText}`}>
              <span className="font-medium text-text-main">{t("incidentDetail.serviceDepartment")}: </span>
              {serviceDept ? departmentLabel(serviceDept, i18n.language) : "—"}
            </p>
            <p className={`mt-2 ${bodyText}`}>
              <span className="font-medium text-text-main">{t("incidentDetail.assignedTechnician")}: </span>
              {tech ? `${tech.fullName} (${tech.email})` : t("incidentDetail.unassigned")}
            </p>
            {resolutionText ? (
              <div className="mt-3">
                <p className="font-medium text-text-main">{t("incidentDetail.resolutionSummary")}</p>
                <p className={`mt-1 whitespace-pre-wrap ${bodyText}`}>{resolutionText}</p>
              </div>
            ) : null}
            {String(inc.status) === "CANCELLED_BY_CITIZEN" ? (
              <div className="mt-3 rounded-lg border border-[#95A5A6]/35 bg-[#95A5A6]/10 p-3">
                <p className="font-medium text-text-main">{t("incidentDetail.cancelledBanner")}</p>
                {cancelReasonText ? (
                  <p className={`mt-1 whitespace-pre-wrap ${bodyText}`}>
                    {t("incidentDetail.cancelReasonLabel")}: {cancelReasonText}
                  </p>
                ) : null}
                {cancelledAt ? (
                  <p className={`mt-1 ${mutedText}`}>
                    {t("incidentDetail.cancelledAt", {
                      time: new Date(cancelledAt).toLocaleString(),
                    })}
                  </p>
                ) : null}
              </div>
            ) : null}
          </section>

          <section className={cardPadding}>
            <h2 className={sectionTitle}>{t("incidentDetail.description")}</h2>
            <p className={`mt-2 whitespace-pre-wrap ${bodyText}`}>{String(inc.description)}</p>
          </section>

          <MapBlock
            location={locationText}
            title={t("incidentDetail.locationMap")}
          />

          <IncidentAttachments incidentId={incidentId} canUpload={canUploadAttachments} />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:h-fit">
          <section className={`${cardPadding} border border-border/70`}>
            <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
              <Clock3 className={sectionIconPrimary} aria-hidden />
              {t("incidentDetail.quickStatus")}
            </h2>
            <div className="mt-3 space-y-2 text-sm">
              <p className="text-text-main">
                <span className="font-medium">{t("incidentDetail.incidentStatus")}:</span> {String(inc.status)}
              </p>
              <p className="text-text-main">
                <span className="font-medium">{t("incidentDetail.priority")}:</span>{" "}
                {incidentPriorityLabel(t, String(inc.priority))}
              </p>
              <p className="text-text-main">
                <span className="font-medium">{t("incidentDetail.createdAt")}:</span>{" "}
                {new Date(String((inc as { createdAt?: string }).createdAt ?? new Date().toISOString())).toLocaleString()}
              </p>
            </div>
          </section>
          <IncidentSlaPanel
            sla={(inc as { sla?: IncidentSla | null }).sla}
            expectedResolution={data.expectedResolution}
          />
        </aside>
      </div>

      {canCancelAsCitizen ? (
        <section className={`${cardPadding} border border-[#95A5A6]/35`}>
          <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
            <Ban className={sectionIconPrimary} aria-hidden />
            {t("incidentDetail.cancelSection")}
          </h2>
          <p className={`mt-2 ${mutedText}`}>{t("incidentDetail.cancelLead")}</p>
          <div className="mt-4 space-y-3">
            <div>
              <Label htmlFor="cancel-reason">{t("incidentDetail.cancelReasonLabel")}</Label>
              <textarea
                id="cancel-reason"
                rows={2}
                className={`${textarea} mt-1.5`}
                value={cancelReason}
                onChange={(e) => {
                  setCancelReason(e.target.value);
                  setCancelError(null);
                }}
                placeholder={t("incidentDetail.cancelReasonPlaceholder")}
              />
            </div>
            <Button
              type="button"
              variant="danger"
              disabled={cancelIncident.isPending || cancelReason.trim().length < 3}
              onClick={async () => {
                setCancelError(null);
                try {
                  await cancelIncident.mutateAsync({ cancelReason: cancelReason.trim() });
                  setCancelReason("");
                } catch {
                  setCancelError(t("incidentDetail.cancelError"));
                }
              }}
            >
              {cancelIncident.isPending ? t("incidentDetail.cancelling") : t("incidentDetail.cancelReport")}
            </Button>
            {cancelError ? <p className={textError}>{cancelError}</p> : null}
          </div>
        </section>
      ) : null}

      {showStatusReadOnly ? (
        <section className={cardPadding}>
          <h2 className={sectionTitle}>{t("incidentDetail.incidentStatus")}</h2>
          <div className="mt-2">
            <StatusBadge status={String(inc.status)} />
          </div>
          <p className={`mt-2 ${mutedText}`}>{t("incidentDetail.statusViewOnly")}</p>
        </section>
      ) : null}

      {canEditPriority ? (
        <section className={cardPadding}>
          <h2 className={sectionTitle}>{t("incidentDetail.editPrioritySection")}</h2>
          <p className={`mt-1 ${mutedText}`}>{t("incidentDetail.editPriorityLead")}</p>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div className="min-w-[12rem] flex-1">
              <Label htmlFor="incident-priority">{t("incidentDetail.priority")}</Label>
              <select
                id="incident-priority"
                className={`${select} mt-1.5`}
                value={priorityEdit}
                onChange={(e) => {
                  setPriorityEdit(e.target.value);
                  setPriorityError(null);
                }}
                disabled={updatePriority.isPending}
              >
                <option value="LOW">{t("incidents.priorityLow")}</option>
                <option value="MEDIUM">{t("incidents.priorityMedium")}</option>
                <option value="HIGH">{t("incidents.priorityHigh")}</option>
              </select>
            </div>
            <Button
              type="button"
              disabled={
                updatePriority.isPending ||
                !priorityEdit ||
                priorityEdit === String(inc.priority)
              }
              onClick={async () => {
                setPriorityError(null);
                try {
                  await updatePriority.mutateAsync({ priority: priorityEdit });
                } catch {
                  setPriorityError(t("incidentDetail.priorityError"));
                }
              }}
            >
              {updatePriority.isPending
                ? t("incidentDetail.savingPriority")
                : t("incidentDetail.savePriority")}
            </Button>
          </div>
          {priorityError ? <p className={`mt-2 ${textError}`}>{priorityError}</p> : null}
        </section>
      ) : null}

      {canApproveAndForward ? (
        <section className={cardPadding}>
          <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
            <CheckCircle2 className={sectionIconPrimary} aria-hidden />
            {t("incidentDetail.approveSection")}
          </h2>
          <p className={`mt-2 ${mutedText}`}>{t("incidentDetail.approveLead")}</p>

          <div className="mt-4 space-y-3">
            <div>
              <Label htmlFor="approve-dept">{t("incidentDetail.approveDepartmentLabel")}</Label>
              <select
                id="approve-dept"
                className={select}
                value={approveDeptId}
                onChange={(e) => {
                  setApproveDeptId(e.target.value);
                  setApproveError(null);
                }}
                disabled={approveIncident.isPending || departments.isLoading}
              >
                <option value="">{t("incidentDetail.approveDepartmentPlaceholder")}</option>
                {(departments.data ?? []).map((d) => (
                  <option key={d.id} value={String(d.id)}>
                    {departmentLabel(d, i18n.language)}
                  </option>
                ))}
              </select>
              {departments.isError ? (
                <p className={`mt-1 text-xs ${textError}`}>{t("incidentDetail.departmentsLoadError")}</p>
              ) : null}
            </div>

            <Button
              type="button"
              disabled={approveIncident.isPending || !approveDeptId}
              onClick={() => {
                const id = Number.parseInt(approveDeptId, 10);
                if (!Number.isFinite(id) || id < 1) {
                  setApproveError(t("incidentDetail.approveDepartmentRequired"));
                  return;
                }
                setApproveError(null);
                approveIncident.mutate({ serviceDepartmentId: id });
              }}
            >
              {approveIncident.isPending
                ? t("incidents.approving")
                : t("incidents.approveBtn")}
            </Button>
          </div>

          {approveError ? (
            <p className={`mt-2 ${textError}`}>{approveError}</p>
          ) : null}
          {approveIncident.isError ? (
            <p className={`mt-2 ${textError}`}>
              {t("incidents.approveError", { message: "" })}
            </p>
          ) : null}
        </section>
      ) : null}

      {canChangeStatus ? (
        <section className={cardPadding}>
          <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
            <ListChecks className={sectionIconPrimary} aria-hidden />
            {t("incidentDetail.updateStatus")}
          </h2>
          <p className={`mt-1 ${mutedText}`}>
            {t("incidentDetail.currentStatus")}: {String(inc.status)}
          </p>
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap items-end gap-3">
              <select
                className={select}
                value={status || ""}
                onChange={(e) => setStatus(e.target.value)}
                aria-label={t("incidentDetail.newStatus")}
              >
                <option value="">{t("incidentDetail.selectNewStatus")}</option>
                {statusChoices.map((s) => (
                  <option key={s} value={s}>
                    {incidentStatusLabel(t, s)}
                  </option>
                ))}
              </select>
            </div>
            {needsResolutionNote ? (
              <div>
                <Label htmlFor="resolution-summary">{t("incidentDetail.resolutionSummaryLabel")}</Label>
                <textarea
                  id="resolution-summary"
                  rows={4}
                  className={textarea}
                  value={resolutionSummary}
                  onChange={(e) => setResolutionSummary(e.target.value)}
                  placeholder={t("incidentDetail.resolutionSummaryPlaceholder")}
                />
              </div>
            ) : null}
            <Button
              type="button"
              disabled={
                updateStatus.isPending ||
                !status ||
                status === String(inc.status) ||
                (needsResolutionNote && resolutionSummary.trim().length < 10)
              }
              onClick={async () => {
                await updateStatus.mutateAsync({
                  status,
                  resolutionSummary: needsResolutionNote ? resolutionSummary.trim() : undefined,
                });
                setStatus("");
                setResolutionSummary("");
              }}
            >
              {updateStatus.isPending ? t("incidentDetail.saving") : t("incidentDetail.saveStatus")}
            </Button>
          </div>
          {updateStatus.isError ? <p className={`mt-2 ${textError}`}>{t("incidentDetail.statusError")}</p> : null}
        </section>
      ) : null}

      <section className={cardPadding}>
        <h2 className={sectionTitle}>{t("incidentDetail.activity")}</h2>
        <div className="mt-4">
          <TimelineView items={timelineItems} />
        </div>
      </section>

      <section className={cardPadding}>
        <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
          <MessageSquare className={sectionIconPrimary} aria-hidden />
          {t("incidentDetail.addComment")}
        </h2>
        <form className="mt-3 space-y-3" onSubmit={onComment}>
          <textarea
            rows={3}
            className={textarea}
            placeholder={t("incidentDetail.commentPlaceholder")}
            aria-label={t("incidentDetail.commentLabel")}
            {...register("text", { required: true })}
          />
          <Button type="submit" disabled={formState.isSubmitting || postComment.isPending}>
            {postComment.isPending ? t("incidentDetail.posting") : t("incidentDetail.post")}
          </Button>
        </form>
      </section>
    </div>
  );
}

export function IncidentDetailPage({
  listPath,
  adminIncidentTools,
}: {
  listPath: string;
  adminIncidentTools?: boolean;
}) {
  const { t } = useTranslation();
  const { id } = useParams();
  const incidentId = id ? Number.parseInt(id, 10) : NaN;

  if (!Number.isFinite(incidentId)) {
    return <p className={textError}>{t("incidentDetail.invalidId")}</p>;
  }

  return <IncidentDetailInner incidentId={incidentId} listPath={listPath} adminIncidentTools={adminIncidentTools} />;
}
