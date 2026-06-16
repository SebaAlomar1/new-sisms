import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAppSelector } from "../hooks/useAppSelector";
import { useMyCityRequestStatus } from "../api/hooks/useMyCityRequestStatus";
import type { AdminZone } from "../utils/authPaths";
import {
  adminZoneForUser,
  homePathForUser,
  isKnownRole,
  userCanAccessPath,
} from "../utils/authPaths";
import { mutedText } from "../theme/classes";

function SessionLoading() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3" role="status" aria-live="polite">
      <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
      <p className={mutedText}>{t("auth.sessionLoading")}</p>
    </div>
  );
}

export function ProtectedRoute({
  roles,
  adminZone,
}: {
  roles?: ("EMPLOYEE" | "TECHNICIAN" | "ADMIN")[];
  adminZone?: AdminZone;
}) {
  const status = useAppSelector((s) => s.auth.status);
  const user = useAppSelector((s) => s.auth.user);
  const userRole = user?.role;
  const location = useLocation();
  const cityAccess = useMyCityRequestStatus({
    enabled: status === "authenticated" && Boolean(user) && userRole !== "ADMIN",
  });

  if (status === "unknown") {
    return <SessionLoading />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles && !userRole) {
    return <SessionLoading />;
  }

  if (userRole && !isKnownRole(userRole)) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (userRole !== "ADMIN") {
    if (cityAccess.isLoading) {
      return <SessionLoading />;
    }
    if (cityAccess.data?.status === "pending") {
      return <Navigate to="/login" replace />;
    }
  }

  if (roles && userRole && !roles.includes(userRole)) {
    return <Navigate to={homePathForUser(user)} replace />;
  }

  if (adminZone && userRole === "ADMIN") {
    const zone = adminZoneForUser(user);
    if (zone && zone !== adminZone) {
      return <Navigate to={homePathForUser(user)} replace />;
    }
  }

  if (!userCanAccessPath(user, location.pathname)) {
    return <Navigate to={homePathForUser(user)} replace />;
  }

  return <Outlet />;
}
