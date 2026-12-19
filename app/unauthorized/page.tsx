import Link from "next/link";
import { Lock } from "lucide-react";
import { ErrorScreen } from "@/components/ErrorScreen";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function UnauthorizedPage() {
  return (
    <ErrorScreen
      code="401"
      icon={Lock}
      title="Sign in required"
      message="You need to sign in to view this page."
      actions={
        <>
          <Link href="/login" className={cn(buttonVariants(), "bg-emerald-600 text-white hover:bg-emerald-700")}>
            Sign in
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Back to home
          </Link>
        </>
      }
    />
  );
}
