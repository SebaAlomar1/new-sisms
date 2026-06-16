import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { PublicLayout } from "../components/layout/PublicLayout";
import { UserLayout } from "../layouts/UserLayout";
import { StaffLayout } from "../layouts/StaffLayout";
import { TechnicianLayout } from "../layouts/TechnicianLayout";
import { AdminLayout } from "../layouts/AdminLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { CitizenLegacyRedirect } from "./CitizenLegacyRedirect";
import { HomePage } from "../pages/HomePage";
import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";
import { RegisterCitizenPage } from "../pages/RegisterCitizenPage";
import { RegisterStaffPage } from "../pages/RegisterStaffPage";
import { ForgotPasswordPage } from "../pages/ForgotPasswordPage";
import { ResetPasswordPage } from "../pages/ResetPasswordPage";
import { VerifyEmailPage } from "../pages/VerifyEmailPage";
import { EmployeeHomePage } from "../pages/employee/EmployeeHomePage";
import { ReportIncidentPage } from "../pages/employee/ReportIncidentPage";
import { TechnicianHomePage } from "../pages/technician/TechnicianHomePage";
import { TechnicianKbDraftPage } from "../pages/technician/TechnicianKbDraftPage";
import { AdminHomePage } from "../pages/admin/AdminHomePage";
import { AdminUsersPage } from "../pages/admin/AdminUsersPage";
import { AdminTechnicianCreatePage } from "../pages/admin/AdminTechnicianCreatePage";
import { AdminKbApprovalPage } from "../pages/admin/AdminKbApprovalPage";
import { AdminSlaSettingsPage } from "../pages/admin/AdminSlaSettingsPage";
import { AdminAuditLogsPage } from "../pages/admin/AdminAuditLogsPage";
import { IncidentsListPage } from "../pages/incidents/IncidentsListPage";
import { IncidentDetailPage } from "../pages/incidents/IncidentDetailPage";
import { KnowledgeSearchPage } from "../pages/knowledge/KnowledgeSearchPage";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="register/citizen" element={<RegisterCitizenPage />} />
          <Route path="register/staff" element={<RegisterStaffPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />
          <Route path="verify-email" element={<VerifyEmailPage />} />
          <Route path="kb" element={<KnowledgeSearchPage showVisitorChrome />} />
        </Route>

        {/* Citizen / reporter — user@sisms.local → /user */}
        <Route element={<ProtectedRoute roles={["EMPLOYEE"]} />}>
          <Route path="/user" element={<UserLayout />}>
            <Route index element={<EmployeeHomePage />} />
            <Route path="report" element={<ReportIncidentPage />} />
            <Route path="incidents" element={<IncidentsListPage basePath="/user" titleKey="incidents.titleMy" />} />
            <Route path="incidents/:id" element={<IncidentDetailPage listPath="/user/incidents" />} />
            <Route path="knowledge" element={<KnowledgeSearchPage />} />
          </Route>
          <Route path="/employee" element={<CitizenLegacyRedirect />} />
          <Route path="/employee/*" element={<CitizenLegacyRedirect />} />
        </Route>

        {/* Approver staff — employee@sisms.local → /employee */}
        <Route element={<ProtectedRoute roles={["ADMIN"]} adminZone="staff" />}>
          <Route path="/employee" element={<StaffLayout />}>
            <Route index element={<AdminHomePage />} />
            <Route path="incidents" element={<IncidentsListPage basePath="/employee" titleKey="incidents.titleAll" />} />
            <Route
              path="incidents/:id"
              element={<IncidentDetailPage listPath="/employee/incidents" adminIncidentTools />}
            />
          </Route>
        </Route>

        {/* Technician / agency — tech@ & agency-* → /tech */}
        <Route element={<ProtectedRoute roles={["TECHNICIAN"]} />}>
          <Route path="/tech" element={<TechnicianLayout />}>
            <Route index element={<TechnicianHomePage />} />
            <Route path="incidents" element={<IncidentsListPage basePath="/tech" titleKey="incidents.titleTech" />} />
            <Route path="incidents/:id" element={<IncidentDetailPage listPath="/tech/incidents" />} />
            <Route path="kb/draft" element={<TechnicianKbDraftPage />} />
          </Route>
        </Route>

        {/* System admin — admin@sisms.local → /admin */}
        <Route element={<ProtectedRoute roles={["ADMIN"]} adminZone="system" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminHomePage />} />
            <Route path="incidents" element={<IncidentsListPage basePath="/admin" titleKey="incidents.titleAll" />} />
            <Route path="incidents/:id" element={<IncidentDetailPage listPath="/admin/incidents" adminIncidentTools />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="technicians" element={<Navigate to="/admin/users" replace />} />
            <Route path="technicians/new" element={<AdminTechnicianCreatePage />} />
            <Route path="audit" element={<AdminAuditLogsPage />} />
            <Route path="sla" element={<AdminSlaSettingsPage />} />
            <Route path="kb/approval" element={<AdminKbApprovalPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
