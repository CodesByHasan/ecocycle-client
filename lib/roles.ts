export type AppRole = "ADMIN" | "OPERATOR" | "CUSTOMER";
export type AppUserStatus = "ACTIVE" | "INACTIVE";

export const ROLE_LABELS: Record<AppRole, string> = {
  ADMIN: "Admin",
  OPERATOR: "Operator",
  CUSTOMER: "Customer",
};

export const DASHBOARD_PATHS: Record<AppRole, string> = {
  CUSTOMER: "/dashboard",
  OPERATOR: "/operator/dashboard",
  ADMIN: "/admin/dashboard",
};

// Profile pages are built in later days.
export const PROFILE_PATHS: Record<AppRole, string> = {
  CUSTOMER: "/dashboard/profile",
  OPERATOR: "/operator/profile",
  ADMIN: "/admin/profile",
};

export const isAppRole = (value: unknown): value is AppRole =>
  value === "ADMIN" || value === "OPERATOR" || value === "CUSTOMER";

export const isAppUserStatus = (value: unknown): value is AppUserStatus =>
  value === "ACTIVE" || value === "INACTIVE";

export const dashboardPathForRole = (role: AppRole): string => DASHBOARD_PATHS[role];
export const profilePathForRole = (role: AppRole): string => PROFILE_PATHS[role];
