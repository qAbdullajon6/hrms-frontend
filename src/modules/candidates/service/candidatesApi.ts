import $api from "@/http/api";

export type CandidateStatus = "Selected" | "In Process" | "Rejected";

export interface CandidateRow {
  id: string;
  name: string;
  avatarUrl?: string;
  appliedFor: string;
  appliedDate: string;
  email: string;
  mobile: string;
  status: CandidateStatus;
}

export interface CandidatesListResponse {
  items: CandidateRow[];
  pagination: { totalItems: number; totalPages: number; currentPage: number; itemsPerPage: number };
}

export async function getCandidatesList(params: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<CandidatesListResponse> {
  const res = await $api.get<CandidatesListResponse>("/candidates", { params });
  return res.data;
}

export type CreateCandidateBody = {
  name: string;
  appliedFor: string;
  appliedDate: string;
  email: string;
  mobile?: string;
  status?: CandidateStatus;
};

export async function createCandidate(body: CreateCandidateBody): Promise<CandidateRow> {
  const res = await $api.post<CandidateRow>("/candidates", body);
  return res.data;
}

export async function updateCandidate(
  id: string,
  payload: Partial<CreateCandidateBody>
): Promise<CandidateRow> {
  const res = await $api.put<CandidateRow>(`/candidates/${id}`, payload);
  return res.data;
}

export async function deleteCandidate(id: string): Promise<{ message: string }> {
  const res = await $api.delete<{ message: string }>(`/candidates/${id}`);
  return res.data;
}
