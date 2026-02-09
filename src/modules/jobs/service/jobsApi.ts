import $api from "@/http/api";

export type JobTag = { label: string; variant?: "default" | "secondary" };
export type JobStatus = "active" | "inactive" | "completed";

export interface JobCard {
  id: string;
  title: string;
  department: string;
  location: string;
  amountPerMonth: string;
  status?: JobStatus;
  tags: JobTag[];
}

export interface JobsListResponse {
  active: JobCard[];
  inactive: JobCard[];
  completed: JobCard[];
}

export async function getJobsList(search?: string): Promise<JobsListResponse> {
  const res = await $api.get<JobsListResponse>("/jobs", { params: search ? { search } : undefined });
  return res.data;
}

export async function createJob(data: {
  title: string;
  department: string;
  location: string;
  amountPerMonth: string;
  type?: "office" | "wfh";
}): Promise<JobCard> {
  const res = await $api.post<JobCard>("/jobs", data);
  return res.data;
}

export async function getJobById(id: string): Promise<JobCard> {
  const res = await $api.get<JobCard>(`/jobs/${id}`);
  return res.data;
}

export async function updateJob(
  id: string,
  data: { title?: string; department?: string; location?: string; amountPerMonth?: string; status?: JobStatus; tags?: JobTag[] }
): Promise<JobCard> {
  const res = await $api.put<JobCard>(`/jobs/${id}`, data);
  return res.data;
}

export async function deleteJob(id: string): Promise<{ message: string }> {
  const res = await $api.delete<{ message: string }>(`/jobs/${id}`);
  return res.data;
}
