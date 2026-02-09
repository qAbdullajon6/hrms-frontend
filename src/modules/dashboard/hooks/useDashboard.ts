import { useQuery } from "@tanstack/react-query";
import {
  getDashboardStats,
  getAttendanceOverview,
  getRecentAttendance,
  getSchedule,
} from "../service/dashboardApi";
import type {
  DashboardStats,
  AttendanceData,
  RecentAttendance,
  ScheduleResponse,
} from "../service/dashboardApi";

export const useDashboardStats = () => {
  return useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: getDashboardStats,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  });
};

export const useAttendanceOverview = () => {
  return useQuery<AttendanceData[]>({
    queryKey: ['attendance-overview'],
    queryFn: getAttendanceOverview,
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
  });
};

export const useRecentAttendance = () => {
  return useQuery<RecentAttendance[]>({
    queryKey: ['recent-attendance'],
    queryFn: getRecentAttendance,
    staleTime: 2 * 60 * 1000,
    refetchInterval: 2 * 60 * 1000,
  });
};

export const useSchedule = (month: number, year: number) => {
  return useQuery<ScheduleResponse>({
    queryKey: ['dashboard-schedule', month, year],
    queryFn: () => getSchedule(month, year),
    staleTime: 2 * 60 * 1000,
  });
};