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
  /** ISO date string when stats were computed (for "Update: ..." label) */
  lastUpdated?: string;
}

export interface AttendanceData {
  day: string;
  present: number;
  late: number;
  absent: number;
}

export interface RecentAttendance {
  employeeId: string | null;
  name: string;
  avatarUrl: string | null;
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

export interface ScheduleEventItem {
  time: string;
  title: string;
  subtitle: string | null;
}

export interface ScheduleDayItem {
  date: string;
  dateLabel: string;
  events: ScheduleEventItem[];
}

export interface ScheduleResponse {
  datesWithEvents: number[];
  eventsByDate: Record<string, ScheduleEventItem[]>;
  eventsList: ScheduleDayItem[];
}

export const getSchedule = async (month: number, year: number): Promise<ScheduleResponse> => {
  const response = await $api.get<ScheduleResponse>('/dashboard/schedule', {
    params: { month, year },
  });
  return response.data;
};