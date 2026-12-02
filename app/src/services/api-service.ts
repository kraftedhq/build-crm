import axios, { type AxiosResponse } from "axios";
import { backendUrl } from "@/config";
import { getAuthHeaders } from "@/lib/auth-headers";

interface RequestOptions {
  authenticated?: boolean;
  withCredentials?: boolean;
}

async function requestConfig(options: RequestOptions = {}, includeCsrfToken = false) {
  const headers: Record<string, string> = options.authenticated !== false ? getAuthHeaders() : {};

  if (includeCsrfToken) {
    const response = await axios.get<{ csrf_token: string }>(`${backendUrl}/csrf-token`, {
      withCredentials: true
    });
    headers["X-CSRF-Token"] = response.data.csrf_token;
  }

  return {
    headers,
    withCredentials: includeCsrfToken || options.withCredentials === true
  };
}

export function getApi<T = unknown>(url: string): Promise<AxiosResponse<T>> {
  return requestConfig().then((config) => axios.get<T>(`${backendUrl}/${url}`, config));
}

export async function postApi<T = unknown>(
  url: string,
  body: unknown,
  options?: RequestOptions
): Promise<AxiosResponse<T>> {
  return axios.post<T>(`${backendUrl}/${url}`, body, await requestConfig(options, true));
}

export async function patchApi<T = unknown>(url: string, body: unknown): Promise<AxiosResponse<T>> {
  return axios.patch<T>(`${backendUrl}/${url}`, body, await requestConfig({}, true));
}

export async function deleteApi(url: string): Promise<AxiosResponse<unknown>> {
  return axios.delete(`${backendUrl}/${url}`, await requestConfig({}, true));
}

export function toApiError(error: unknown, fallback = "An error occurred while processing your request.") {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    return new Error(typeof message === "string" ? message : fallback);
  }

  return error instanceof Error ? error : new Error(fallback);
}
