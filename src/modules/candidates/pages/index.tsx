import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePageHeader } from "@/layout/page-header";

import { mockCandidates, type CandidateRow } from "../data/mockCandidates";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function statusClass(s: CandidateRow["status"]) {
  if (s === "Selected") return "bg-green-100 text-green-700 hover:bg-green-100";
  if (s === "In Process") return "bg-amber-100 text-amber-700 hover:bg-amber-100";
  return "bg-red-100 text-red-700 hover:bg-red-100";
}

export default function CandidatesPage() {
  const { setHeader } = usePageHeader();

  useEffect(() => {
    setHeader({ title: "Candidates", subtitle: "Show All Candidates" });
    return () => setHeader(null);
  }, [setHeader]);

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const t = search.trim().toLowerCase();
    if (!t) return mockCandidates;
    return mockCandidates.filter((r) => {
      const hay = `${r.name} ${r.appliedFor} ${r.appliedDate} ${r.email} ${r.mobile} ${r.status}`.toLowerCase();
      return hay.includes(t);
    });
  }, [search]);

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
        </CardContent>
      </Card>

      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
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
                  <TableHead>Candidate Name</TableHead>
                  <TableHead>Applied For</TableHead>
                  <TableHead>Applied Date</TableHead>
                  <TableHead>Email Address</TableHead>
                  <TableHead>Mobile Number</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r: CandidateRow) => (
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
                        {r.status}
                      </Badge>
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
    </div>
  );
}

