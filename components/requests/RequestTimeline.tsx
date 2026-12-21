import type { RequestDetail } from "@/lib/api-types";
import { formatDateTime } from "@/lib/format";
import { REQUEST_STATUS_LABELS } from "@/lib/request-ui";
import { cn } from "@/lib/utils";

/** Newest first. The API returns events oldest first. */
export function RequestTimeline({ history }: { history: RequestDetail["statusHistory"] }) {
  const items = [...history].reverse();

  return (
    <ol>
      {items.map((event, index) => (
        <li key={`${event.status}-${event.at}-${index}`} className="relative flex gap-3 pb-5 last:pb-0">
          {index < items.length - 1 ? <span className="absolute top-4 left-[7px] h-full w-px bg-slate-200" aria-hidden="true" /> : null}
          <span
            className={cn(
              "relative mt-1 size-4 shrink-0 rounded-full border-2",
              index === 0 ? "border-emerald-600 bg-emerald-600 ring-4 ring-emerald-100" : "border-slate-300 bg-white"
            )}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">{REQUEST_STATUS_LABELS[event.status]}</p>
            <p className="text-xs text-slate-500">{formatDateTime(event.at)}</p>
            {event.note ? <p className="mt-0.5 text-xs break-words text-slate-600">{event.note}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
