import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, CirclePlus, Pencil, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePageHeader } from "@/layout/page-header";
import { useProfile } from "@/modules/auth/hooks/useAuth";
import { canManageCandidates } from "@/config/roles";

import {
  getCandidatesList,
  createCandidate,
  updateCandidate,
  deleteCandidate,
  type CandidateRow,
} from "../service/candidatesApi";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function statusClass(s: CandidateRow["status"]) {
  if (s === "Selected") return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30";
  if (s === "In Process") return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/30";
  return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30";
}

const statusLabel: Record<CandidateRow["status"], string> = {
  Selected: "Tanlangan",
  "In Process": "Jarayonda",
  Rejected: "Rad etilgan",
};

const STATUS_OPTIONS: { value: CandidateRow["status"]; label: string }[] = [
  { value: "In Process", label: "Jarayonda" },
  { value: "Selected", label: "Tanlangan" },
  { value: "Rejected", label: "Rad etilgan" },
];

export default function CandidatesPage() {
  const { setHeader } = usePageHeader();
  const { data: profile } = useProfile();
  const canManage = canManageCandidates(profile?.role);
  const queryClient = useQueryClient();

  useEffect(() => {
    setHeader({ title: "Nomzodlar", subtitle: "Barcha nomzodlar" });
    return () => setHeader(null);
  }, [setHeader]);

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmRow, setDeleteConfirmRow] = useState<CandidateRow | null>(null);

  const [name, setName] = useState("");
  const [appliedFor, setAppliedFor] = useState("");
  const [appliedDate, setAppliedDate] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [status, setStatus] = useState<CandidateRow["status"]>("In Process");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["candidates", currentPage, limit, search],
    queryFn: () => getCandidatesList({ page: currentPage, limit, search: search.trim() || undefined }),
  });

  const rows = data?.items ?? [];
  const total = data?.pagination?.totalItems ?? 0;
  const totalPages = Math.max(1, data?.pagination?.totalPages ?? 1);
  const page = Math.min(currentPage, totalPages);
  const startIndex = total ? (page - 1) * limit + 1 : 0;
  const endIndex = Math.min(page * limit, total);

  const createMutation = useMutation({
    mutationFn: createCandidate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      setOpen(false);
      setEditingId(null);
      resetForm();
      toast.success("Nomzod qo‘shildi.");
    },
    onError: (e: unknown) => {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || "Xato yuz berdi.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof updateCandidate>[1] }) =>
      updateCandidate(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      setOpen(false);
      setEditingId(null);
      resetForm();
      toast.success("Nomzod yangilandi.");
    },
    onError: (e: unknown) => {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || "Xato yuz berdi.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCandidate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      setDeleteConfirmRow(null);
      toast.success("Nomzod o‘chirildi.");
    },
    onError: (e: unknown) => {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || "Xato yuz berdi.");
    },
  });

  function resetForm() {
    setName("");
    setAppliedFor("");
    setAppliedDate("");
    setEmail("");
    setMobile("");
    setStatus("In Process");
  }

  const openModal = () => {
    setEditingId(null);
    resetForm();
    setOpen(true);
  };

  const openEdit = (row: CandidateRow) => {
    setEditingId(row.id);
    setName(row.name);
    setAppliedFor(row.appliedFor);
    setAppliedDate(row.appliedDate);
    setEmail(row.email);
    setMobile(row.mobile ?? "");
    setStatus(row.status);
    setOpen(true);
  };

  const submit = () => {
    if (!name.trim() || !appliedFor.trim() || !appliedDate.trim() || !email.trim()) {
      toast.error("Ism, lavozim, sana va email to‘ldirilishi shart.");
      return;
    }
    const payload = { name: name.trim(), appliedFor: appliedFor.trim(), appliedDate: appliedDate.trim(), email: email.trim(), mobile: mobile.trim() || undefined, status };
    if (editingId) {
      updateMutation.mutate({ id: editingId, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(1);
  }, [currentPage, totalPages]);

  const pageNumbers = useMemo(() => {
    const maxButtons = 5;
    const pages: number[] = [];
    if (totalPages <= maxButtons) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    const half = Math.floor(maxButtons / 2);
    let start = Math.max(1, page - half);
    let end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [page, totalPages]);

  const pageSelectedCount = rows.reduce((acc, r) => acc + (selectedIds[r.id] ? 1 : 0), 0);
  const pageAllChecked = rows.length > 0 && pageSelectedCount === rows.length;
  const pageIndeterminate = pageSelectedCount > 0 && pageSelectedCount < rows.length;

  const toggleAllOnPage = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = { ...prev };
      rows.forEach((r) => {
        next[r.id] = checked;
      });
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardContent className="p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full max-w-xl">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                className="pl-10 h-11 rounded-xl"
                placeholder="Qidirish"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            {canManage && (
              <Button
                className="h-11 rounded-xl w-fit bg-primary-color hover:bg-primary-color/90 text-white flex items-center gap-2"
                onClick={openModal}
              >
                <CirclePlus className="w-4 h-4" />
                Nomzod qo‘shish
              </Button>
            )}
          </div>
        </CardContent>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[44px]">
                    <Checkbox
                      checked={pageAllChecked ? true : pageIndeterminate ? "indeterminate" : false}
                      onCheckedChange={(v) => toggleAllOnPage(Boolean(v))}
                      aria-label="Select all"
                    />
                  </TableHead>
                  <TableHead>Nomzod</TableHead>
                  <TableHead>Lavozim</TableHead>
                  <TableHead>Sana</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Telefon</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                  {canManage && <TableHead className="w-[100px] text-right">Amallar</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={canManage ? 8 : 7} className="py-10 text-center text-sm text-muted-foreground">Yuklanmoqda...</TableCell>
                  </TableRow>
                ) : isError ? (
                  <TableRow>
                    <TableCell colSpan={canManage ? 8 : 7} className="py-10 text-center text-sm text-red-500">Nomzodlar yuklanmadi.</TableCell>
                  </TableRow>
                ) : (
                rows.map((r: CandidateRow) => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <Checkbox
                        checked={!!selectedIds[r.id]}
                        onCheckedChange={(v) =>
                          setSelectedIds((prev) => ({ ...prev, [r.id]: Boolean(v) }))
                        }
                        aria-label={`Select ${r.name}`}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="w-9 h-9">
                          <AvatarImage className="rounded-full object-cover" src={r.avatarUrl} alt={r.name} />
                          <AvatarFallback>{initials(r.name)}</AvatarFallback>
                        </Avatar>
                        <div className="font-medium text-gray-900 dark:text-gray-100">{r.name}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">{r.appliedFor}</TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">{r.appliedDate}</TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">{r.email}</TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">{r.mobile}</TableCell>
                    <TableCell className="text-right">
                      <Badge className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass(r.status)}`}>
                        {statusLabel[r.status]}
                      </Badge>
                    </TableCell>
                    {canManage && (
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg"
                            onClick={() => openEdit(r)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                            onClick={() => setDeleteConfirmRow(r)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
                )}
                {!isLoading && !isError && rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={canManage ? 8 : 7} className="py-10 text-center text-sm text-muted-foreground">
                      Nomzodlar topilmadi.
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col gap-3 border-t px-5 py-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Ko‘rsatish</span>
              <select
                className="h-9 rounded-xl border bg-background px-2 text-sm text-foreground"
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                {[5, 10, 20].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-3 md:justify-end">
              <div className="text-sm text-muted-foreground">
                {startIndex}–{endIndex} / {total} ta
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  className="h-9 w-9 rounded-xl p-0"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                {pageNumbers.map((p) => (
                  <Button
                    key={p}
                    variant={p === page ? "default" : "outline"}
                    className={`h-9 w-9 rounded-xl p-0 ${
                      p === page ? "bg-primary-color text-white hover:bg-primary-color/90" : ""
                    }`}
                    onClick={() => setCurrentPage(p)}
                  >
                    {p}
                  </Button>
                ))}

                <Button
                  variant="outline"
                  className="h-9 w-9 rounded-xl p-0"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? "Nomzodni tahrirlash" : "Nomzod qo‘shish"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Ism</label>
              <Input
                className="h-11 rounded-xl"
                placeholder="Ism familiya"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Lavozim</label>
              <Input
                className="h-11 rounded-xl"
                placeholder="Murojaat qilgan lavozim"
                value={appliedFor}
                onChange={(e) => setAppliedFor(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Sana</label>
              <Input
                className="h-11 rounded-xl"
                placeholder="masalan: 14.07.2023"
                value={appliedDate}
                onChange={(e) => setAppliedDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input
                className="h-11 rounded-xl"
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Telefon (ixtiyoriy)</label>
              <Input
                className="h-11 rounded-xl"
                placeholder="+998 90 123 45 67"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select value={status} onValueChange={(v) => setStatus(v as CandidateRow["status"])}>
                <SelectTrigger className="h-11 w-full rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button variant="outline" className="rounded-xl" onClick={() => setOpen(false)}>
                Bekor qilish
              </Button>
              <Button
                className="rounded-xl bg-primary-color hover:bg-primary-color/90 text-white"
                onClick={submit}
                disabled={
                  createMutation.isPending ||
                  updateMutation.isPending ||
                  !name.trim() ||
                  !appliedFor.trim() ||
                  !appliedDate.trim() ||
                  !email.trim()
                }
              >
                {editingId
                  ? updateMutation.isPending ? "Saqlanmoqda..." : "Saqlash"
                  : createMutation.isPending ? "Qo‘shilmoqda..." : "Qo‘shish"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteConfirmRow} onOpenChange={(open) => !open && setDeleteConfirmRow(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nomzodni o‘chirish</DialogTitle>
            <DialogDescription>
              Ushbu nomzodni o‘chirmoqchimisiz?{" "}
              {deleteConfirmRow && (
                <span className="font-medium text-foreground">
                  «{deleteConfirmRow.name}» — {deleteConfirmRow.appliedFor}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="rounded-xl" onClick={() => setDeleteConfirmRow(null)}>
              Bekor qilish
            </Button>
            <Button
              variant="destructive"
              className="rounded-xl"
              onClick={() => deleteConfirmRow && deleteMutation.mutate(deleteConfirmRow.id)}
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

