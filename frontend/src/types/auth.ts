export type Role = "EMPLOYEE" | "TECHNICIAN" | "ADMIN";

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
}
