import $api from "@/http/api";

export interface HolidayRow {
  id: string;
  dateLabel: string;
  day: string;
  name: string;
  bucket: "upcoming" | "past";
}

export async function getHolidays(bucket: "upcoming" | "past", search?: string): Promise<HolidayRow[]> {
  const res = await $api.get<HolidayRow[]>("/holidays", { params: { bucket, search } });
  return res.data;
}

/** Barcha ta'tillarni olish (o'tgan + kelgusi, sana bo'yicha tartiblangan) */
export async function getHolidaysAll(search?: string): Promise<HolidayRow[]> {
  const [past, upcoming] = await Promise.all([
    getHolidays("past", search),
    getHolidays("upcoming", search),
  ]);
  return [...past, ...upcoming];
}

export async function createHoliday(data: { name: string; date: string }): Promise<HolidayRow> {
  const res = await $api.post<HolidayRow>("/holidays", data);
  return res.data;
}
