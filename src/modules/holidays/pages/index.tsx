import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CirclePlus, Search } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePageHeader } from "@/layout/page-header";

import { mockHolidays, type HolidayRow } from "../data/mockHolidays";

export default function HolidaysPage() {
  const { setHeader } = usePageHeader();

  useEffect(() => {
    setHeader({ title: "Holidays", subtitle: "All Holiday Lists" });
    return () => setHeader(null);
  }, [setHeader]);

  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const [open, setOpen] = useState(false);

  const [holidayName, setHolidayName] = useState("");
  const [holidayDate, setHolidayDate] = useState("");

  const rows = useMemo(() => {
    const t = search.trim().toLowerCase();
    return mockHolidays
      .filter((r) => r.bucket === tab)
      .filter((r) => {
        if (!t) return true;
        const hay = `${r.dateLabel} ${r.day} ${r.name}`.toLowerCase();
        return hay.includes(t);
      });
  }, [search, tab]);

  const openModal = () => {
    setHolidayName("");
    setHolidayDate("");
    setOpen(true);
  };

  const submit = () => {
    toast.message("Static UI", { description: "Holiday added (not wired yet)." });
    setOpen(false);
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
                placeholder="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Button
              className="h-11 rounded-xl w-fit bg-primary-color hover:bg-primary-color/90 text-white flex items-center gap-2"
              onClick={openModal}
            >
              <CirclePlus className="w-4 h-4" />
              Add New Holiday
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[240px]">Date</TableHead>
                  <TableHead className="w-[160px]">Day</TableHead>
                  <TableHead>Holiday Name</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r: HolidayRow) => (
                  <TableRow key={r.id} className="group">
                    <TableCell className="relative">
                      <span
                        className={`absolute left-0 top-0 h-full w-[3px] ${
                          tab === "upcoming" ? "bg-primary-color" : "bg-gray-200"
                        } opacity-0 group-hover:opacity-100`}
                      />
                      <div className="pl-3 text-gray-700 dark:text-gray-200">{r.dateLabel}</div>
                    </TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">{r.day}</TableCell>
                    <TableCell className="text-gray-700 dark:text-gray-200">{r.name}</TableCell>
                  </TableRow>
                ))}

                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
                      No holidays found.
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center gap-6 px-5 py-4">
            <button
              type="button"
              className={`flex items-center gap-2 text-sm font-medium ${
                tab === "upcoming" ? "text-gray-900" : "text-gray-500"
              }`}
              onClick={() => setTab("upcoming")}
            >
              <span className={`h-2 w-2 rounded-full ${tab === "upcoming" ? "bg-primary-color" : "bg-gray-300"}`} />
              Upcoming
            </button>
            <button
              type="button"
              className={`flex items-center gap-2 text-sm font-medium ${
                tab === "past" ? "text-gray-900" : "text-gray-500"
              }`}
              onClick={() => setTab("past")}
            >
              <span className={`h-2 w-2 rounded-full ${tab === "past" ? "bg-primary-color" : "bg-gray-300"}`} />
              Past Holidays
            </button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Holiday</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <Input
              className="h-11 rounded-xl"
              placeholder="Holiday Name"
              value={holidayName}
              onChange={(e) => setHolidayName(e.target.value)}
            />

            <div className="relative">
              <CalendarDays className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                className="h-11 rounded-xl pr-10"
                type="date"
                placeholder="Select Date"
                value={holidayDate}
                onChange={(e) => setHolidayDate(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" className="h-11 rounded-xl w-28" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button className="h-11 rounded-xl w-28 bg-primary-color hover:bg-primary-color/90 text-white" onClick={submit}>
                Add
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

