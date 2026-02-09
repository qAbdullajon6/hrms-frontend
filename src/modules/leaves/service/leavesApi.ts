import $api from "@/http/api";

export type LeaveStatus = "Pending" | "Approved" | "Rejected";
export type LeaveType = "Casual Leave" | "Sick Leave" | "Paid Leave" | "Unpaid Leave";

export interface LeaveRow {
  id: string;
  employeeName: string;
  avatarUrl?: string;
  leaveType: LeaveType;
  from: string;
  to: string;
  days: string;
  manager: string;
  status: LeaveStatus;
  reason?: string;
}

export interface LeavesListResponse {
  items: LeaveRow[];
  pagination: { totalItems: number; totalPages: number; currentPage: number; itemsPerPage: number };
}

export async function getLeavesList(params: {
  page?: number;
  limit?: number;
  status?: LeaveStatus | "";
  search?: string;
}): Promise<LeavesListResponse> {
  const res = await $api.get<LeavesListResponse>("/leaves", { params });
  return res.data;
}

export async function applyLeave(data: {
  leaveType: LeaveType;
  from: string;
  to: string;
  reason?: string;
  employeeName?: string;
  manager?: string;
}): Promise<LeaveRow> {
  const res = await $api.post<LeaveRow>("/leaves", data);
  return res.data;
}

export async function cancelLeave(id: string): Promise<void> {
  await $api.delete(`/leaves/${id}`);
}
