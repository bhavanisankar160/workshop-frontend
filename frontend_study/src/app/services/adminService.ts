import { api } from "./apiClient";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface DashboardStats {
  totalWorkshops: number;
  upcomingWorkshops: number;
  ongoingWorkshops: number;
  completedWorkshops: number;
  totalRegistrations: number;
  confirmedRegistrations: number;
  waitlistRegistrations: number;
  totalUsers: number;
}

export const adminService = {
  async getStats(): Promise<DashboardStats> {
    const res = await api.get<ApiResponse<DashboardStats>>("/admin/stats");
    return res.data;
  },
};
