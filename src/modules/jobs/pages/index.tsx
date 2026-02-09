import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Briefcase,
  CirclePlus,
  MapPin,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePageHeader } from "@/layout/page-header";
import { useProfile } from "@/modules/auth/hooks/useAuth";
import { canManageJobs } from "@/config/roles";

import {
  getJobsList,
  createJob,
  updateJob,
  deleteJob,
} from "../service/jobsApi";
import type { JobCard, JobStatus } from "../service/jobsApi";
import {
  jobStatusMeta,
  mockJobDepartments,
  mockJobLocations,
} from "../data/mockJobs";

function JobTag({ label, subtle }: { label: string; subtle?: boolean }) {
  return (
    <span
      className={
        subtle
          ? "rounded-md bg-[#7152F30D] px-2 py-1 text-[10px] font-medium text-primary-color"
          : "rounded-md bg-primary-color px-2 py-1 text-[10px] font-medium text-white"
      }
    >
      {label}
    </span>
  );
}

function JobCardView({
  job,
  onEdit,
  onDelete,
  canManage,
}: {
  job: JobCard;
  onEdit?: () => void;
  onDelete?: () => void;
  canManage?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50 p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#7152F30D] text-primary-color">
            <Briefcase className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">
              {job.title}
            </div>
            <div className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              {job.department}
            </div>
          </div>
        </div>
        {canManage && (onEdit || onDelete) && (
          <div className="flex items-center gap-1 shrink-0">
            {onEdit && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-lg"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit();
                }}
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-lg text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {(job.tags || []).map((t) => (
          <JobTag
            key={t.label}
            label={t.label}
            subtle={t.variant === "secondary"}
          />
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{job.location}</span>
        </div>
        <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 shrink-0">
          {job.amountPerMonth}
        </div>
      </div>
    </div>
  );
}

export default function JobsPage() {
  const { setHeader } = usePageHeader();
  const { data: profile } = useProfile();
  const canManage = canManageJobs(profile?.role);

  useEffect(() => {
    setHeader({ title: "Ishlar", subtitle: "Barcha vakansiyalar" });
    return () => setHeader(null);
  }, [setHeader]);

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmJob, setDeleteConfirmJob] = useState<JobCard | null>(
    null,
  );

  const [department, setDepartment] = useState<string>("");
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState<string>("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"office" | "wfh">("office");
  const [status, setStatus] = useState<JobStatus>("active");
  const queryClient = useQueryClient();

  const {
    data: jobsData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["jobs", search],
    queryFn: () => getJobsList(search.trim() || undefined),
  });

  const filtered = useMemo(() => {
    const active = jobsData?.active ?? [];
    const inactive = jobsData?.inactive ?? [];
    const completed = jobsData?.completed ?? [];
    const t = search.trim().toLowerCase();
    const filterList = (list: JobCard[]) => {
      if (!t) return list;
      return list.filter((j) => {
        const hay =
          `${j.title} ${j.department} ${j.location} ${(j.tags || []).map((x) => x.label).join(" ")}`.toLowerCase();
        return hay.includes(t);
      });
    };
    return {
      active: filterList(active),
      inactive: filterList(inactive),
      completed: filterList(completed),
    } satisfies Record<JobStatus, JobCard[]>;
  }, [jobsData, search]);

  const createMutation = useMutation({
    mutationFn: (body: {
      title: string;
      department: string;
      location: string;
      amountPerMonth: string;
      type?: "office" | "wfh";
    }) => createJob(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      setOpen(false);
      setEditingId(null);
      resetForm();
      toast.success("Vakansiya qo‘shildi.");
    },
    onError: (e: unknown) => {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || "Xato yuz berdi.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof updateJob>[1];
    }) => updateJob(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      setOpen(false);
      setEditingId(null);
      resetForm();
      toast.success("Vakansiya yangilandi.");
    },
    onError: (e: unknown) => {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || "Xato yuz berdi.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      setDeleteConfirmJob(null);
      toast.success("Vakansiya o‘chirildi.");
    },
    onError: (e: unknown) => {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || "Xato yuz berdi.");
    },
  });

  function resetForm() {
    setDepartment("");
    setJobTitle("");
    setLocation("");
    setAmount("");
    setType("office");
    setStatus("active");
  }

  const openModal = () => {
    setEditingId(null);
    resetForm();
    setOpen(true);
  };

  const openEdit = (job: JobCard) => {
    setEditingId(job.id);
    setDepartment(job.department);
    setJobTitle(job.title);
    setLocation(job.location);
    setAmount(
      job.amountPerMonth.replace(/^\$|\/Month$/gi, "").trim() ||
        job.amountPerMonth,
    );
    setType(
      job.tags?.some((t) => /remote|wfh|home/i.test(t.label))
        ? "wfh"
        : "office",
    );
    setStatus((job.status as JobStatus) || "active");
    setOpen(true);
  };

  const submit = () => {
    if (!department || !jobTitle || !location || !amount) {
      toast.error("Barcha maydonlarni to‘ldiring.");
      return;
    }
    const payload = {
      title: jobTitle,
      department,
      location,
      amountPerMonth: amount,
      status,
    };
    if (editingId) {
      updateMutation.mutate({ id: editingId, payload });
    } else {
      createMutation.mutate({ ...payload, type });
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardContent className="p-5">
          <div className="flex flex-col gap-4 mb-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full max-w-xl">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                className="pl-10 h-11 rounded-xl"
                placeholder="Qidirish"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {canManage && (
              <Button
                className="h-11 rounded-xl w-fit bg-primary-color hover:bg-primary-color/90 text-white flex items-center gap-2"
                onClick={openModal}
              >
                <CirclePlus className="w-4 h-4" />
                Vakansiya qo‘shish
              </Button>
            )}
          </div>

          {isLoading ? (
            <div className="text-sm text-muted-foreground">Yuklanmoqda...</div>
          ) : isError ? (
            <div className="text-sm text-red-500">Vakansiyalar yuklanmadi.</div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-3">
              {(["active", "inactive", "completed"] as JobStatus[]).map((s) => {
                const meta = jobStatusMeta[s];
                const jobs = filtered[s];
                return (
                  <div key={s} className="space-y-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-900 dark:text-gray-100">
                      <span
                        className={`h-2 w-2 rounded-full ${meta.dotClass}`}
                      />
                      {meta.title}
                    </div>

                    <div className="space-y-4">
                      {jobs.length === 0 ? (
                        <p className="text-xs text-muted-foreground">
                          Vakansiyalar yo‘q
                        </p>
                      ) : (
                        jobs.map((j) => (
                          <JobCardView
                            key={j.id}
                            job={j}
                            canManage={canManage}
                            onEdit={() => openEdit(j)}
                            onDelete={() => setDeleteConfirmJob(j)}
                          />
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Vakansiyani tahrirlash" : "Vakansiya qo‘shish"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger className="h-11 w-full rounded-xl">
                  <SelectValue placeholder="Bo‘limni tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {mockJobDepartments.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Input
                className="h-11 rounded-xl"
                placeholder="Lavozim nomi"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Select value={location} onValueChange={setLocation}>
                <SelectTrigger className="h-11 w-full rounded-xl">
                  <SelectValue placeholder="Manzilni tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {mockJobLocations.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Input
                className="h-11 rounded-xl"
                placeholder="Oylik maosh (masalan: 3500)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            {editingId && (
              <div className="space-y-2">
                <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Status
                </div>
                <Select
                  value={status}
                  onValueChange={(v) => setStatus(v as JobStatus)}
                >
                  <SelectTrigger className="h-11 w-full rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Faol</SelectItem>
                    <SelectItem value="inactive">Nofaol</SelectItem>
                    <SelectItem value="completed">Yakunlangan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {!editingId && (
              <div className="space-y-2">
                <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Ish turi
                </div>
                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <input
                      type="radio"
                      name="job-type"
                      checked={type === "office"}
                      onChange={() => setType("office")}
                      className="h-4 w-4 accent-primary-color"
                    />
                    Ofis
                  </label>
                  <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <input
                      type="radio"
                      name="job-type"
                      checked={type === "wfh"}
                      onChange={() => setType("wfh")}
                      className="h-4 w-4 accent-primary-color"
                    />
                    Uydan
                  </label>
                </div>
              </div>
            )}

            <DialogFooter className="gap-2 pt-2">
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => setOpen(false)}
              >
                Bekor qilish
              </Button>
              <Button
                className="rounded-xl bg-primary-color hover:bg-primary-color/90 text-white"
                onClick={submit}
                disabled={
                  createMutation.isPending ||
                  updateMutation.isPending ||
                  !department ||
                  !jobTitle ||
                  !location ||
                  !amount
                }
              >
                {editingId
                  ? updateMutation.isPending
                    ? "Saqlanmoqda..."
                    : "Saqlash"
                  : createMutation.isPending
                    ? "Qo‘shilmoqda..."
                    : "Qo‘shish"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!deleteConfirmJob}
        onOpenChange={(open) => !open && setDeleteConfirmJob(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Vakansiyani o‘chirish</DialogTitle>
            <DialogDescription>
              Ushbu vakansiyani o‘chirmoqchimisiz?{" "}
              {deleteConfirmJob && (
                <span className="font-medium text-foreground">
                  «{deleteConfirmJob.title}» — {deleteConfirmJob.department}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => setDeleteConfirmJob(null)}
            >
              Bekor qilish
            </Button>
            <Button
              variant="destructive"
              className="rounded-xl"
              onClick={() =>
                deleteConfirmJob && deleteMutation.mutate(deleteConfirmJob.id)
              }
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "O‘chirilmoqda..." : "O‘chirish"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
