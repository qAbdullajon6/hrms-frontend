import $api from "@/http/api";

// NOTE: This module matches the 4-step V2 flow backend:
// - POST /api/employees (multipart/form-data)
// - GET  /api/employees
// - GET  /api/employees/check-employee-id

export type V2Employee = any;

export interface EmployeesListResponse {
  employees: V2Employee[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    itemsPerPage: number;
  };
}

export async function employeeCreate(formData: FormData) {
  const res = await $api.post("/employees", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function employeeList(
  params: {
    page?: number;
    limit?: number;
    search?: string;
    departmentIds?: string;
    workMode?: "office" | "remote";
    roles?: string;
  } = {}
) {
  const res = await $api.get<EmployeesListResponse>("/employees", { params });
  return res.data;
}

export async function employeeCheckEmployeeId(employeeId: string, excludeEmployeeId?: string) {
  const res = await $api.get("/employees/check-employee-id", {
    params: {
      employeeId,
      ...(excludeEmployeeId ? { excludeEmployeeId } : {}),
    },
  });
  return res.data as { employeeId: string; available: boolean };
}

export async function employeeInvite(employeeId: string) {
  const res = await $api.post(`/employees/${employeeId}/invite`);
  return res.data;
}

export async function employeeGetById(employeeId: string) {
  const res = await $api.get(`/employees/${employeeId}`);
  return res.data as V2Employee;
}

export async function employeeUpdate(employeeId: string, formData: FormData) {
  const res = await $api.put(`/employees/${employeeId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function employeeDelete(employeeId: string) {
  const res = await $api.delete(`/employees/${employeeId}`);
  return res.data;
}

// Employee details tabs: real data from backend
export type EmployeeAttendanceRow = {
  id: string;
  date: string;
  checkIn: string;
  checkOut: string;
  break: string;
  hours: string;
  status: string;
};

export type EmployeeLeaveRow = {
  id: string;
  date: string;
  duration: string;
  days: string;
  manager: string;
  status: string;
};

export type EmployeeProjectRow = {
  no: number;
  id: string;
  name: string;
  start: string;
  finish: string;
  status: string;
};

export async function getEmployeeAttendance(employeeId: string, params?: { limit?: number }) {
  const res = await $api.get<{ items: EmployeeAttendanceRow[] }>(`/employees/${employeeId}/attendance`, { params });
  return res.data;
}

export async function getEmployeeLeaves(employeeId: string, params?: { limit?: number }) {
  const res = await $api.get<{ items: EmployeeLeaveRow[] }>(`/employees/${employeeId}/leaves`, { params });
  return res.data;
}

export async function getEmployeeProjects(employeeId: string) {
  const res = await $api.get<{ items: EmployeeProjectRow[] }>(`/employees/${employeeId}/projects`);
  return res.data;
}