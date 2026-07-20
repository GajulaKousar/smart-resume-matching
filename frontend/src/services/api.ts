import axios from "axios";
export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";
export const api = axios.create({
  baseURL: BASE_URL,
});
const TOKEN_KEY = "auth_token";
const USER_KEY = "user";
export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};
api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      tokenStorage.clear();
      localStorage.removeItem(USER_KEY);
    }
    return Promise.reject(error);
  },
);
export const askCareerCoach = async (message: string, resumeId?: string) => {
  const response = await api.post("/api/career-coach-chat", {
    message,
    resumeId: resumeId || null,
  });
  return response.data;
};
