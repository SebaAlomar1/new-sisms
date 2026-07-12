export type StatusCountRow = { status: string; count: number };
export type DayCountRow = { day: string; count: number };
export type TechnicianPerfRow = {
  technicianId: string;
  fullName: string;
  assigned: number;
  resolved: number;
};

export type DepartmentCountRow = {
  departmentId: number | null;
  code: string;
  nameAr: string;
  nameEn: string;
  sortOrder: number;
  count: number;
};

export type MonthOverviewRow = {
  key: string;
  monthIndex: number;
  reported: number;
  resolved: number;
};

export type DepartmentPriorityPerfRow = {
  departmentId: number;
  code: string;
  nameAr: string;
  nameEn: string;
  sortOrder: number;
  byPriority: {
    HIGH: { avgDays: number | null; count: number };
    MEDIUM: { avgDays: number | null; count: number };
    LOW: { avgDays: number | null; count: number };
  };
};

export type AdminDashboardPayload = {
  cityId: number;
  totalIncidents: number;
  slaBreaches: number;
  averageResolutionDays: number | null;
  technicianPerformance: TechnicianPerfRow[];
  byStatus: StatusCountRow[];
  trend14: DayCountRow[];
  byDepartment: DepartmentCountRow[];
  expectedResolution?: {
    officialSlaDays: {
      highPriorityDays: number;
      mediumPriorityDays: number;
      lowPriorityDays: number;
    };
    slidingWindowByPriority: {
      priority: "HIGH" | "MEDIUM" | "LOW";
      slaDays: number;
      expectedDays: number | null;
      sampleCount: number;
      windowSize: number;
      similarity: "department" | "category" | "priority";
      performance: "better" | "worse" | "on_track" | null;
    }[];
    slidingWindowTrend: {
      at: string;
      expectedDays: number;
      sampleCount: number;
      priority: "HIGH" | "MEDIUM" | "LOW";
    }[];
  };
};

export type RoleDashboardSummary = {
  scope: "employee" | "technician";
  totalIncidents: number;
  slaBreaches: number;
  averageResolutionDays: number | null;
  byStatus: StatusCountRow[];
  trend14: DayCountRow[];
};
