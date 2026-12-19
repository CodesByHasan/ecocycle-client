import Link from "next/link";
import { SearchX } from "lucide-react";
import { ErrorScreen } from "@/components/ErrorScreen";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <ErrorScreen
      code="404"
      icon={SearchX}
      title="Page not found"
      message="The page you are looking for does not exist or has been moved."
      actions={
        <>
          <Link href="/" className={cn(buttonVariants(), "bg-emerald-600 text-white hover:bg-emerald-700")}>
            Back to home
          </Link>
          <Link href="/post-login" className={buttonVariants({ variant: "outline" })}>
            My dashboard
          </Link>
        </>
      }
    />
  );
}
