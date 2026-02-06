import { useEffect, useMemo, useState } from "react";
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
import { leaveTypes, mockLeaves, type LeaveRow, type LeaveStatus, type LeaveType } from "../data/mockLeaves";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function statusClass(s: LeaveStatus) {
  if (s === "Approved") return "bg-green-100 text-green-700 hover:bg-green-100";
  if (s === "Pending") return "bg-amber-100 text-amber-700 hover:bg-amber-100";
  return "bg-red-100 text-red-700 hover:bg-red-100";
}

export default function LeavesPage() {
  const { setHeader } = usePageHeader();

  useEffect(() => {
    setHeader({ title: "Leaves", subtitle: "All Employee Leaves" });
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

  const filtered = useMemo(() => {
    const t = search.trim().toLowerCase();
    let rows = mockLeaves;
    if (t) {
      rows = rows.filter((r) => {
        const hay = `${r.employeeName} ${r.leaveType} ${r.from} ${r.to} ${r.manager} ${r.status}`.toLowerCase();
        return hay.includes(t);
      });
    }
    if (appliedStatus) rows = rows.filter((r) => r.status === appliedStatus);
    return rows;
  }, [search, appliedStatus]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(currentPage, totalPages);
  const startIndex = total ? (page - 1) * limit + 1 : 0;
  const endIndex = Math.min(page * limit, total);

  const rows = useMemo(() => {
    const start = (page - 1) * limit;
    return filtered.slice(start, start + limit);
  }, [filtered, page, limit]);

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
    toast.message("Static UI", { description: "Leave request submitted (not wired yet)." });
    setApplyOpen(false);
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
                placeholder="Search"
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
                Apply Leave
              </Button>

              <Button
                variant="outline"
                className="h-11 rounded-xl flex items-center gap-2"
                onClick={openFilter}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filter
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Leave Type</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Days</TableHead>
                  <TableHead>Reporting Manager</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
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
                    <TableCell className="text-gray-600 dark:text-gray-300">{r.leaveType}</TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">
                      {r.from} - {r.to}
                    </TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">{r.days}</TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">{r.manager}</TableCell>
                    <TableCell>
                      <Badge className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass(r.status)}`}>
                        {r.status}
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
                          Cancel
                        </Button>
                      ) : (
                        <span className="text-sm text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}

                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
                      No records found.
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col gap-3 border-t px-5 py-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Showing</span>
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
                Showing {startIndex} to {endIndex} out of {total} records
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
            <DialogTitle>Apply Leave</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Select value={leaveType} onValueChange={(v) => setLeaveType(v as LeaveType)}>
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue placeholder="Select Leave Type" />
                </SelectTrigger>
                <SelectContent>
                  {leaveTypes.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>From</Label>
                <Input className="h-11 rounded-xl" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>To</Label>
                <Input className="h-11 rounded-xl" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Textarea
                className="min-h-[100px] rounded-xl"
                placeholder="Reason (optional)"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" className="h-11 rounded-xl w-28" onClick={() => setApplyOpen(false)}>
                Cancel
              </Button>
              <Button className="h-11 rounded-xl w-28 bg-primary-color hover:bg-primary-color/90 text-white" onClick={submitApply}>
                Submit
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Filter */}
      <Dialog open={filterOpen} onOpenChange={setFilterOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Filter</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="text-sm font-semibold text-gray-900">Status</div>
            <div className="space-y-2">
              {(["", "Pending", "Approved", "Rejected"] as const).map((s) => (
                <label key={s || "all"} className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="radio"
                    name="leave-status"
                    checked={draftStatus === s}
                    onChange={() => setDraftStatus(s as any)}
                    className="h-4 w-4 accent-primary-color"
                  />
                  {s === "" ? "All" : s}
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={clearFilter}>
                Clear
              </Button>
              <Button className="bg-primary-color text-white hover:bg-primary-color/90" onClick={applyFilter}>
                Apply
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cancel confirm */}
      <ConfirmLeaveModal
        open={cancelOpen}
        setOpen={setCancelOpen}
        title="Cancel Leave Request"
        desc={`Are you sure you want to cancel ${cancelTarget?.employeeName ?? "this"} leave request?`}
        onConfirm={() => toast.message("Static UI", { description: "Leave request cancelled (not wired yet)." })}
      />
    </div>
  );
}

