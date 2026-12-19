import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in" };

const MESSAGES: Record<string, string> = {
  "session-expired": "Please sign in to continue.",
  "session-required": "Please sign in to continue.",
  "account-inactive": "This account is deactivated. Contact an administrator.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const user = await getSessionUser();
  if (user && user.status === "ACTIVE") redirect("/post-login");

  const { reason } = await searchParams;

  return (
    <AuthShell>
      <LoginForm initialMessage={reason ? (MESSAGES[reason] ?? null) : null} />
    </AuthShell>
  );
}
