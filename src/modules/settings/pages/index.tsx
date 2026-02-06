import { useEffect, useMemo, useState } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePageHeader } from "@/layout/page-header";
import { useTheme } from "@/components/theme-provider";

function SwitchLike({
  checked,
  onCheckedChange,
  ariaLabel,
}: {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onCheckedChange(!checked)}
      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
        checked ? "bg-emerald-500" : "bg-gray-200 dark:bg-gray-700"
      }`}
    >
      <span
        className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-5" : "translate-x-1"
        }`}
      />
    </button>
  );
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

  useEffect(() => {
    setHeader({ title: "Settings", subtitle: "All System Settings" });
    return () => setHeader(null);
  }, [setHeader]);

  const appearanceValue = useMemo(() => {
    // our UI shows "Light/Dark/System" as labels, underlying theme can be "light" | "dark" | "system"
    if (theme === "light" || theme === "dark" || theme === "system") return theme;
    return "system";
  }, [theme]);

  const [language, setLanguage] = useState<"English" | "Uzbek" | "Russian">("English");
  const [twoFactor, setTwoFactor] = useState(true);
  const [mobilePush, setMobilePush] = useState(true);
  const [desktopNotif, setDesktopNotif] = useState(true);
  const [emailNotif, setEmailNotif] = useState(true);

  return (
    <div className="space-y-6">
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
                title="Language"
                desc="Select your language"
                right={
                  <Select value={language} onValueChange={(v) => setLanguage(v as any)}>
                    <SelectTrigger className="h-10 w-[120px] rounded-xl">
                      <SelectValue placeholder="Language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Uzbek">Uzbek</SelectItem>
                      <SelectItem value="Russian">Russian</SelectItem>
                    </SelectContent>
                  </Select>
                }
              />
            </div>

            <div className="px-6">
              <Row
                title="Two-factor Authentication"
                desc="Keep your account secure by enabling 2FA via mail"
                right={<SwitchLike checked={twoFactor} onCheckedChange={setTwoFactor} ariaLabel="Two-factor Authentication" />}
              />
            </div>

            <div className="px-6">
              <Row
                title="Mobile Push Notifications"
                desc="Receive push notification"
                right={<SwitchLike checked={mobilePush} onCheckedChange={setMobilePush} ariaLabel="Mobile Push Notifications" />}
              />
            </div>

            <div className="px-6">
              <Row
                title="Desktop Notification"
                desc="Receive push notification in desktop"
                right={<SwitchLike checked={desktopNotif} onCheckedChange={setDesktopNotif} ariaLabel="Desktop Notification" />}
              />
            </div>

            <div className="px-6">
              <Row
                title="Email Notifications"
                desc="Receive email notification"
                right={<SwitchLike checked={emailNotif} onCheckedChange={setEmailNotif} ariaLabel="Email Notifications" />}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

