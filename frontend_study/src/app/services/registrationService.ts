import { api } from "./apiClient";
import { Registration } from "../App";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface BackendRegistration {
  id: string;
  workshopId: string;
  userId: string;
  userName: string;
  userEmail: string;
  registeredAt: string;
  status: "confirmed" | "waitlist" | "cancelled";
}

function toFrontend(r: BackendRegistration): Registration {
  return {
    id: r.id,
    workshopId: r.workshopId,
    userId: r.userId,
    userName: r.userName,
    userEmail: r.userEmail,
    registeredAt: r.registeredAt,
    status: r.status,
  };
}

export const registrationService = {
  async register(workshopId: string): Promise<Registration> {
    const res = await api.post<ApiResponse<BackendRegistration>>(
      `/registrations/workshop/${workshopId}`,
      {}
    );
    return toFrontend(res.data);
  },

  async cancel(workshopId: string): Promise<void> {
    await api.delete(`/registrations/workshop/${workshopId}`);
  },

  async getMyRegistrations(): Promise<Registration[]> {
    const res =
      await api.get<ApiResponse<BackendRegistration[]>>("/registrations/me");
    return res.data.map(toFrontend);
  },

  async getAllRegistrations(): Promise<Registration[]> {
    const res =
      await api.get<ApiResponse<BackendRegistration[]>>("/registrations");
    return res.data.map(toFrontend);
  },

  async getByWorkshop(workshopId: string): Promise<Registration[]> {
    const res = await api.get<ApiResponse<BackendRegistration[]>>(
      `/registrations/workshop/${workshopId}`
    );
    return res.data.map(toFrontend);
  },
};
