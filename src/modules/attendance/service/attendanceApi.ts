import $api from "@/http/api";

export type AttendanceRow = {
  id: string;
  employeeId?: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  designation: string;
  type: "Office" | "Remote";
  checkInTime: string;
  status: "On Time" | "Late" | "Absent";
};

export interface AttendanceListResponse {
  items: AttendanceRow[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    itemsPerPage: number;
  };
}

export async function getAttendanceList(params: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<AttendanceListResponse> {
  const res = await $api.get<AttendanceListResponse>("/attendance", { params });
  return res.data;
}

// Current user's today attendance (for profile check-in/out)
export interface MyTodayAttendance {
  id: string;
  checkIn: string;
  checkInTime: string | null;
  checkOut: string | null;
  checkOutTime: string | null;
  status: string;
  breakStart: string | null;
  breakStartTime: string | null;
  breakEnd: string | null;
  breakEndTime: string | null;
  isOnBreak: boolean;
}

export interface MyTodayResponse {
  workHours: { startTime: string; endTime: string };
  attendance: MyTodayAttendance | null;
}

export async function getMyToday(): Promise<MyTodayResponse> {
  const res = await $api.get<MyTodayResponse>("/attendance/me/today");
  return res.data;
}

export async function checkIn(): Promise<{ attendance: MyTodayAttendance; workHours: { startTime: string; endTime: string } }> {
  const res = await $api.post("/attendance/me/check-in");
  return res.data;
}

export async function checkOut(params?: { confirmEarly?: boolean; checkOutTime?: string }): Promise<
  | { attendance: { checkOut: string; checkOutTime: string } }
  | { earlyLeaveWarning: true; message: string; workEndTime: string }
  | { confirmEndTime: true; message: string; workEndTime: string }
> {
  const body = typeof params === "object" ? { confirmEarly: params.confirmEarly, checkOutTime: params.checkOutTime } : { confirmEarly: params };
  const res = await $api.post("/attendance/me/check-out", body);
  return res.data;
}

export async function breakStart(): Promise<{ attendance: { breakStart: string; breakStartTime: string } }> {
  const res = await $api.post("/attendance/me/break-start");
  return res.data;
}

export async function breakEnd(): Promise<{ attendance: { breakEnd: string; breakEndTime: string } }> {
  const res = await $api.post("/attendance/me/break-end");
  return res.data;
}

export interface PendingCheckoutItem {
  id: string;
  date: string;
  checkInTime: string | null;
}

export async function getPendingCheckout(): Promise<{ items: PendingCheckoutItem[] }> {
  const res = await $api.get<{ items: PendingCheckoutItem[] }>("/attendance/me/pending-checkout");
  return res.data;
}

export async function setCheckOut(params: { date: string; time: string }): Promise<{ attendance: { checkOutTime: string } }> {
  const res = await $api.post("/attendance/me/set-check-out", params);
  return res.data;
}
