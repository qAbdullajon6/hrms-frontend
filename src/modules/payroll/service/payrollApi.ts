import $api from "@/http/api";

export interface PayrollRow {
  id: string;
  employeeId?: string | null;
  name: string;
  avatarUrl?: string | null;
  ctc: string;
  salaryPerMonth: string;
  deduction: string;
  status: "Completed" | "Pending";
}

export interface PayrollListResponse {
  items: PayrollRow[];
  pagination: { totalItems: number; totalPages: number; currentPage: number; itemsPerPage: number };
}

export async function getPayrollList(params: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<PayrollListResponse> {
  const res = await $api.get<PayrollListResponse>("/payroll", { params });
  return res.data;
}

export async function getPayrollById(id: string): Promise<PayrollRow> {
  const res = await $api.get<PayrollRow>(`/payroll/${id}`);
  return res.data;
}

export interface PayrollCreatePayload {
  employeeId?: string | null;
  name?: string;
  ctc: string;
  salaryPerMonth: string;
  deduction?: string;
  status?: "Completed" | "Pending";
}

export async function createPayroll(payload: PayrollCreatePayload): Promise<PayrollRow> {
  const res = await $api.post<PayrollRow>("/payroll", payload);
  return res.data;
}

export interface PayrollUpdatePayload {
  employeeId?: string | null;
  name?: string;
  ctc?: string;
  salaryPerMonth?: string;
  deduction?: string;
  status?: "Completed" | "Pending";
}

export async function updatePayroll(id: string, payload: PayrollUpdatePayload): Promise<PayrollRow> {
  const res = await $api.put<PayrollRow>(`/payroll/${id}`, payload);
  return res.data;
}

export async function deletePayroll(id: string): Promise<{ message: string }> {
  const res = await $api.delete<{ message: string }>(`/payroll/${id}`);
  return res.data;
}
