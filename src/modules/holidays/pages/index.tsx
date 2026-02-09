import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, CirclePlus, Search } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePageHeader } from "@/layout/page-header";
import { useProfile } from "@/modules/auth/hooks/useAuth";
import { canManageHolidays } from "@/config/roles";

import { getHolidays, getHolidaysAll, createHoliday, type HolidayRow } from "../service/holidaysApi";

type TabValue = "all" | "upcoming" | "past";

export default function HolidaysPage() {
  const { setHeader } = usePageHeader();
  const { data: profile } = useProfile();
  const canManage = canManageHolidays(profile?.role);

  useEffect(() => {
    setHeader({ title: "Ta'tillar", subtitle: "Barcha bayramlar ro'yxati" });
    return () => setHeader(null);
  }, [setHeader]);

  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<TabValue>("upcoming");
  const [open, setOpen] = useState(false);

  const [holidayName, setHolidayName] = useState("");
  const [holidayDate, setHolidayDate] = useState("");
  const queryClient = useQueryClient();

  const { data: rows = [], isLoading, isError } = useQuery({
    queryKey: ["holidays", tab, search],
    queryFn: () =>
      tab === "all"
        ? getHolidaysAll(search.trim() || undefined)
        : getHolidays(tab, search.trim() || undefined),
  });

  const createMutation = useMutation({
    mutationFn: (body: { name: string; date: string }) => createHoliday(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["holidays"] });
      setOpen(false);
      setHolidayName("");
      setHolidayDate("");
      toast.success("Bayram qo‘shildi.");
    },
    onError: (e: unknown) => {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || "Bayram qo‘shilmadi.");
    },
  });

  const openModal = () => {
    setHolidayName("");
    setHolidayDate("");
    setOpen(true);
  };

  const submit = () => {
    if (!holidayName.trim() || !holidayDate) {
      toast.error("Nom va sana to‘ldirilishi shart.");
      return;
    }
    createMutation.mutate({ name: holidayName.trim(), date: holidayDate });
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
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {canManage && (
              <Button
                className="h-11 rounded-xl w-fit bg-primary-color hover:bg-primary-color/90 text-white flex items-center gap-2"
                onClick={openModal}
              >
                <CirclePlus className="w-4 h-4" />
                Yangi bayram qo'shish
              </Button>
            )}
          </div>
        </CardContent>

        <CardContent className="px-6 pb-6 pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[240px]">Sana</TableHead>
                  <TableHead className="w-[160px]">Kun</TableHead>
                  <TableHead>Bayram nomi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={3} className="py-10 text-center text-sm text-muted-foreground">
                      Yuklanmoqda...
                    </TableCell>
                  </TableRow>
                ) : isError ? (
                  <TableRow>
                    <TableCell colSpan={3} className="py-10 text-center text-sm text-red-500">
                      Bayramlar yuklanmadi.
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((r: HolidayRow) => (
                    <TableRow key={r.id}>
                      <TableCell className="relative">
                        <span
                          className={`absolute left-0 top-0 h-full w-[3px] rounded-r ${
                            r.bucket === "upcoming" ? "bg-primary-color" : "bg-transparent"
                          }`}
                        />
                        <div className="pl-3 text-gray-700 dark:text-gray-200">{r.dateLabel}</div>
                      </TableCell>
                      <TableCell className="text-gray-600 dark:text-gray-300">{r.day}</TableCell>
                      <TableCell className="text-gray-700 dark:text-gray-200">{r.name}</TableCell>
                    </TableRow>
                  ))
                )}
                {!isLoading && !isError && rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="py-10 text-center text-sm text-muted-foreground">
                      Bayramlar topilmadi.
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          </div>

          {/* Filtr — pastda, avvalgidek: Barchasi, Kelgusi, O'tgan */}
          <div className="flex items-center gap-6 px-0 py-4">
            <button
              type="button"
              className={`flex items-center gap-2 text-sm font-medium ${
                tab === "all" ? "text-gray-900 dark:text-gray-100" : "text-gray-500 dark:text-gray-400"
              }`}
              onClick={() => setTab("all")}
            >
              <span className={`h-2 w-2 rounded-full ${tab === "all" ? "bg-primary-color" : "bg-gray-300 dark:bg-gray-600"}`} />
              Barchasi
            </button>
            <button
              type="button"
              className={`flex items-center gap-2 text-sm font-medium ${
                tab === "upcoming" ? "text-gray-900 dark:text-gray-100" : "text-gray-500 dark:text-gray-400"
              }`}
              onClick={() => setTab("upcoming")}
            >
              <span className={`h-2 w-2 rounded-full ${tab === "upcoming" ? "bg-primary-color" : "bg-gray-300 dark:bg-gray-600"}`} />
              Kelgusi
            </button>
            <button
              type="button"
              className={`flex items-center gap-2 text-sm font-medium ${
                tab === "past" ? "text-gray-900 dark:text-gray-100" : "text-gray-500 dark:text-gray-400"
              }`}
              onClick={() => setTab("past")}
            >
              <span className={`h-2 w-2 rounded-full ${tab === "past" ? "bg-primary-color" : "bg-gray-300 dark:bg-gray-600"}`} />
              O'tgan
            </button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Yangi bayram qo'shish</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <Input
              className="h-11 rounded-xl"
              placeholder="Bayram nomi"
              value={holidayName}
              onChange={(e) => setHolidayName(e.target.value)}
            />

            <div className="relative">
              <CalendarDays className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                className="h-11 rounded-xl pr-10"
                type="date"
                placeholder="Sanani tanlang"
                value={holidayDate}
                onChange={(e) => setHolidayDate(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" className="h-11 rounded-xl w-28" onClick={() => setOpen(false)}>
                Bekor qilish
              </Button>
              <Button className="h-11 rounded-xl w-28 bg-primary-color hover:bg-primary-color/90 text-white" onClick={submit}>
                Qo'shish
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

