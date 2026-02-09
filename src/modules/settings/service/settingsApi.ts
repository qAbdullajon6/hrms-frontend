import $api from "@/http/api";

export interface WorkHours {
  startTime: string;
  endTime: string;
}

export async function getWorkHours(): Promise<WorkHours> {
  const res = await $api.get<WorkHours>("/settings/work-hours");
  return res.data;
}

export async function updateWorkHours(data: WorkHours): Promise<WorkHours> {
  const res = await $api.put<WorkHours>("/settings/work-hours", data);
  return res.data;
}
