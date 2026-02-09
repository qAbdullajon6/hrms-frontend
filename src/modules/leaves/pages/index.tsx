import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Plus, Search, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePageHeader } from "@/layout/page-header";

import ConfirmLeaveModal from "@/components/confirm-leave-modal";
import { getLeavesList, applyLeave, cancelLeave } from "../service/leavesApi";
import { leaveTypes } from "../data/mockLeaves";
import type { LeaveRow, LeaveStatus, LeaveType } from "../data/mockLeaves";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function statusClass(s: LeaveStatus) {
  if (s === "Approved") return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30";
  if (s === "Pending") return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/30";
  return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30";
}

const statusLabel: Record<LeaveStatus, string> = {
  Pending: "Kutilmoqda",
  Approved: "Tasdiqlangan",
  Rejected: "Rad etilgan",
};

const leaveTypeLabel: Record<LeaveType, string> = {
  "Casual Leave": "Dam olish",
  "Sick Leave": "Kasallik",
  "Paid Leave": "To‘langan ta'til",
  "Unpaid Leave": "To‘lanmagan ta'til",
};

export default function LeavesPage() {
  const { setHeader } = usePageHeader();

  useEffect(() => {
    setHeader({ title: "Ta'tillar", subtitle: "Barcha ta'til so'rovlari" });
    return () => setHeader(null);
  }, [setHeader]);

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // filters
  const [filterOpen, setFilterOpen] = useState(false);
  const [appliedStatus, setAppliedStatus] = useState<LeaveStatus | "">("");
  const [draftStatus, setDraftStatus] = useState<LeaveStatus | "">("");

  // apply leave dialog (static)
  const [applyOpen, setApplyOpen] = useState(false);
  const [leaveType, setLeaveType] = useState<LeaveType | "">("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [reason, setReason] = useState("");

  // cancel
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<LeaveRow | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["leaves", currentPage, limit, appliedStatus, search],
    queryFn: () => getLeavesList({ page: currentPage, limit, status: appliedStatus || undefined, search: search.trim() || undefined }),
  });

  const applyMutation = useMutation({
    mutationFn: applyLeave,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leaves"] });
      setApplyOpen(false);
      toast.success("Ta'til so'rovi yuborildi.");
    },
    onError: (e: unknown) => {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || "Ta'til so'rovi yuborilmadi.");
    },
  });

  const cancelMutation = useMutation({
    mutationFn: cancelLeave,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leaves"] });
      setCancelOpen(false);
      setCancelTarget(null);
      toast.success("Ta'til so'rovi bekor qilindi.");
    },
    onError: (e: unknown) => {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || "Bekor qilish amalga oshmadi.");
    },
  });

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

  const openApply = () => {
    setLeaveType("");
    setFrom("");
    setTo("");
    setReason("");
    setApplyOpen(true);
  };

  const submitApply = () => {
    if (!leaveType || !from || !to) {
      toast.error("Ta'til turi, boshlanish va tugash sanalari to‘ldirilishi shart.");
      return;
    }
    applyMutation.mutate({ leaveType, from, to, reason: reason || undefined });
  };

  const openFilter = () => {
    setDraftStatus(appliedStatus);
    setFilterOpen(true);
  };

  const applyFilter = () => {
    setAppliedStatus(draftStatus);
    setCurrentPage(1);
    setFilterOpen(false);
  };

  const clearFilter = () => {
    setDraftStatus("");
    setAppliedStatus("");
    setCurrentPage(1);
    setFilterOpen(false);
  };

  return (
    <div className="space-y-6">
      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardContent className="p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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

            <div className="flex items-center gap-3 justify-end">
              <Button
                className="h-11 rounded-xl w-fit bg-primary-color hover:bg-primary-color/90 text-white flex items-center gap-2"
                onClick={openApply}
              >
                <Plus className="w-4 h-4" />
                Ta'til so'rov yuborish
              </Button>

              <Button
                variant="outline"
                className="h-11 rounded-xl flex items-center gap-2"
                onClick={openFilter}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filtr
              </Button>
            </div>
          </div>
        </CardContent>

        <CardContent className="px-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Xodim</TableHead>
                  <TableHead>Ta'til turi</TableHead>
                  <TableHead>Davr</TableHead>
                  <TableHead>Kunlar</TableHead>
                  <TableHead>Rahbar</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">Yuklanmoqda...</TableCell>
                  </TableRow>
                ) : isError ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-sm text-red-500">Ta'tillar yuklanmadi.</TableCell>
                  </TableRow>
                ) : (
                rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="w-9 h-9">
                          <AvatarImage className="rounded-full object-cover" src={r.avatarUrl} alt={r.employeeName} />
                          <AvatarFallback>{initials(r.employeeName)}</AvatarFallback>
                        </Avatar>
                        <div className="font-medium text-gray-900 dark:text-gray-100">{r.employeeName}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">{leaveTypeLabel[r.leaveType]}</TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">
                      {r.from} - {r.to}
                    </TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">{r.days}</TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">{r.manager}</TableCell>
                    <TableCell>
                      <Badge className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass(r.status)}`}>
                        {statusLabel[r.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {r.status === "Pending" ? (
                        <Button
                          variant="outline"
                          className="h-9 rounded-xl"
                          onClick={() => {
                            setCancelTarget(r);
                            setCancelOpen(true);
                          }}
                        >
                          Bekor qilish
                        </Button>
                      ) : (
                        <span className="text-sm text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
                )}
                {!isLoading && !isError && rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                      Ta'til so'rovlari topilmadi.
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

      {/* Apply Leave */}
      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Ta'til so'rov yuborish</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Select value={leaveType} onValueChange={(v) => setLeaveType(v as LeaveType)}>
                <SelectTrigger className="h-11 w-full rounded-xl">
                  <SelectValue placeholder="Ta'til turini tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {leaveTypes.map((t) => (
                    <SelectItem key={t} value={t}>
                      {leaveTypeLabel[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Boshlanish</Label>
                <Input className="h-11 rounded-xl" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Tugash</Label>
                <Input className="h-11 rounded-xl" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Textarea
                className="min-h-[100px] rounded-xl"
                placeholder="Sabab (ixtiyoriy)"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" className="h-11 rounded-xl w-28" onClick={() => setApplyOpen(false)}>
                Bekor qilish
              </Button>
              <Button className="h-11 rounded-xl w-28 bg-primary-color hover:bg-primary-color/90 text-white" onClick={submitApply}>
                Yuborish
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Filter */}
      <Dialog open={filterOpen} onOpenChange={setFilterOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Filtr</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">Status</div>
            <div className="space-y-2">
              {(["", "Pending", "Approved", "Rejected"] as const).map((s) => (
                <label key={s || "all"} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <input
                    type="radio"
                    name="leave-status"
                    checked={draftStatus === s}
                    onChange={() => setDraftStatus(s as LeaveStatus | "")}
                    className="h-4 w-4 accent-primary-color"
                  />
                  {s === "" ? "Barchasi" : statusLabel[s]}
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" className="rounded-xl" onClick={clearFilter}>
                Tozalash
              </Button>
              <Button className="rounded-xl bg-primary-color text-white hover:bg-primary-color/90" onClick={applyFilter}>
                Qo‘llash
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cancel confirm */}
      <ConfirmLeaveModal
        open={cancelOpen}
        setOpen={setCancelOpen}
        title="Ta'til so'rovini bekor qilish"
        desc={`${cancelTarget?.employeeName ?? "Ushbu"} nomli ta'til so'rovini bekor qilmoqchimisiz?`}
        onConfirm={() => cancelTarget && cancelMutation.mutate(cancelTarget.id)}
        cancelLabel="Bekor qilish"
        confirmLabel="Ha"
      />
    </div>
  );
}

