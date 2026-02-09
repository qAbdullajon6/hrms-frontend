import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Eye, Pencil, Plus, Search, SlidersHorizontal, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDeleteEmployee, useEmployeesList } from "../hooks/useEmployee";
import { API_URL } from "@/http";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useQuery } from "@tanstack/react-query";
import { getDepartments } from "../service/lookupsApi";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { useDispatch } from "react-redux";
import { prefillEmployeeEdit } from "../utils/prefillEmployeeEdit";
import { useProfile } from "@/modules/auth/hooks/useAuth";
import { canManageEmployees, getRoleLabel, ROLES } from "@/config/roles";

export default function Employees() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { data: profile } = useProfile();
  const canManage = canManageEmployees(profile?.role);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [filterOpen, setFilterOpen] = useState(false);
  const [appliedDepartmentIds, setAppliedDepartmentIds] = useState<string[]>([]);
  const [appliedWorkMode, setAppliedWorkMode] = useState<"office" | "remote" | "">("");
  const [appliedRoles, setAppliedRoles] = useState<string[]>([]);
  const [draftSearch, setDraftSearch] = useState("");
  const [draftDepartmentIds, setDraftDepartmentIds] = useState<string[]>([]);
  const [draftWorkMode, setDraftWorkMode] = useState<"office" | "remote" | "">("");
  const [draftRoles, setDraftRoles] = useState<string[]>([]);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);

  const { mutateAsync: deleteEmployee, isPending: isDeleting } = useDeleteEmployee();

  const { data: departments = [] } = useQuery({
    queryKey: ["lookups", "departments"],
    queryFn: getDepartments,
  });

  const departmentIdsParam = appliedDepartmentIds.length ? appliedDepartmentIds.join(",") : undefined;
  const rolesParam = appliedRoles.length ? appliedRoles.join(",") : undefined;

  const { data, isLoading, error } = useEmployeesList({
    page: currentPage,
    limit,
    search: search || undefined,
    departmentIds: departmentIdsParam,
    workMode: appliedWorkMode ? (appliedWorkMode as "office" | "remote") : undefined,
    roles: rolesParam,
  });

  const total = data?.pagination?.totalItems ?? 0;
  const totalPages = data?.pagination?.totalPages ?? 1;
  const rows = useMemo(() => data?.employees ?? [], [data]);

  const startIndex = rows.length ? (currentPage - 1) * limit + 1 : 0;
  const endIndex = Math.min(currentPage * limit, total);

  const pageNumbers = useMemo(() => {
    const maxButtons = 5;
    const pages: number[] = [];
    if (totalPages <= maxButtons) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    const half = Math.floor(maxButtons / 2);
    let start = Math.max(1, currentPage - half);
    let end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [currentPage, totalPages]);

  return (
    <div className="space-y-6">
      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Employees</CardTitle>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Barcha xodimlar va adminlar shu yerda. &quot;Add New Employee&quot; orqali qo‘shasiz, har biriga login email va rol (Admin, HR, …) berasiz.
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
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
              {canManage && (
                <Button
                  onClick={() => navigate("/employees/add")}
                  className="h-11 rounded-xl bg-primary-color hover:bg-primary-color/90 text-white flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add New Employee
                </Button>
              )}
              <Button
                variant="outline"
                className="h-11 rounded-xl flex items-center gap-2"
                onClick={() => {
                  setDraftSearch(search);
                  setDraftDepartmentIds(appliedDepartmentIds);
                  setDraftWorkMode(appliedWorkMode);
                  setDraftRoles(appliedRoles);
                  setFilterOpen(true);
                }}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filter
              </Button>
            </div>
          </div>

          {error ? (
            <div className="text-sm text-red-600 dark:text-red-400">Failed to load employees.</div>
          ) : isLoading ? (
            <div className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">Loading...</div>
          ) : (
            <>
              {/* Kichik ekranlar: kartochkalar (gorizontal scroll yo‘q) */}
              <div className="md:hidden space-y-3 w-full max-w-full overflow-hidden">
                {rows.map((e: any) => {
                  const name = `${e?.firstName ?? ""} ${e?.lastName ?? ""}`.trim() || "—";
                  const prof = e?.EmployeeProfessional;
                  const deptName = prof?.Department?.name ?? "—";
                  const employeeId = prof?.employeeIdCode ?? "—";
                  const designation = prof?.designation ?? "—";
                  const type = prof?.employeeType ?? "—";
                  const accountStatus = e?.EmployeeAccount?.status ?? "pending";
                  const statusLabel = accountStatus === "active" ? "Permanent" : accountStatus;
                  const statusClass =
                    statusLabel === "Permanent"
                      ? "bg-[#7152F30D] text-primary-color"
                      : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200";
                  const rawAvatarUrl: string | undefined = e?.avatarUrl ?? undefined;
                  const avatarUrl =
                    rawAvatarUrl && !rawAvatarUrl.startsWith("http") ? `${API_URL}${rawAvatarUrl}` : rawAvatarUrl;
                  const email = e?.personalEmail ?? "";
                  const role = e?.EmployeeAccount?.User?.role ?? "—";
                  return (
                    <div
                      key={e?.id}
                      className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar className="w-10 h-10 shrink-0">
                            <AvatarImage className="rounded-full object-cover" src={avatarUrl} />
                            <AvatarFallback>
                              {(e?.firstName?.[0] ?? "U") + (e?.lastName?.[0] ?? "N")}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="font-medium text-gray-900 dark:text-gray-100 truncate">{name}</div>
                            {email ? (
                              <div className="text-xs text-gray-500 dark:text-gray-400 truncate">{email}</div>
                            ) : null}
                          </div>
                        </div>
                        <Badge className={`capitalize rounded-full px-2.5 py-0.5 text-xs font-medium shrink-0 ${statusClass}`}>
                          {statusLabel}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-400">
                        <span>ID</span>
                        <span className="truncate">{employeeId}</span>
                        <span>Department</span>
                        <span className="truncate">{deptName}</span>
                        <span>Designation</span>
                        <span className="truncate">{designation}</span>
                        <span>Rol</span>
                        <span>{role !== "—" ? getRoleLabel(role) : "—"}</span>
                        <span>Type</span>
                        <span>{type}</span>
                      </div>
                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                        <button
                          className="p-2 text-gray-600 hover:text-primary-color dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                          onClick={() => navigate(`/employees/${e?.id}`)}
                          aria-label="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {canManage && (
                          <>
                            <button
                              className="p-2 text-gray-600 hover:text-primary-color dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                              onClick={() => {
                                prefillEmployeeEdit(dispatch, e);
                                navigate("/employees/add");
                              }}
                              aria-label="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              className="p-2 text-gray-600 hover:text-red-600 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                              onClick={() => {
                                setSelected(e);
                                setDeleteOpen(true);
                              }}
                              aria-label="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* O‘rta/katta ekranlar: jadval — chiroyli ingichka scrollbar */}
              <div className="hidden md:block w-full max-w-full min-w-0 employees-table-scroll overflow-x-auto">
                <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee Name</TableHead>
                    <TableHead>Employee ID</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Designation</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((e: any) => {
                    const name = `${e?.firstName ?? ""} ${e?.lastName ?? ""}`.trim() || "—";
                    const prof = e?.EmployeeProfessional;
                    const deptName = prof?.Department?.name ?? "—";
                    const employeeId = prof?.employeeIdCode ?? "—";
                    const designation = prof?.designation ?? "—";
                    const type = prof?.employeeType ?? "—";
                    const accountStatus = e?.EmployeeAccount?.status ?? "pending";
                    const statusLabel = accountStatus === "active" ? "Permanent" : accountStatus;
                    const statusClass =
                      statusLabel === "Permanent"
                        ? "bg-[#7152F30D] text-primary-color"
                        : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200";
                    const rawAvatarUrl: string | undefined = e?.avatarUrl ?? undefined;
                    const avatarUrl =
                      rawAvatarUrl && !rawAvatarUrl.startsWith("http") ? `${API_URL}${rawAvatarUrl}` : rawAvatarUrl;
                    const email = e?.personalEmail ?? "";
                    const role = e?.EmployeeAccount?.User?.role ?? "—";

                    return (
                      <TableRow key={e?.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="w-9 h-9">
                              <AvatarImage className="rounded-full object-cover" src={avatarUrl} />
                              <AvatarFallback>
                                {(e?.firstName?.[0] ?? "U") + (e?.lastName?.[0] ?? "N")}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium text-gray-900 dark:text-gray-100">{name}</div>
                              {email ? (
                                <div className="text-xs text-gray-500 dark:text-gray-400">{email}</div>
                              ) : null}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{employeeId}</TableCell>
                        <TableCell>{deptName}</TableCell>
                        <TableCell>{designation}</TableCell>
                        <TableCell className="text-gray-600 dark:text-gray-400">
                          {role !== "—" ? getRoleLabel(role) : "—"}
                        </TableCell>
                        <TableCell>{type}</TableCell>
                        <TableCell>
                          <Badge className={`capitalize rounded-full px-3 py-1 text-xs font-medium ${statusClass}`}>
                            {statusLabel}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-3">
                            <button
                              className="text-gray-600 hover:text-primary-color dark:text-gray-300"
                              onClick={() => navigate(`/employees/${e?.id}`)}
                              aria-label="View employee"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            {canManage && (
                              <>
                                <button
                                  className="text-gray-600 hover:text-primary-color dark:text-gray-300"
                                  onClick={() => {
                                    prefillEmployeeEdit(dispatch, e);
                                    navigate("/employees/add");
                                  }}
                                  aria-label="Edit employee"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  className="text-gray-600 hover:text-red-600 dark:text-gray-300"
                                  onClick={() => {
                                    setSelected(e);
                                    setDeleteOpen(true);
                                  }}
                                  aria-label="Delete employee"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
                </Table>
              </div>

              {rows.length === 0 ? (
                <div className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">No employees found.</div>
              ) : null}

              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pt-5">
                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <span>Showing</span>
                  <select
                    value={limit}
                    onChange={(e) => {
                      setLimit(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="h-9 px-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                  </select>
                </div>

                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Showing {startIndex} to {endIndex} out of {total} records
                </div>

                <div className="flex items-center justify-end gap-1">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage <= 1}
                    className="w-9 h-9 rounded-xl border border-gray-200 dark:border-gray-700 disabled:opacity-50 flex items-center justify-center"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {pageNumbers.map((p) => (
                    <button
                      key={p}
                      onClick={() => setCurrentPage(p)}
                      className={`w-9 h-9 rounded-xl border text-sm font-medium ${
                        p === currentPage
                          ? "border-primary-color text-primary-color bg-[#7152F30D]"
                          : "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage >= totalPages}
                    className="w-9 h-9 rounded-xl border border-gray-200 dark:border-gray-700 disabled:opacity-50 flex items-center justify-center"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={filterOpen} onOpenChange={setFilterOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Filter</DialogTitle>
          </DialogHeader>

          <div className="space-y-5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                className="pl-10 h-11 rounded-xl"
                placeholder="Search Employee"
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
              />
            </div>

            <div>
              <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Department</div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                {departments.map((d) => {
                  const checked = draftDepartmentIds.includes(d.id);
                  return (
                    <div key={d.id} className="flex items-center gap-2">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(v) => {
                          const isOn = v === true;
                          setDraftDepartmentIds((prev) => {
                            if (isOn) return prev.includes(d.id) ? prev : [...prev, d.id];
                            return prev.filter((x) => x !== d.id);
                          });
                        }}
                        id={`dept-${d.id}`}
                      />
                      <Label htmlFor={`dept-${d.id}`} className="text-sm font-normal text-gray-700 dark:text-gray-200">
                        {d.name}
                      </Label>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Rol</div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                {([ROLES.ADMIN, ROLES.HR, ROLES.MANAGER, ROLES.DESIGNER, ROLES.DEVELOPER, ROLES.EMPLOYEE] as const).map((role) => {
                  const checked = draftRoles.includes(role);
                  return (
                    <div key={role} className="flex items-center gap-2">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(v) => {
                          const isOn = v === true;
                          setDraftRoles((prev) =>
                            isOn ? (prev.includes(role) ? prev : [...prev, role]) : prev.filter((r) => r !== role)
                          );
                        }}
                        id={`role-${role}`}
                      />
                      <Label htmlFor={`role-${role}`} className="text-sm font-normal text-gray-700 dark:text-gray-200">
                        {getRoleLabel(role)}
                      </Label>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Select Type</div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setDraftWorkMode("office")}
                  className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200"
                >
                  <span
                    className={`w-4 h-4 rounded-full border ${
                      draftWorkMode === "office" ? "border-primary-color" : "border-gray-300 dark:border-gray-600"
                    } flex items-center justify-center`}
                  >
                    {draftWorkMode === "office" ? <span className="w-2 h-2 rounded-full bg-primary-color" /> : null}
                  </span>
                  Office
                </button>
                <button
                  type="button"
                  onClick={() => setDraftWorkMode("remote")}
                  className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200"
                >
                  <span
                    className={`w-4 h-4 rounded-full border ${
                      draftWorkMode === "remote" ? "border-primary-color" : "border-gray-300 dark:border-gray-600"
                    } flex items-center justify-center`}
                  >
                    {draftWorkMode === "remote" ? <span className="w-2 h-2 rounded-full bg-primary-color" /> : null}
                  </span>
                  Work from Home
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-xl w-28"
                onClick={() => setFilterOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="h-11 rounded-xl w-28 bg-primary-color hover:bg-primary-color/90 text-white"
                onClick={() => {
                  setSearch(draftSearch);
                  setAppliedDepartmentIds(draftDepartmentIds);
                  setAppliedWorkMode(draftWorkMode);
                  setAppliedRoles(draftRoles);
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

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete employee?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete{" "}
              <span className="font-medium">
                {(selected?.firstName || "") + " " + (selected?.lastName || "")}
              </span>
              .
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              disabled={isDeleting}
              onClick={async () => {
                try {
                  if (!selected?.id) return;
                  await deleteEmployee(selected.id);
                  toast.success("Employee deleted");
                  setDeleteOpen(false);
                  setSelected(null);
                } catch (e: any) {
                  toast.error(e?.response?.data?.message || "Failed to delete employee");
                }
              }}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

