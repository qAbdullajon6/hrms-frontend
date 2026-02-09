import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { usePageHeader } from "@/layout/page-header";
import { getDepartmentById } from "@/modules/employees/service/lookupsApi";
import { useProfile } from "@/modules/auth/hooks/useAuth";
import { canManageEmployees } from "@/config/roles";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export default function DepartmentDetailsPage() {
  const navigate = useNavigate();
  const { deptKey } = useParams();
  const { setHeader } = usePageHeader();
  const { data: profile } = useProfile();
  const canManage = canManageEmployees(profile?.role);

  const { data: dept, isLoading, isError } = useQuery({
    queryKey: ["department", deptKey],
    queryFn: () => getDepartmentById(deptKey!),
    enabled: !!deptKey,
  });

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [filterOpen, setFilterOpen] = useState(false);
  const [onlyOffice, setOnlyOffice] = useState(false);
  const [onlyRemote, setOnlyRemote] = useState(false);

  useEffect(() => {
    if (!dept) return;
    const name = `${dept.name} Department`;
    setHeader({ title: name, subtitle: `All Departments > ${name}` });
    return () => setHeader(null);
  }, [dept, setHeader]);

  const rows = useMemo(() => {
    let list = dept?.members ?? [];
    const t = search.trim().toLowerCase();
    if (t) {
      list = list.filter((m) => {
        const hay = `${m.employeeId || ""} ${m.name} ${m.role}`.toLowerCase();
        return hay.includes(t);
      });
    }
    if (onlyOffice && !onlyRemote) list = list.filter((m) => (m.employeeType || "").toLowerCase() === "office");
    if (onlyRemote && !onlyOffice) list = list.filter((m) => (m.employeeType || "").toLowerCase() === "remote");
    return list;
  }, [dept, search, onlyOffice, onlyRemote]);

  const totalPages = Math.max(1, Math.ceil(rows.length / limit));
  const page = Math.min(currentPage, totalPages);
  const paginated = useMemo(() => {
    const start = (page - 1) * limit;
    return rows.slice(start, start + limit);
  }, [rows, page, limit]);

  const visiblePages = useMemo(() => {
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) start = Math.max(1, end - maxVisible + 1);
    const pages: number[] = [];
    for (let p = start; p <= end; p++) pages.push(p);
    return pages;
  }, [page, totalPages]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(1);
  }, [currentPage, totalPages]);

  if (!deptKey) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="text-sm text-muted-foreground">Department ID is required.</div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="text-sm text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (isError || !dept) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="text-sm text-muted-foreground">Department not found.</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl shadow-sm">
        <CardContent className="p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search"
                className="h-10 pl-9"
              />
            </div>

            <div className="flex items-center gap-3">
              {canManage && (
                <Button
                  className="h-10 rounded-xl bg-primary-color text-white hover:bg-primary-color/90"
                  onClick={() => navigate("/employees/add")}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add New Employee
                </Button>
              )}
              <Button variant="outline" className="h-10 rounded-xl" onClick={() => setFilterOpen(true)}>
                <SlidersHorizontal className="mr-2 h-4 w-4" />
                Filter
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl shadow-sm">
        <CardContent className="p-3">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/20">
                  <TableHead className="w-[140px]">Employee ID</TableHead>
                  <TableHead>Employee Name</TableHead>
                  <TableHead>Designation</TableHead>
                  <TableHead className="w-[120px]">Type</TableHead>
                  <TableHead className="w-[140px]">Status</TableHead>
                  <TableHead className="w-[140px] text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((m) => (
                  <TableRow key={m.id} className="border-b last:border-b-0">
                    <TableCell className="font-medium text-foreground">{m.employeeId || "-"}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={m.avatarUrl} alt={m.name} />
                          <AvatarFallback>{initials(m.name)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-foreground">{m.name}</div>
                          <div className="truncate text-xs text-muted-foreground">{m.email || ""}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{m.role}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{m.employeeType || "-"}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-[#7152F30D] text-primary-color hover:bg-[#7152F30D]">
                        {m.status || "Permanent"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          className="rounded-md p-2 hover:bg-muted/50"
                          onClick={() => navigate(`/employees/${m.id}`)}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {canManage && (
                          <>
                            <button
                              type="button"
                              className="rounded-md p-2 hover:bg-muted/50"
                              onClick={() => navigate(`/employees/${m.id}`)}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button type="button" className="rounded-md p-2 hover:bg-muted/50" onClick={() => toast.message("Delete", { description: "Delete action." })}>
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}

                {paginated.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                      No employees found.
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
                className="h-9 rounded-lg border bg-white px-2 text-sm text-foreground"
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
                Showing {(page - 1) * limit + 1} to {Math.min(page * limit, rows.length)} out of {rows.length} records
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
                {visiblePages.map((p) => (
                  <Button
                    key={p}
                    variant={p === page ? "default" : "outline"}
                    className={`h-9 w-9 rounded-xl p-0 ${p === page ? "bg-primary-color text-white hover:bg-primary-color/90" : ""}`}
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

      <Dialog open={filterOpen} onOpenChange={setFilterOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Filter</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-sm font-medium">Work Type</div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Checkbox id="office" checked={onlyOffice} onCheckedChange={(v) => setOnlyOffice(Boolean(v))} />
                <Label htmlFor="office">Office</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="remote" checked={onlyRemote} onCheckedChange={(v) => setOnlyRemote(Boolean(v))} />
                <Label htmlFor="remote">Remote</Label>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setOnlyOffice(false);
                  setOnlyRemote(false);
                  setFilterOpen(false);
                }}
              >
                Clear
              </Button>
              <Button
                className="bg-primary-color text-white hover:bg-primary-color/90"
                onClick={() => {
                  setCurrentPage(1);
                  setFilterOpen(false);
                }}
              >
                Apply
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
