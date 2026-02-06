import $api from "@/http/api";

export interface DashboardStats {
  totalEmployees: {
    value: number;
    change: string;
    trend: string;
  };
  totalApplicants: {
    value: number;
    change: string;
    trend: string;
  };
  todayAttendance: {
    value: number;
    change: string;
    trend: string;
  };
  totalProjects: {
    value: number;
    change: string;
    trend: string;
  };
}

export interface AttendanceData {
  day: string;
  present: number;
  late: number;
  absent: number;
}

export interface RecentAttendance {
  name: string;
  designation: string;
  type: string;
  checkIn: string;
  status: string;
}

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await $api.get('/dashboard/stats');
  return response.data;
};

export const getAttendanceOverview = async (): Promise<AttendanceData[]> => {
  const response = await $api.get('/dashboard/attendance-overview');
  return response.data;
};

export const getRecentAttendance = async (): Promise<RecentAttendance[]> => {
  const response = await $api.get('/dashboard/recent-attendance');
  return response.data;
};