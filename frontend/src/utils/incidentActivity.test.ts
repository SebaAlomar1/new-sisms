import { describe, expect, it } from "vitest";
import { buildActivityHighlights } from "./incidentActivity";

describe("buildActivityHighlights", () => {
  const t = ((key: string) => key) as unknown as import("i18next").TFunction;

  it("keeps key milestones and drops comments", () => {
    const detail = {
      incident: {
        createdAt: "2026-07-01T10:00:00.000Z",
        aiAnalysis: { predictedCategory: { name: "Water" }, confidenceScore: 0.9 },
      },
      timeline: [
        {
          type: "AUDIT" as const,
          at: "2026-07-01T10:00:00.000Z",
          payload: {
            action: "INCIDENT_CREATED",
            oldValue: null,
            newValue: "title",
            actor: { fullName: "User" },
          },
        },
        {
          type: "COMMENT" as const,
          at: "2026-07-01T11:00:00.000Z",
          payload: { commentText: "hello", user: { fullName: "User" } },
        },
        {
          type: "AUDIT" as const,
          at: "2026-07-01T12:00:00.000Z",
          payload: {
            action: "APPROVED_AND_FORWARDED",
            oldValue: null,
            newValue: "12",
            actor: { fullName: "Admin" },
          },
        },
        {
          type: "AUDIT" as const,
          at: "2026-07-02T09:00:00.000Z",
          payload: {
            action: "STATUS_CHANGE",
            oldValue: "PENDING_ROUTING",
            newValue: "IN_PROGRESS",
            actor: { fullName: "Tech" },
          },
        },
        {
          type: "AUDIT" as const,
          at: "2026-07-03T18:00:00.000Z",
          payload: {
            action: "STATUS_CHANGE",
            oldValue: "IN_PROGRESS",
            newValue: "CLOSED",
            actor: { fullName: "Tech" },
          },
        },
      ],
    };

    const items = buildActivityHighlights(detail as never, t, 5);
    expect(items.map((i) => i.label)).toEqual([
      "incidentDetail.activityCreated",
      "incidentDetail.activityAiClassified",
      "incidentDetail.activityForwarded",
      "incidentDetail.activityStarted",
      "incidentDetail.activityClosed",
    ]);
  });

  it("returns at most the last N highlights", () => {
    const detail = {
      incident: { createdAt: "2026-07-01T10:00:00.000Z", aiAnalysis: null },
      timeline: [
        {
          type: "AUDIT" as const,
          at: "2026-07-01T10:00:00.000Z",
          payload: { action: "INCIDENT_CREATED", actor: { fullName: "A" } },
        },
        {
          type: "AUDIT" as const,
          at: "2026-07-01T12:00:00.000Z",
          payload: {
            action: "APPROVED_AND_FORWARDED",
            actor: { fullName: "A" },
          },
        },
        {
          type: "AUDIT" as const,
          at: "2026-07-02T09:00:00.000Z",
          payload: {
            action: "STATUS_CHANGE",
            newValue: "IN_PROGRESS",
            actor: { fullName: "A" },
          },
        },
        {
          type: "AUDIT" as const,
          at: "2026-07-03T18:00:00.000Z",
          payload: {
            action: "STATUS_CHANGE",
            newValue: "CLOSED",
            actor: { fullName: "A" },
          },
        },
      ],
    };

    const items = buildActivityHighlights(detail as never, t, 3);
    expect(items).toHaveLength(3);
    expect(items[0]?.label).toBe("incidentDetail.activityForwarded");
    expect(items[2]?.label).toBe("incidentDetail.activityClosed");
  });
});
