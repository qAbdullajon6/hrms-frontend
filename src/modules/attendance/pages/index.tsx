import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { usePageHeader } from "@/layout/page-header";

import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getAttendanceList, type AttendanceRow } from "../service/attendanceApi";
import { API_URL } from "@/http";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export default function AttendancePage() {
  const { setHeader } = usePageHeader();
  const navigate = useNavigate();

  useEffect(() => {
    setHeader({ title: "Attendance", subtitle: "All Employee Attendance" });
    return () => setHeader(null);
  }, [setHeader]);

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["attendance", currentPage, limit, search],
    queryFn: () => getAttendanceList({ page: currentPage, limit, search: search.trim() || undefined }),
  });

  const rows = data?.items ?? [];
  const pagination = data?.pagination;
  const total = pagination?.totalItems ?? 0;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);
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

  return (
    <div className="space-y-6">
      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardContent className="px-5">
          <div className="relative w-full md:max-w-lg mb-4">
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
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee Name</TableHead>
                  <TableHead>Designation</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Check In Time</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center text-sm text-gray-500">Loading...</TableCell>
                  </TableRow>
                ) : isError ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center text-sm text-red-500">Failed to load attendance.</TableCell>
                  </TableRow>
                ) : (
                  rows.map((r: AttendanceRow) => {
                  const statusClass =
                    r.status === "On Time"
                      ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                      : r.status === "Absent"
                      ? "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                      : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300";
                  const avatarSrc =
                    r.avatarUrl && !r.avatarUrl.startsWith("http") ? `${API_URL}${r.avatarUrl}` : r.avatarUrl ?? undefined;

                  return (
                    <TableRow
                      key={r.id}
                      className="cursor-pointer hover:bg-muted/50"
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
                          <div className="font-medium text-gray-900 dark:text-gray-100">
                            {r.name}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-gray-600 dark:text-gray-300">
                        {r.designation}
                      </TableCell>
                      <TableCell className="text-gray-600 dark:text-gray-300">
                        {r.type}
                      </TableCell>
                      <TableCell className="text-gray-600 dark:text-gray-300">
                        {r.checkInTime}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge
                          className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass}`}
                        >
                          {r.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })
                )}
                {!isLoading && !isError && rows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                    >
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
                      p === page
                        ? "bg-primary-color text-white hover:bg-primary-color/90"
                        : ""
                    }`}
                    onClick={() => setCurrentPage(p)}
                  >
                    {p}
                  </Button>
                ))}

                <Button
                  variant="outline"
                  className="h-9 w-9 rounded-xl p-0"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={page === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
