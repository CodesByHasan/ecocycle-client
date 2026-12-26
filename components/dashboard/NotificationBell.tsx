"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiErrorMessage, apiRequest } from "@/lib/api";
import type { NotificationItem } from "@/lib/api-types";
import { formatDateTime } from "@/lib/format";
import type { AppRole } from "@/lib/roles";
import { cn } from "@/lib/utils";

const POLL_MS = 60_000;

interface NotificationList {
  items: NotificationItem[];
  unreadCount: number;
}

const hrefFor = (role: AppRole, item: NotificationItem): string | null => {
  if (!item.requestId) return null;
  if (role === "CUSTOMER") return `/dashboard/requests/${item.requestId}`;
  if (role === "ADMIN") return `/admin/requests/${item.requestId}`;
  if (item.type === "PAYMENT_COMPLETED" || item.type === "RECYCLING_COMPLETED") {
    return `/operator/recycling/${item.requestId}`;
  }
  return `/operator/requests/${item.requestId}`;
};

export function NotificationBell({ role }: { role: AppRole }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const refresh = useCallback(async (surfaceError = false) => {
    if (surfaceError) {
      setLoading(true);
      setError(null);
    }
    try {
      const result = await apiRequest<NotificationList>("/notifications");
      setItems(result.items);
      setUnreadCount(result.unreadCount);
      setError(null);
    } catch (loadError) {
      // Background polling stays quiet; an open panel shows the failure instead.
      if (surfaceError) setError(apiErrorMessage(loadError));
    } finally {
      if (surfaceError) setLoading(false);
    }
  }, []);

  // Poll the DB-backed notifications every minute; no websocket is required.
  useEffect(() => {
    let cancelled = false;
    const poll = () => {
      apiRequest<NotificationList>("/notifications")
        .then((result) => {
          if (cancelled) return;
          setItems(result.items);
          setUnreadCount(result.unreadCount);
        })
        .catch(() => undefined);
    };
    poll();
    const timer = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const toggleOpen = () => {
    const next = !open;
    setOpen(next);
    if (next) void refresh(true);
  };

  const openItem = async (item: NotificationItem) => {
    if (!item.isRead) {
      setItems((previous) => previous.map((row) => (row._id === item._id ? { ...row, isRead: true } : row)));
      setUnreadCount((count) => Math.max(0, count - 1));
      try {
        await apiRequest(`/notifications/${item._id}/read`, { method: "PATCH", body: "{}" });
      } catch {
        void refresh();
      }
    }

    const href = hrefFor(role, item);
    if (href) {
      setOpen(false);
      router.push(href);
    }
  };

  const markAllRead = async () => {
    setMarkingAll(true);
    try {
      await apiRequest("/notifications/read-all", { method: "PATCH", body: "{}" });
      setItems((previous) => previous.map((row) => ({ ...row, isRead: true })));
      setUnreadCount(0);
    } catch (markError) {
      toast.error(apiErrorMessage(markError));
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={toggleOpen}
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
        aria-haspopup="true"
        aria-expanded={open}
        className="relative flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Bell className="size-4.5" aria-hidden="true" />
        {unreadCount > 0 ? (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg sm:w-96">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
            {unreadCount > 0 ? (
              <button
                type="button"
                disabled={markingAll}
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline disabled:opacity-60"
              >
                {markingAll ? <Loader2 className="size-3 animate-spin" aria-hidden="true" /> : <CheckCheck className="size-3.5" aria-hidden="true" />}
                Mark all as read
              </button>
            ) : null}
          </div>

          <div className="max-h-[26rem] overflow-y-auto">
            {loading && items.length === 0 ? (
              <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-slate-500">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Loading notifications...
              </div>
            ) : null}

            {error && items.length === 0 ? (
              <p role="alert" className="px-4 py-8 text-center text-sm text-rose-600">{error}</p>
            ) : null}

            {!loading && !error && items.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-slate-500">You are all caught up. No notifications yet.</p>
            ) : null}

            {items.length > 0 ? (
              <ul className="divide-y divide-slate-100">
                {items.map((item) => {
                  const clickable = Boolean(hrefFor(role, item));
                  return (
                    <li key={item._id}>
                      <button
                        type="button"
                        onClick={() => void openItem(item)}
                        className={cn(
                          "flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-50",
                          !clickable && "cursor-default"
                        )}
                      >
                        <span
                          className={cn(
                            "mt-1.5 size-2 shrink-0 rounded-full",
                            item.isRead ? "bg-transparent" : "bg-emerald-500"
                          )}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                          <span className={cn("block text-sm", item.isRead ? "font-medium text-slate-700" : "font-semibold text-slate-900")}>
                            {item.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">{item.message}</span>
                          <span className="mt-1 block text-[11px] text-slate-400">{formatDateTime(item.createdAt)}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
