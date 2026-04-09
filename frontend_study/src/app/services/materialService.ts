import { api } from "./apiClient";
import { Material } from "../App";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface BackendMaterial {
  id: string;
  name: string;
  type: "pdf" | "video" | "link" | "document";
  url: string;
  uploadedAt: string;
  workshopId: string;
}

export const materialService = {
  async addMaterial(
    workshopId: string,
    material: Omit<Material, "id" | "uploadedAt">
  ): Promise<Material> {
    const res = await api.post<ApiResponse<BackendMaterial>>(
      `/materials/workshop/${workshopId}`,
      {
        name: material.name,
        type: material.type,
        url: material.url,
      }
    );
    return {
      id: res.data.id,
      name: res.data.name,
      type: res.data.type,
      url: res.data.url,
      uploadedAt: res.data.uploadedAt,
    };
  },

  async deleteMaterial(materialId: string): Promise<void> {
    await api.delete(`/materials/${materialId}`);
  },

  async getByWorkshop(workshopId: string): Promise<Material[]> {
    const res = await api.get<ApiResponse<BackendMaterial[]>>(
      `/materials/workshop/${workshopId}`
    );
    return res.data.map((m) => ({
      id: m.id,
      name: m.name,
      type: m.type,
      url: m.url,
      uploadedAt: m.uploadedAt,
    }));
  },
};
