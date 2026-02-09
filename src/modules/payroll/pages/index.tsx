import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpFromLine,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { usePageHeader } from "@/layout/page-header";
import { useProfile } from "@/modules/auth/hooks/useAuth";
import { canManagePayroll } from "@/config/roles";
import { API_URL } from "@/http";
import { toast } from "sonner";

import {
  getPayrollList,
  createPayroll,
  updatePayroll,
  deletePayroll,
  type PayrollRow,
  type PayrollCreatePayload,
} from "../service/payrollApi";
import { employeeList } from "@/modules/employees/service/employeeApi";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export default function PayrollPage() {
  const { setHeader } = usePageHeader();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: profile } = useProfile();
  const canManage = canManagePayroll(profile?.role);

  useEffect(() => {
    setHeader({ title: "Payroll", subtitle: "Barcha xodimlar maoshi" });
    return () => setHeader(null);
  }, [setHeader]);

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmRow, setDeleteConfirmRow] = useState<PayrollRow | null>(null);

  const [formEmployeeId, setFormEmployeeId] = useState<string>("");
  const [formName, setFormName] = useState("");
  const [formCtc, setFormCtc] = useState("");
  const [formSalaryPerMonth, setFormSalaryPerMonth] = useState("");
  const [formDeduction, setFormDeduction] = useState("");
  const [formStatus, setFormStatus] = useState<"Completed" | "Pending">("Pending");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["payroll", currentPage, limit, search],
    queryFn: () => getPayrollList({ page: currentPage, limit, search: search.trim() || undefined }),
  });

  const { data: employeesData } = useQuery({
    queryKey: ["employees", "for-payroll"],
    queryFn: () => employeeList({ limit: 200 }),
    enabled: dialogOpen && canManage,
  });

  const employees = useMemo(() => employeesData?.employees ?? [], [employeesData]);
  const employeeOptions = useMemo(() => {
    return employees.map((e: any) => ({
      id: e.id,
      name: [e.firstName, e.lastName].filter(Boolean).join(" ") || e.employeeIdCode || e.id,
    }));
  }, [employees]);

  const rows = data?.items ?? [];
  const total = data?.pagination?.totalItems ?? 0;
  const totalPages = Math.max(1, data?.pagination?.totalPages ?? 1);
  const page = Math.min(currentPage, totalPages);
  const startIndex = total ? (page - 1) * limit + 1 : 0;
  const endIndex = Math.min(page * limit, total);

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

  const createMutation = useMutation({
    mutationFn: (payload: PayrollCreatePayload) => createPayroll(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payroll"] });
      setDialogOpen(false);
      resetForm();
      toast.success("Maosh qo‘shildi.");
    },
    onError: (e: any) => {
      toast.error(e?.response?.data?.message || "Xato yuz berdi.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof updatePayroll>[1] }) =>
      updatePayroll(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payroll"] });
      setDialogOpen(false);
      setEditingId(null);
      resetForm();
      toast.success("Maosh yangilandi.");
    },
    onError: (e: any) => {
      toast.error(e?.response?.data?.message || "Xato yuz berdi.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePayroll(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payroll"] });
      setDeleteConfirmRow(null);
      toast.success("Maosh o‘chirildi.");
    },
    onError: (e: any) => {
      toast.error(e?.response?.data?.message || "Xato yuz berdi.");
    },
  });

  function resetForm() {
    setFormEmployeeId("");
    setFormName("");
    setFormCtc("");
    setFormSalaryPerMonth("");
    setFormDeduction("");
    setFormStatus("Pending");
  }

  function openCreate() {
    setEditingId(null);
    resetForm();
    setDialogOpen(true);
  }

  function openEdit(row: PayrollRow) {
    setEditingId(row.id);
    setFormEmployeeId(row.employeeId || "");
    setFormName(row.name);
    setFormCtc(row.ctc);
    setFormSalaryPerMonth(row.salaryPerMonth);
    setFormDeduction(row.deduction === "-" ? "" : row.deduction);
    setFormStatus(row.status);
    setDialogOpen(true);
  }

  function submitForm() {
    if (!formCtc.trim() || !formSalaryPerMonth.trim()) {
      toast.error("CTC va oylik maosh to‘ldirilishi shart.");
      return;
    }
    const name = formName.trim() || undefined;
    if (!editingId) {
      if (!name && !formEmployeeId) {
        toast.error("Xodimni tanlang yoki ismni kiriting.");
        return;
      }
      createMutation.mutate({
        employeeId: formEmployeeId || undefined,
        name: name || undefined,
        ctc: formCtc.trim(),
        salaryPerMonth: formSalaryPerMonth.trim(),
        deduction: formDeduction.trim() || undefined,
        status: formStatus,
      });
    } else {
      updateMutation.mutate({
        id: editingId,
        payload: {
          employeeId: formEmployeeId || null,
          name: name || undefined,
          ctc: formCtc.trim(),
          salaryPerMonth: formSalaryPerMonth.trim(),
          deduction: formDeduction.trim() || undefined,
          status: formStatus,
        },
      });
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardContent className="pt-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-lg">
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

            <div className="flex items-center gap-2">
              {canManage && (
                <Button
                  className="h-11 rounded-xl w-fit bg-primary-color hover:bg-primary-color/90 text-white flex items-center gap-2"
                  onClick={openCreate}
                >
                  <Plus className="w-4 h-4" />
                  Maosh qo‘shish
                </Button>
              )}
              <Button
                variant="outline"
                className="h-11 rounded-xl w-fit flex items-center gap-2"
                onClick={() => toast.info("Export tez orada qo‘shiladi.")}
              >
                <ArrowUpFromLine className="w-4 h-4" />
                Export
              </Button>
            </div>
          </div>
        </CardContent>
        <CardContent className="px-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Xodim</TableHead>
                  <TableHead>CTC</TableHead>
                  <TableHead>Oylik maosh</TableHead>
                  <TableHead>Chegirma</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                  {canManage && (
                    <TableHead className="w-[100px] text-right">Amallar</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={canManage ? 6 : 5} className="py-10 text-center text-sm text-gray-500">
                      Yuklanmoqda...
                    </TableCell>
                  </TableRow>
                ) : isError ? (
                  <TableRow>
                    <TableCell colSpan={canManage ? 6 : 5} className="py-10 text-center text-sm text-red-500">
                      Maosh ro‘yxati yuklanmadi.
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((r: PayrollRow) => {
                    const statusClass =
                      r.status === "Completed"
                        ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";
                    const avatarSrc =
                      r.avatarUrl && !r.avatarUrl.startsWith("http")
                        ? `${API_URL}${r.avatarUrl}`
                        : r.avatarUrl ?? undefined;

                    return (
                      <TableRow
                        key={r.id}
                        className={r.employeeId ? "cursor-pointer hover:bg-muted/50" : ""}
                        onClick={() => r.employeeId && navigate(`/employees/${r.employeeId}`)}
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="w-9 h-9">
                              <AvatarImage
                                className="rounded-full object-cover"
                                src={avatarSrc}
                                alt={r.name}
                              />
                              <AvatarFallback>{initials(r.name)}</AvatarFallback>
                            </Avatar>
                            <div className="font-medium text-gray-900 dark:text-gray-100">{r.name}</div>
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-600 dark:text-gray-300">{r.ctc}</TableCell>
                        <TableCell className="text-gray-600 dark:text-gray-300">{r.salaryPerMonth}</TableCell>
                        <TableCell className="text-gray-600 dark:text-gray-300">{r.deduction}</TableCell>
                        <TableCell className="text-right">
                          <Badge className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass}`}>
                            {r.status === "Completed" ? "To‘langan" : "Kutilmoqda"}
                          </Badge>
                        </TableCell>
                        {canManage && (
                          <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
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
                    );
                  })
                )}
                {!isLoading && !isError && rows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={canManage ? 6 : 5}
                      className="py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                    >
                      Ma’lumot topilmadi.
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col gap-3 border-t px-5 py-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Ko‘rsatilmoqda</span>
              <select
                className="h-9 rounded-lg border bg-white px-2 text-sm text-foreground dark:bg-gray-900"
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
                {startIndex}–{endIndex} / {total}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? "Maoshni tahrirlash" : "Maosh qo‘shish"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Xodim (ixtiyoriy)</Label>
              <Select value={formEmployeeId || "none"} onValueChange={(v) => setFormEmployeeId(v === "none" ? "" : v)}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Xodimni tanlang" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">— Xodim tanlanmagan</SelectItem>
                  {employeeOptions.map((opt) => (
                    <SelectItem key={opt.id} value={opt.id}>
                      {opt.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Ism (xodim tanlanmasa to‘ldiring)</Label>
              <Input
                className="rounded-xl"
                placeholder="Ism familya"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>CTC *</Label>
              <Input
                className="rounded-xl"
                placeholder="Masalan: 45000"
                value={formCtc}
                onChange={(e) => setFormCtc(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>Oylik maosh *</Label>
              <Input
                className="rounded-xl"
                placeholder="Masalan: 3500"
                value={formSalaryPerMonth}
                onChange={(e) => setFormSalaryPerMonth(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>Chegirma (ixtiyoriy)</Label>
              <Input
                className="rounded-xl"
                placeholder="- yoki summa"
                value={formDeduction}
                onChange={(e) => setFormDeduction(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>Status</Label>
              <Select
                value={formStatus}
                onValueChange={(v) => setFormStatus(v as "Completed" | "Pending")}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending">Kutilmoqda</SelectItem>
                  <SelectItem value="Completed">To‘langan</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="rounded-xl" onClick={() => setDialogOpen(false)}>
              Bekor qilish
            </Button>
            <Button
              className="rounded-xl bg-primary-color hover:bg-primary-color/90 text-white"
              onClick={submitForm}
              disabled={
                createMutation.isPending ||
                updateMutation.isPending ||
                !formCtc.trim() ||
                !formSalaryPerMonth.trim()
              }
            >
              {editingId ? (updateMutation.isPending ? "Saqlanmoqda..." : "Saqlash") : createMutation.isPending ? "Qo‘shilmoqda..." : "Qo‘shish"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteConfirmRow} onOpenChange={(open) => !open && setDeleteConfirmRow(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Maosh yozuvini o‘chirish</DialogTitle>
            <DialogDescription>
              Ushbu maosh yozuvini o‘chirmoqchimisiz?{" "}
              {deleteConfirmRow && (
                <span className="font-medium text-foreground">
                  «{deleteConfirmRow.name}» — {deleteConfirmRow.salaryPerMonth}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => setDeleteConfirmRow(null)}
            >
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
