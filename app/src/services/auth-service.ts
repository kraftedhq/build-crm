import { postApi, toApiError } from "@/services/api-service";

export interface LoginResponse {
  token: string;
  userNumber: string;
  role: string;
}

export async function loginWithCredentials(email: string, password: string): Promise<LoginResponse> {
  try {
    const response = await postApi<LoginResponse>(
      "auth/login",
      { email, password },
      {
        authenticated: false,
        withCredentials: true
      }
    );
    return response.data;
  } catch (error) {
    throw toApiError(error, "Login failed. Please try again.");
  }
}
