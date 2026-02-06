import $api from "@/http/api";

export interface LookupItem {
  id: string;
  name: string;
  isActive: boolean;
}

export async function getDepartments() {
  const res = await $api.get<{ items: LookupItem[] }>("/lookups/departments");
  return res.data.items;
}

export async function getOfficeLocations() {
  const res = await $api.get<{ items: LookupItem[] }>("/lookups/office-locations");
  return res.data.items;
}

