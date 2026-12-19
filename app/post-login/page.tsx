import { redirect } from "next/navigation";
import { dashboardPathForRole } from "@/lib/roles";
import { getSessionUser } from "@/lib/session";

// Single landing point after email or Google login: sends each role to its dashboard.
export default async function PostLoginPage() {
  const user = await getSessionUser();

  if (!user) redirect("/login?reason=session-required");
  if (user.status !== "ACTIVE") redirect("/login?reason=account-inactive");

  redirect(dashboardPathForRole(user.role));
}
