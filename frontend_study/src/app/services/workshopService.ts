import { api } from "./apiClient";
import { Workshop, Material } from "../App";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ── Types matching Spring Boot responses ─────────────────────
interface BackendWorkshop {
  id: string;
  title: string;
  description: string;
  instructor: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  duration: string;
  schedule: { date: string; time: string };
  maxParticipants: number;
  currentParticipants: number;
  status: "upcoming" | "ongoing" | "completed";
  imageUrl: string;
  materials?: BackendMaterial[];
}

interface BackendMaterial {
  id: string;
  name: string;
  type: "pdf" | "video" | "link" | "document";
  url: string;
  uploadedAt: string;
  workshopId: string;
}

// ── Mappers ───────────────────────────────────────────────────
function toFrontendWorkshop(w: BackendWorkshop): Workshop {
  return {
    id: w.id,
    title: w.title,
    description: w.description,
    instructor: w.instructor,
    category: w.category,
    level: w.level,
    duration: w.duration,
    schedule: w.schedule,
    maxParticipants: w.maxParticipants,
    currentParticipants: w.currentParticipants,
    status: w.status,
    imageUrl: w.imageUrl,
    materials: (w.materials || []).map(toFrontendMaterial),
  };
}

function toFrontendMaterial(m: BackendMaterial): Material {
  return {
    id: m.id,
    name: m.name,
    type: m.type,
    url: m.url,
    uploadedAt: m.uploadedAt,
  };
}

export const workshopService = {
  async getAll(params?: {
    search?: string;
    category?: string;
    level?: string;
    status?: string;
  }): Promise<Workshop[]> {
    const query = new URLSearchParams();
    if (params?.search) query.set("search", params.search);
    if (params?.category && params.category !== "all")
      query.set("category", params.category);
    if (params?.level && params.level !== "all")
      query.set("level", params.level);
    if (params?.status && params.status !== "all")
      query.set("status", params.status);
    const qs = query.toString() ? `?${query.toString()}` : "";
    const res =
      await api.get<ApiResponse<BackendWorkshop[]>>(`/workshops${qs}`);
    return res.data.map(toFrontendWorkshop);
  },

  async getById(id: string): Promise<Workshop> {
    const res = await api.get<ApiResponse<BackendWorkshop>>(`/workshops/${id}`);
    return toFrontendWorkshop(res.data);
  },

  async create(
    workshop: Omit<Workshop, "id" | "currentParticipants">
  ): Promise<Workshop> {
    const res = await api.post<ApiResponse<BackendWorkshop>>("/workshops", {
      title: workshop.title,
      description: workshop.description,
      instructor: workshop.instructor,
      category: workshop.category,
      level: workshop.level,
      duration: workshop.duration,
      schedule: workshop.schedule,
      maxParticipants: workshop.maxParticipants,
      status: workshop.status,
      imageUrl: workshop.imageUrl,
    });
    return toFrontendWorkshop(res.data);
  },

  async update(id: string, updates: Partial<Workshop>): Promise<Workshop> {
    // Need the full object for PUT — fetch then merge
    const existing = await workshopService.getById(id);
    const merged = { ...existing, ...updates };
    const res = await api.put<ApiResponse<BackendWorkshop>>(`/workshops/${id}`, {
      title: merged.title,
      description: merged.description,
      instructor: merged.instructor,
      category: merged.category,
      level: merged.level,
      duration: merged.duration,
      schedule: merged.schedule,
      maxParticipants: merged.maxParticipants,
      status: merged.status,
      imageUrl: merged.imageUrl,
    });
    return toFrontendWorkshop(res.data);
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/workshops/${id}`);
  },
};
