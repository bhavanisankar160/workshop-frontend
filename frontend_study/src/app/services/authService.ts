import { api, setToken, setUser, removeToken, removeUser } from "./apiClient";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  token: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const authService = {
  async login(email: string, password: string): Promise<AuthUser> {
    const res = await api.post<ApiResponse<AuthUser>>("/auth/login", {
      email,
      password,
    });
    setToken(res.data.token);
    setUser(res.data);
    return res.data;
  },

  async register(
    name: string,
    email: string,
    password: string
  ): Promise<AuthUser> {
    const res = await api.post<ApiResponse<AuthUser>>("/auth/register", {
      name,
      email,
      password,
    });
    setToken(res.data.token);
    setUser(res.data);
    return res.data;
  },

  logout() {
    removeToken();
    removeUser();
  },
};
