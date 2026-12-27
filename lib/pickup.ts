import { dashboardPathForRole } from "./roles";
import type { SessionUser } from "./session";

/** Where "Request Waste Pickup" goes: the customer form, the login page, or the user's own dashboard. */
export const pickupHref = (user: SessionUser | null): string => {
  if (!user) return "/login";
  return user.role === "CUSTOMER" ? "/dashboard/request-pickup" : dashboardPathForRole(user.role);
};
