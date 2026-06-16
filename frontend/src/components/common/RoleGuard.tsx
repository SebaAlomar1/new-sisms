import type { ReactNode } from "react";
import type { Role } from "../../types/auth";
import { useAppSelector } from "../../hooks/useAppSelector";

export function RoleGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: Role[];
  children: ReactNode;
}) {
  const role = useAppSelector((s) => s.auth.user?.role);
  if (!role || !allowedRoles.includes(role)) {
    return null;
  }
  return children;
}
