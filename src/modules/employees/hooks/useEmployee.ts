import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { employeeCreate, employeeDelete, employeeGetById, employeeList, employeeUpdate } from "../service/employeeApi";
import type { EmployeesListResponse } from "../service/employeeApi";

export const useEmployeesList = (
  params: {
    page?: number;
    limit?: number;
    search?: string;
    departmentIds?: string;
    workMode?: "office" | "remote";
    roles?: string;
  } = {}
) => {
  return useQuery<EmployeesListResponse>({
    queryKey: ["employees-v2", params],
    queryFn: () => employeeList(params),
    staleTime: 30_000,
  });
};

// Used by StepFour (final submit)
export const useEmployeeCreate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: employeeCreate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees-v2"] });
    },
  });
};

export const useEmployeeById = (id: string) => {
  return useQuery({
    queryKey: ["employee-v2", id],
    queryFn: () => employeeGetById(id),
    enabled: !!id,
    staleTime: 30_000,
  });
};

export const useUpdateEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ employeeId, formData }: { employeeId: string; formData: FormData }) => employeeUpdate(employeeId, formData),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["employees-v2"] });
      queryClient.invalidateQueries({ queryKey: ["employee-v2", vars.employeeId] });
    },
  });
};

export const useDeleteEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (employeeId: string) => employeeDelete(employeeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees-v2"] });
    },
  });
};