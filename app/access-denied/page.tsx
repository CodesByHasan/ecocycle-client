import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { ErrorScreen } from "@/components/ErrorScreen";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function AccessDeniedPage() {
  return (
    <ErrorScreen
      code="403"
      icon={ShieldAlert}
      title="Access denied"
      message="Your account does not have permission to open this page."
      actions={
        <>
          <Link href="/post-login" className={cn(buttonVariants(), "bg-emerald-600 text-white hover:bg-emerald-700")}>
            Go to my dashboard
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Back to home
          </Link>
        </>
      }
    />
  );
}
