import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BriefcaseBusiness, LockKeyhole, MessageCircleWarning, Search, UserRound } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { usePageHeader } from "@/layout/page-header";

import { getNotificationsList } from "../service/notificationsApi";
import type { NotificationRow } from "../service/notificationsApi";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function IconBubble({ kind }: { kind: NonNullable<NotificationRow["icon"]> }) {
  const icon =
    kind === "briefcase" ? (
      <BriefcaseBusiness className="h-4 w-4 text-primary-color" />
    ) : kind === "lock" ? (
      <LockKeyhole className="h-4 w-4 text-primary-color" />
    ) : kind === "alert" ? (
      <MessageCircleWarning className="h-4 w-4 text-primary-color" />
    ) : (
      <UserRound className="h-4 w-4 text-primary-color" />
    );

  return <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#7152F30D]">{icon}</div>;
}

export default function NotificationsPage() {
  const { setHeader } = usePageHeader();
  const [q, setQ] = useState("");

  useEffect(() => {
    setHeader({ title: "Notifications", subtitle: "All Notifications" });
    return () => setHeader(null);
  }, [setHeader]);

  const { data: rows = [], isLoading, isError } = useQuery({
    queryKey: ["notifications", q],
    queryFn: () => getNotificationsList(q.trim() || undefined),
  });

  return (
    <div className="space-y-6">
      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardContent className="p-5">
          <div className="relative w-full md:max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input className="pl-10 h-11 rounded-xl" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-10 text-center text-sm text-gray-500">Loading...</div>
          ) : isError ? (
            <div className="py-10 text-center text-sm text-red-500">Failed to load notifications.</div>
          ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {rows.map((n) => (
              <div key={n.id} className="flex items-start justify-between gap-6 px-6 py-5">
                <div className="flex items-start gap-4 min-w-0">
                  {n.avatarUrl ? (
                    <Avatar className="h-10 w-10">
                      <AvatarImage className="rounded-full object-cover" src={n.avatarUrl} alt={n.title} />
                      <AvatarFallback>{initials(n.title)}</AvatarFallback>
                    </Avatar>
                  ) : n.icon ? (
                    <IconBubble kind={n.icon} />
                  ) : (
                    <IconBubble kind="user" />
                  )}

                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                      {n.title}
                    </div>
                    <div className="mt-1 text-xs text-gray-500 dark:text-gray-400 truncate">
                      {n.message}
                    </div>
                  </div>
                </div>
                <div className="shrink-0 text-xs text-gray-400 dark:text-gray-500">{n.time}</div>
              </div>
            ))}
          </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

