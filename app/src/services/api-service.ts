import axios, { type AxiosResponse } from "axios";
import { backendUrl } from "@/config";
import { getAuthHeaders } from "@/lib/auth-headers";

interface RequestOptions {
  authenticated?: boolean;
  withCredentials?: boolean;
}

function requestConfig(options: RequestOptions = {}) {
  return {
    ...(options.authenticated !== false ? { headers: getAuthHeaders() } : {}),
    ...(options.withCredentials ? { withCredentials: true } : {})
  };
}

export function getApi<T = unknown>(url: string): Promise<AxiosResponse<T>> {
  return axios.get<T>(`${backendUrl}/${url}`, requestConfig());
}

export function postApi<T = unknown>(url: string, body: unknown, options?: RequestOptions): Promise<AxiosResponse<T>> {
  return axios.post<T>(`${backendUrl}/${url}`, body, requestConfig(options));
}

export function patchApi<T = unknown>(url: string, body: unknown): Promise<AxiosResponse<T>> {
  return axios.patch<T>(`${backendUrl}/${url}`, body, requestConfig());
}

export function deleteApi(url: string): Promise<AxiosResponse<unknown>> {
  return axios.delete(`${backendUrl}/${url}`, requestConfig());
}

export function toApiError(error: unknown, fallback = "An error occurred while processing your request.") {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    return new Error(typeof message === "string" ? message : fallback);
  }

  return error instanceof Error ? error : new Error(fallback);
}
