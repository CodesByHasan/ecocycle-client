import { ObjectId } from "mongodb";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { ensureMongoConnected, getMongoDb } from "./mongodb";
import { AppRole, AppUserStatus, isAppRole, isAppUserStatus } from "./roles";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string | null;
  role: AppRole;
  status: AppUserStatus;
}

/** Role and status come from the live user document, never from a cached token. */
const findLiveUser = async (userId: string): Promise<Record<string, unknown> | null> => {
  await ensureMongoConnected();
  const ids: unknown[] = [userId];
  if (ObjectId.isValid(userId)) ids.push(new ObjectId(userId));

  return getMongoDb()
    .collection("users")
    .findOne({ _id: { $in: ids } as never });
};

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;

  const user = await findLiveUser(String(session.user.id));
  if (!user || !isAppRole(user.role)) return null;

  return {
    id: String(user._id),
    name: typeof user.name === "string" ? user.name : "",
    email: typeof user.email === "string" ? user.email : "",
    image: typeof user.image === "string" ? user.image : null,
    phone: typeof user.phone === "string" ? user.phone : null,
    role: user.role,
    status: isAppUserStatus(user.status) ? user.status : "ACTIVE",
  };
});

/** Server-side route guard used by every dashboard layout. */
export const requireRole = async (role: AppRole): Promise<SessionUser> => {
  const user = await getSessionUser();

  if (!user) redirect("/login?reason=session-expired");
  if (user.status !== "ACTIVE") redirect("/login?reason=account-inactive");
  if (user.role !== role) redirect("/access-denied");

  return user;
};
