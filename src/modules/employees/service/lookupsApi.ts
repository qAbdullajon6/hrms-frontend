import $api from "@/http/api";

export interface LookupItem {
  id: string;
  name: string;
  isActive: boolean;
}

export interface DepartmentMember {
  id: string;
  name: string;
  role: string;
  email?: string;
  avatarUrl?: string;
  employeeId?: string;
  employeeType?: string;
  status?: string;
}

export interface DepartmentWithMembers {
  key: string;
  id: string;
  name: string;
  membersCount: number;
  members: DepartmentMember[];
}

export async function getDepartments() {
  const res = await $api.get<{ items: LookupItem[] }>("/lookups/departments");
  return res.data.items;
}

export async function getDepartmentsWithMembers(search?: string): Promise<DepartmentWithMembers[]> {
  const res = await $api.get<{ items: DepartmentWithMembers[] }>("/lookups/departments/with-members", {
    params: search ? { search } : undefined,
  });
  return res.data.items;
}

export async function getDepartmentById(id: string): Promise<DepartmentWithMembers> {
  const res = await $api.get<DepartmentWithMembers>(`/lookups/departments/${id}`);
  return res.data;
}

export async function getOfficeLocations() {
  const res = await $api.get<{ items: LookupItem[] }>("/lookups/office-locations");
  return res.data.items;
}

