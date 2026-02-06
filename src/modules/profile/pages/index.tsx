import { useEffect, useMemo } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { usePageHeader } from "@/layout/page-header";
import { useAuth, useProfile } from "@/modules/auth/hooks/useAuth";
import { API_URL } from "@/http";

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex items-center justify-between gap-6 py-5">
      <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">{label}</div>
      <div className="text-sm text-gray-600 dark:text-gray-300">{value || "—"}</div>
    </div>
  );
}

export default function ProfilePage() {
  const { setHeader } = usePageHeader();
  const { user } = useAuth();
  const { data: profile } = useProfile();

  useEffect(() => {
    setHeader({ title: "Profile", subtitle: "My Profile" });
    return () => setHeader(null);
  }, [setHeader]);

  const p = (profile as any) || (user as any);

  const fullName = useMemo(() => {
    const first = p?.firstName;
    const last = p?.lastName;
    return [first, last].filter(Boolean).join(" ").trim() || p?.email?.split("@")?.[0] || "User";
  }, [p?.firstName, p?.lastName, p?.email]);

  const avatarSrc = useMemo(() => {
    const url: string | undefined | null = p?.avatarUrl;
    if (!url) return "https://randomuser.me/api/portraits/men/32.jpg";
    if (url.startsWith("http")) return url;
    return `${API_URL}${url}`;
  }, [p?.avatarUrl]);

  const role = (p?.role as string | undefined) || "employee";

  return (
    <div className="space-y-6">
      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <img src={avatarSrc} alt={fullName} className="h-16 w-16 rounded-2xl object-cover border border-gray-200 dark:border-gray-700" />
            <div className="min-w-0">
              <div className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate">{fullName}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400 capitalize">{role}</div>
              {p?.email ? <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{p.email}</div> : null}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardContent className="p-0">
          <div className="px-6 divide-y divide-gray-100 dark:divide-gray-800">
            <Row label="First Name" value={p?.firstName} />
            <Row label="Last Name" value={p?.lastName} />
            <Row label="Email" value={p?.email} />
            <Row label="Department" value={p?.department} />
            <Row label="Designation" value={p?.designation} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

