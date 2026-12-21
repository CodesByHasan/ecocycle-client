import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function ActiveBadge({ active, labels = ["Active", "Inactive"] }: { active: boolean; labels?: [string, string] }) {
  return (
    <Badge variant="outline" className={cn("font-medium", active ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-100 text-slate-600")}>
      <span className={cn("size-1.5 rounded-full", active ? "bg-emerald-500" : "bg-slate-400")} aria-hidden="true" />
      {active ? labels[0] : labels[1]}
    </Badge>
  );
}
