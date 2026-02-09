import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, ChevronRight } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePageHeader } from "@/layout/page-header";
import { useTheme } from "@/components/theme-provider";
import { useProfile, useUpdateMe } from "@/modules/auth/hooks/useAuth";
import { canManageSettings } from "@/config/roles";
import { getWorkHours, updateWorkHours, type WorkHours } from "../service/settingsApi";

const SETTINGS_STORAGE_KEY = "hrms_user_settings";

type StoredSettings = {
  twoFactor: boolean;
  emailNotif: boolean;
};

function loadStoredSettings(): StoredSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredSettings>;
      return {
        twoFactor: parsed.twoFactor ?? false,
        emailNotif: parsed.emailNotif ?? true,
      };
    }
  } catch {
    // ignore
  }
  return {
    twoFactor: false,
    emailNotif: true,
  };
}

function saveStoredSettings(s: StoredSettings) {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
}

function Row({
  title,
  desc,
  right,
}: {
  title: string;
  desc: string;
  right: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-6 py-5">
      <div className="min-w-0">
        <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</div>
        <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">{desc}</div>
      </div>
      <div className="shrink-0">{right}</div>
    </div>
  );
}

export default function SettingsPage() {
  const { setHeader } = usePageHeader();
  const { theme, setTheme } = useTheme();
  const { data: profile } = useProfile();
  const queryClient = useQueryClient();
  const isAdmin = canManageSettings((profile as any)?.role);

  const { data: workHoursData } = useQuery({
    queryKey: ["settings", "work-hours"],
    queryFn: getWorkHours,
  });
  const workHours = workHoursData ?? { startTime: "09:00", endTime: "18:00" };

  const [workStart, setWorkStart] = useState(workHours.startTime);
  const [workEnd, setWorkEnd] = useState(workHours.endTime);
  useEffect(() => {
    setWorkStart(workHours.startTime);
    setWorkEnd(workHours.endTime);
  }, [workHours.startTime, workHours.endTime]);

  const updateWorkHoursMutation = useMutation({
    mutationFn: (data: WorkHours) => updateWorkHours(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", "work-hours"] });
      toast.success("Ish vaqti yangilandi.");
    },
    onError: (e: unknown) => {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || "Ish vaqtini saqlashda xato.");
    },
  });

  const handleSaveWorkHours = () => {
    updateWorkHoursMutation.mutate({ startTime: workStart, endTime: workEnd });
  };

  useEffect(() => {
    setHeader({ title: "Settings", subtitle: "All System Settings" });
    return () => setHeader(null);
  }, [setHeader]);

  const appearanceValue = useMemo(() => {
    // our UI shows "Light/Dark/System" as labels, underlying theme can be "light" | "dark" | "system"
    if (theme === "light" || theme === "dark" || theme === "system") return theme;
    return "system";
  }, [theme]);

  const [stored, setStored] = useState<StoredSettings>(loadStoredSettings);
  const [workHoursOpen, setWorkHoursOpen] = useState(false);
  const updateMeMutation = useUpdateMe();

  useEffect(() => {
    if (profile) {
      setStored((prev) => ({
        ...prev,
        ...(typeof profile.twoFactorEnabled === "boolean" && { twoFactor: profile.twoFactorEnabled }),
        ...(typeof profile.emailNotificationsEnabled === "boolean" && { emailNotif: profile.emailNotificationsEnabled }),
      }));
    }
  }, [profile?.twoFactorEnabled, profile?.emailNotificationsEnabled]);

  const updateStored = (patch: Partial<StoredSettings>, showToast = true) => {
    setStored((prev) => {
      const next = { ...prev, ...patch };
      saveStoredSettings(next);
      return next;
    });
    if (showToast) toast.success("Sozlama saqlandi.");
  };

  const handle2FAToggle = (next: boolean) => {
    updateMeMutation.mutate(
      { twoFactorEnabled: next },
      {
        onSuccess: () => {
          updateStored({ twoFactor: next });
        },
        onError: (e: unknown) => {
          toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || "2FA sozlanmadi.");
        },
      }
    );
  };

  const handleEmailNotifToggle = (next: boolean) => {
    updateMeMutation.mutate(
      { emailNotificationsEnabled: next },
      {
        onSuccess: () => {
          updateStored({ emailNotif: next });
        },
        onError: (e: unknown) => {
          toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || "Sozlama saqlanmadi.");
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardContent className="p-0">
          <button
            type="button"
            onClick={() => setWorkHoursOpen((o) => !o)}
            className="flex w-full items-center justify-between gap-3 px-6 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-t-2xl transition-colors"
          >
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Ish vaqti</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                Joriy: {workHours.startTime} – {workHours.endTime}
              </p>
            </div>
            {workHoursOpen ? (
              <ChevronDown className="h-5 w-5 shrink-0 text-gray-500" />
            ) : (
              <ChevronRight className="h-5 w-5 shrink-0 text-gray-500" />
            )}
          </button>
          {workHoursOpen && (
            <div className="border-t border-gray-100 dark:border-gray-800 px-6 py-4">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Har kuni ish boshlanishi va tugash vaqti. {isAdmin ? "Quyidagi maydonlarni o‘zgartirishingiz mumkin." : "Faqat admin o‘zgartira oladi."}
          </p>
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <Label className="text-xs">Boshlanish</Label>
              <Input
                type="time"
                value={workStart}
                onChange={(e) => setWorkStart(e.target.value)}
                disabled={!isAdmin}
                className="h-10 w-[140px] rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Tugash</Label>
              <Input
                type="time"
                value={workEnd}
                onChange={(e) => setWorkEnd(e.target.value)}
                disabled={!isAdmin}
                className="h-10 w-[140px] rounded-xl"
              />
            </div>
            {isAdmin && (
              <Button
                className="h-10 rounded-xl bg-primary-color hover:bg-primary-color/90 text-white"
                onClick={handleSaveWorkHours}
                disabled={updateWorkHoursMutation.isPending}
              >
                {updateWorkHoursMutation.isPending ? "Saqlanmoqda..." : "Saqlash"}
              </Button>
            )}
          </div>
          {!isAdmin && (
                <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
                  Joriy ish vaqti: <strong>{workHours.startTime}</strong> – <strong>{workHours.endTime}</strong>
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardContent className="p-0">
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            <div className="px-6">
              <Row
                title="Appearance"
                desc="Customize how your theme looks on your device"
                right={
                  <Select value={appearanceValue} onValueChange={(v) => setTheme(v as any)}>
                    <SelectTrigger className="h-10 w-[120px] rounded-xl">
                      <SelectValue placeholder="Theme" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                      <SelectItem value="system">System</SelectItem>
                    </SelectContent>
                  </Select>
                }
              />
            </div>

            <div className="px-6">
              <Row
                title="Two-factor Authentication"
                desc="Keep your account secure by enabling 2FA via mail"
                right={
                <button
                  type="button"
                  role="switch"
                  aria-checked={stored.twoFactor}
                  aria-label="Two-factor Authentication"
                  disabled={updateMeMutation.isPending}
                  onClick={() => handle2FAToggle(!stored.twoFactor)}
                  className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                    stored.twoFactor ? "bg-emerald-500" : "bg-gray-200 dark:bg-gray-700"
                  } ${updateMeMutation.isPending ? "opacity-60 cursor-not-allowed" : ""}`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                      stored.twoFactor ? "translate-x-5" : "translate-x-1"
                    }`}
                  />
                </button>
              }
              />
            </div>

            <div className="px-6">
              <Row
                title="Email Notifications"
                desc="Tizimdagi yangilanishlar (ta'til tasdiq, vakansiya, bildirishnomalar) email orqali yuboriladi"
                right={
                  <button
                    type="button"
                    role="switch"
                    aria-checked={stored.emailNotif}
                    aria-label="Email Notifications"
                    disabled={updateMeMutation.isPending}
                    onClick={() => handleEmailNotifToggle(!stored.emailNotif)}
                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                      stored.emailNotif ? "bg-emerald-500" : "bg-gray-200 dark:bg-gray-700"
                    } ${updateMeMutation.isPending ? "opacity-60 cursor-not-allowed" : ""}`}
                  >
                    <span
                      className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                        stored.emailNotif ? "translate-x-5" : "translate-x-1"
                      }`}
                    />
                  </button>
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

