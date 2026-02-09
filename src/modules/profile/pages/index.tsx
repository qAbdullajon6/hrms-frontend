import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePageHeader } from "@/layout/page-header";
import { useAuth, useProfile } from "@/modules/auth/hooks/useAuth";
import { API_URL } from "@/http";
import { User, Mail, Briefcase, Building2, Phone, MapPin, Calendar, KeyRound, Loader, Clock, LogIn, LogOut, Coffee } from "lucide-react";
import {
  getMyToday,
  checkIn as apiCheckIn,
  checkOut as apiCheckOut,
  breakStart as apiBreakStart,
  breakEnd as apiBreakEnd,
  getPendingCheckout,
  setCheckOut as apiSetCheckOut,
} from "@/modules/attendance/service/attendanceApi";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function Row({ label, value, icon: Icon }: { label: string; value?: string | null; icon?: React.ComponentType<{ className?: string }> }) {
  const v = value?.toString().trim() || "—";
  return (
    <div className="flex items-start gap-3 py-4 border-b border-gray-100 dark:border-gray-700 last:border-0">
      {Icon && (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#7152F30D] text-primary-color">
          <Icon className="h-4 w-4" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{label}</div>
        <div className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-0.5 break-words">{v}</div>
      </div>
    </div>
  );
}

function CompactClock() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const d = time;
  const timeStr = [d.getHours(), d.getMinutes(), d.getSeconds()]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  const dateStr = [d.getDate(), d.getMonth() + 1, d.getFullYear()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
  return (
    <div className="text-right shrink-0 rounded-xl bg-gray-100 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 px-3 py-2">
      <div className="font-mono text-lg tabular-nums font-medium text-gray-900 dark:text-gray-100 tracking-wide">
        {timeStr}
      </div>
      <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{dateStr}</div>
    </div>
  );
}

export default function ProfilePage() {
  const { setHeader } = usePageHeader();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { data: profile, isLoading, isError } = useProfile();
  const [earlyLeaveOpen, setEarlyLeaveOpen] = useState(false);
  const [earlyLeaveMessage, setEarlyLeaveMessage] = useState("");
  const [confirmCheckOutTime, setConfirmCheckOutTime] = useState("");
  const toHHmm = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

  const { data: myToday, isLoading: todayLoading } = useQuery({
    queryKey: ["attendance", "me", "today"],
    queryFn: getMyToday,
  });
  const { data: pendingData } = useQuery({
    queryKey: ["attendance", "me", "pending-checkout"],
    queryFn: getPendingCheckout,
  });
  const pendingCheckout = pendingData?.items ?? [];
  const workHours = myToday?.workHours ?? { startTime: "09:00", endTime: "18:00" };
  const attendance = myToday?.attendance ?? null;

  const workingDays = (profile?.employee?.EmployeeProfessional?.workingDays ?? profile?.employee?.workingDays) as string[] | undefined;
  const todayWeekday = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const isTodayWorkingDay =
    Array.isArray(workingDays) && workingDays.length > 0 ? workingDays.includes(todayWeekday) : true;

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);
  const workStartStr = workHours.startTime || "09:00";
  const [startH, startM] = workStartStr.split(":").map(Number);
  const oneHourBeforeStart = new Date(now);
  oneHourBeforeStart.setHours((startH - 1 + 24) % 24, startM, 0, 0);
  const canShowCheckInButton = now >= oneHourBeforeStart;
  const oneHourBeforeLabel = `${String((startH - 1 + 24) % 24).padStart(2, "0")}:${String(startM).padStart(2, "0")}`;

  const invalidateToday = () => {
    queryClient.invalidateQueries({ queryKey: ["attendance", "me", "today"] });
    queryClient.invalidateQueries({ queryKey: ["attendance", "me", "pending-checkout"] });
  };

  const checkInMutation = useMutation({
    mutationFn: apiCheckIn,
    onSuccess: () => {
      invalidateToday();
      toast.success("Keldingiz tasdiqlandi.");
    },
    onError: (e: any) => {
      toast.error(e?.response?.data?.message || "Xato yuz berdi.");
    },
  });
  const checkOutMutation = useMutation({
    mutationFn: (params?: { confirmEarly?: boolean; checkOutTime?: string }) => apiCheckOut(params),
    onSuccess: (data: any) => {
      if (data.earlyLeaveWarning || data.confirmEndTime) {
        setConfirmCheckOutTime(toHHmm(new Date()));
        setEarlyLeaveOpen(true);
        setEarlyLeaveMessage(data.message ?? "Ishdan ketishni tasdiqlaysizmi?");
        return;
      }
      invalidateToday();
      setEarlyLeaveOpen(false);
      toast.success("Ishdan ketdingiz tasdiqlandi.");
    },
    onError: (e: any) => {
      toast.error(e?.response?.data?.message || "Xato yuz berdi.");
    },
  });
  const breakStartMutation = useMutation({
    mutationFn: apiBreakStart,
    onSuccess: () => {
      invalidateToday();
      toast.success("Dam olish boshlandi.");
    },
    onError: (e: any) => {
      toast.error(e?.response?.data?.message || "Xato yuz berdi.");
    },
  });
  const breakEndMutation = useMutation({
    mutationFn: apiBreakEnd,
    onSuccess: () => {
      invalidateToday();
      toast.success("Ishni davom ettiring.");
    },
    onError: (e: any) => {
      toast.error(e?.response?.data?.message || "Xato yuz berdi.");
    },
  });

  const handleCheckOutClick = () => checkOutMutation.mutate(undefined);
  const handleConfirmEarlyLeave = () =>
    checkOutMutation.mutate({ confirmEarly: true, checkOutTime: confirmCheckOutTime || undefined });

  const [pendingTime, setPendingTime] = useState<Record<string, string>>({});
  const setCheckOutMutation = useMutation({
    mutationFn: ({ date, time }: { date: string; time: string }) => apiSetCheckOut({ date, time }),
    onSuccess: () => {
      invalidateToday();
      setPendingTime(() => ({}));
      toast.success("Ishdan ketish vaqti saqlandi.");
    },
    onError: (e: any) => {
      toast.error(e?.response?.data?.message || "Xato yuz berdi.");
    },
  });
  const handleSetCheckOut = (date: string) => {
    const time = pendingTime[date] || "18:00";
    setCheckOutMutation.mutate({ date, time });
  };

  useEffect(() => {
    setHeader({ title: "Profile", subtitle: "My Profile" });
    return () => setHeader(null);
  }, [setHeader]);

  const p = (profile as any) || (user as any) || {};
  const emp = p?.employee;
  const prof = emp?.EmployeeProfessional;
  const account = p?.account;

  const fullName = useMemo(() => {
    const first = p?.firstName ?? emp?.firstName;
    const last = p?.lastName ?? emp?.lastName;
    return [first, last].filter(Boolean).join(" ").trim() || p?.email?.split("@")?.[0] || "User";
  }, [p?.firstName, p?.lastName, p?.email, emp?.firstName, emp?.lastName]);

  const avatarSrc = useMemo(() => {
    const url = p?.avatarUrl ?? emp?.avatarUrl;
    if (!url) return null;
    if (url.startsWith("http")) return url;
    return `${API_URL}${url}`;
  }, [p?.avatarUrl, emp?.avatarUrl]);

  const departmentName = p?.department?.name ?? prof?.Department?.name ?? null;
  const designation = p?.designation ?? prof?.designation ?? null;
  const displayEmail = p?.email ?? account?.loginEmail ?? emp?.personalEmail ?? null;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[320px]">
        <Loader className="h-8 w-8 animate-spin text-primary-color" />
      </div>
    );
  }

  if (isError) {
    return (
      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardContent className="p-8 text-center">
          <p className="text-gray-600 dark:text-gray-400">Profil yuklanmadi.</p>
          <Button variant="outline" className="mt-4 w-fit" onClick={() => window.location.reload()}>
            Qayta urinish
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Hero card - responsive */}
      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {avatarSrc ? (
              <div className="shrink-0">
                <img
                  src={avatarSrc}
                  alt={fullName}
                  className="h-24 w-24 sm:h-28 sm:w-28 rounded-2xl object-cover border-2 border-gray-200 dark:border-gray-700 shadow-sm"
                />
              </div>
            ) : null}
            <div className="text-center sm:text-left min-w-0 flex-1">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 truncate">{fullName}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 capitalize mt-1">{(p?.role as string) || "employee"}</p>
              {displayEmail && (
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 break-all">{displayEmail}</p>
              )}
              <div className="flex flex-wrap gap-3 justify-center sm:justify-start mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-fit rounded-xl"
                  onClick={() => navigate("/settings")}
                >
                  Sozlamalar
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Ishdan ketish vaqtini kiriting (esdan chiqgan kunlar uchun) */}
      {pendingCheckout.length > 0 && (
        <Card className="border border-amber-200 dark:border-amber-800 rounded-2xl shadow-sm bg-amber-50/50 dark:bg-amber-900/10">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Ishdan ketgan vaqtingizni kiriting</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
              Quyidagi kunlar uchun ishdan ketish vaqti kiritilmagan. Nechida ishni tugatganingizni kiriting.
            </p>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            {pendingCheckout.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-end gap-3 p-3 rounded-xl bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700"
              >
                <div className="space-y-1">
                  <Label className="text-xs text-gray-500 dark:text-gray-400">Sana</Label>
                  <div className="text-sm font-medium text-gray-900 dark:text-gray-100 min-w-[120px]">
                    {item.date} {item.checkInTime ? `(kirish: ${item.checkInTime})` : ""}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-gray-500 dark:text-gray-400">Ishdan ketish vaqti</Label>
                  <Input
                    type="time"
                    value={pendingTime[item.date] ?? "18:00"}
                    onChange={(e) => setPendingTime((prev) => ({ ...prev, [item.date]: e.target.value }))}
                    className="h-10 w-[120px] rounded-xl"
                  />
                </div>
                <Button
                  size="sm"
                  className="rounded-xl bg-primary-color hover:bg-primary-color/90 text-white h-10"
                  onClick={() => handleSetCheckOut(item.date)}
                  disabled={setCheckOutMutation.isPending && setCheckOutMutation.variables?.date === item.date}
                >
                  {setCheckOutMutation.isPending && setCheckOutMutation.variables?.date === item.date ? "Saqlanmoqda..." : "Saqlash"}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Davomat: kelish / dam olish / ketish */}
      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary-color" />
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Davomat</h3>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Ish vaqti: <strong>{workHours.startTime}</strong> – <strong>{workHours.endTime}</strong>
              </p>
            </div>
            <CompactClock />
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {!isTodayWorkingDay ? (
            <div className="py-4 px-3 rounded-xl bg-gray-100 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Bugun dam olish kuningiz.</p>
            </div>
          ) : todayLoading ? (
            <div className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">Yuklanmoqda...</div>
          ) : attendance?.status === "absent" ? (
            <div className="py-4 px-3 rounded-xl bg-gray-100 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Ishga kelmadingiz.</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Bugun ish vaqti oraligʻida davomat qilinmadi — kelmagan hisoblanasiz.</p>
            </div>
          ) : !attendance ? (
            <div className="space-y-4">
              {canShowCheckInButton ? (
                <>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Hali kelmadingiz. Kelganingizni tasdiqlang.</p>
                  <Button
                    className="rounded-xl bg-primary-color hover:bg-primary-color/90 text-white gap-2"
                    onClick={() => checkInMutation.mutate()}
                    disabled={checkInMutation.isPending}
                  >
                    <LogIn className="h-4 w-4" />
                    {checkInMutation.isPending ? "Tasdiqlanmoqda..." : "Kelishni tasdiqlash"}
                  </Button>
                </>
              ) : (
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Kelishni tasdiqlash tugmasi ish vaqtidan 1 soat oldin (ya&apos;ni <strong>{oneHourBeforeLabel}</strong> dan) ko&apos;rinadi.
                </p>
              )}
            </div>
          ) : attendance.checkOut ? (
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Ishdan ketdingiz. Ketish vaqti: <strong>{attendance.checkOutTime ?? "—"}</strong>
            </p>
          ) : attendance.isOnBreak ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Dam olishda. Boshlash: <strong>{attendance.breakStartTime ?? "—"}</strong>
              </p>
              <Button
                variant="outline"
                className="rounded-xl gap-2"
                onClick={() => breakEndMutation.mutate()}
                disabled={breakEndMutation.isPending}
              >
                <Coffee className="h-4 w-4" />
                {breakEndMutation.isPending ? "..." : "Ishni davom ettirish"}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Keldingiz. Kirish: <strong>{attendance.checkInTime ?? "—"}</strong>
                {attendance.status === "late" && (
                  <span className="ml-2 text-amber-600 dark:text-amber-400">(kechikkan)</span>
                )}
                {attendance.status === "present" && (
                  <span className="ml-2 text-green-600 dark:text-green-400">(vaqtida)</span>
                )}
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="outline"
                  className="rounded-xl gap-2"
                  onClick={() => breakStartMutation.mutate()}
                  disabled={breakStartMutation.isPending}
                >
                  <Coffee className="h-4 w-4" />
                  {breakStartMutation.isPending ? "..." : "Dam olish"}
                </Button>
                <Button
                  className="rounded-xl bg-primary-color hover:bg-primary-color/90 text-white gap-2"
                  onClick={handleCheckOutClick}
                  disabled={checkOutMutation.isPending}
                >
                  <LogOut className="h-4 w-4" />
                  {checkOutMutation.isPending ? "..." : "Ishdan ketish"}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Grid: Personal + Work + Account - responsive */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary-color" />
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Shaxsiy ma'lumotlar</h3>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <Row label="Ism" value={p?.firstName ?? emp?.firstName} icon={User} />
            <Row label="Familiya" value={p?.lastName ?? emp?.lastName} icon={User} />
            <Row label="Email" value={displayEmail} icon={Mail} />
            <Row label="Telefon" value={emp?.mobileNumber} icon={Phone} />
            <Row label="Tug'ilgan sana" value={emp?.dateOfBirth} icon={Calendar} />
            <Row label="Manzil" value={emp?.address ? [emp.address, emp.city].filter(Boolean).join(", ") : null} icon={MapPin} />
          </CardContent>
        </Card>

        <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary-color" />
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Ish ma'lumotlari</h3>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <Row label="Lavozim" value={designation} icon={Briefcase} />
            <Row label="Bo'lim" value={departmentName} icon={Building2} />
            <Row label="Ish elektroni" value={prof?.workEmail} icon={Mail} />
            <Row label="Employee ID" value={prof?.employeeIdCode} icon={Briefcase} />
            <Row label="Ish turi" value={prof?.employeeType} icon={Briefcase} />
            <Row label="Ishga kirgan sana" value={prof?.joiningDate} icon={Calendar} />
          </CardContent>
        </Card>
      </div>

      {/* Account card - full width */}
      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-primary-color" />
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Hisob</h3>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <Row label="Login email" value={account?.loginEmail ?? displayEmail} icon={Mail} />
          <Row label="Status" value={account?.status ? String(account.status) : null} icon={KeyRound} />
          <div className="pt-4">
            <Button
              variant="outline"
              size="sm"
              className="w-fit rounded-xl"
              onClick={() => navigate("/settings")}
            >
              Parolni o'zgartirish
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={earlyLeaveOpen} onOpenChange={(open) => { setEarlyLeaveOpen(open); if (!open) { setEarlyLeaveMessage(""); setConfirmCheckOutTime(""); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Ishdan ketish</DialogTitle>
            <DialogDescription>
              {earlyLeaveMessage || "Ishdan ketishni tasdiqlaysizmi?"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="check-out-time">Ishni tugatgan vaqtingiz</Label>
            <Input
              id="check-out-time"
              type="time"
              value={confirmCheckOutTime}
              onChange={(e) => setConfirmCheckOutTime(e.target.value)}
              className="rounded-xl"
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setEarlyLeaveOpen(false)} className="rounded-xl">
              Bekor qilish
            </Button>
            <Button
              className="rounded-xl bg-primary-color hover:bg-primary-color/90 text-white"
              onClick={handleConfirmEarlyLeave}
              disabled={checkOutMutation.isPending}
            >
              {checkOutMutation.isPending ? "..." : "Tasdiqlash"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
