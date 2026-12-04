import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import type { ApiError, ApiResponse, AuthResponse } from "../types/api";

const baseURL = import.meta.env.VITE_API_URL || "/api/v1";

let accessToken: string | null = null;
let refreshPromise: Promise<AuthResponse> | null = null;

export const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 20000,
  headers: { "Content-Type": "application/json" },
});

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    const config = error.config as (AxiosRequestConfig & { _retried?: boolean }) | undefined;
    const url = config?.url ?? "";
    const isAuthCall = url.includes("/auth/login") || url.includes("/auth/refresh") || url.includes("/auth/logout");
    if (error.response?.status === 401 && config && !config._retried && !isAuthCall) {
      config._retried = true;
      try {
        const session = await refreshSession();
        config.headers = { ...(config.headers ?? {}), Authorization: `Bearer ${session.accessToken}` };
        return api.request(config);
      } catch {
        setAccessToken(null);
        window.dispatchEvent(new Event("auth:expired"));
      }
    }
    return Promise.reject(error);
  },
);

export async function refreshSession(): Promise<AuthResponse> {
  if (!refreshPromise) {
    refreshPromise = api
      .post<ApiResponse<AuthResponse>>("/auth/refresh")
      .then((response) => {
        setAccessToken(response.data.data.accessToken);
        return response.data.data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function loginRequest(email: string, password: string): Promise<AuthResponse> {
  const response = await api.post<ApiResponse<AuthResponse>>("/auth/login", { email, password });
  setAccessToken(response.data.data.accessToken);
  return response.data.data;
}

export async function logoutRequest(): Promise<void> {
  try {
    await api.post("/auth/logout");
  } finally {
    setAccessToken(null);
  }
}

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiError>(error)) {
    const data = error.response?.data;
    if (data?.message) {
      return data.message;
    }
    if (error.code === "ECONNABORTED") {
      return "The request timed out. Please check your connection and try again.";
    }
    if (!error.response) {
      return "Unable to reach the server. Please try again in a moment.";
    }
  }
  return "Something went wrong. Please try again.";
}

export function getFieldErrors(error: unknown): Record<string, string> {
  if (axios.isAxiosError<ApiError>(error) && error.response?.data?.fieldErrors) {
    return error.response.data.fieldErrors;
  }
  return {};
}
