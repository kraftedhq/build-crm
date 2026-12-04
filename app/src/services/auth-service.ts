import { getApi, postApi, toApiError } from "@/services/api-service";

export interface LoginResponse {
  token: string;
  userNumber: string;
  role: string;
}

interface ApiLoginResponse {
  token: string;
  user: {
    id: string;
    role_name: string;
  };
}

export async function loginWithCredentials(email: string, password: string): Promise<LoginResponse> {
  try {
    const response = await postApi<ApiLoginResponse>(
      "auth/connect/email",
      { email, password },
      {
        authenticated: false,
        withCredentials: true
      }
    );
    const { token, user } = response.data;
    if (!token || !user?.id || !user.role_name) {
      throw new Error("Login response is missing required account details.");
    }

    return { token, userNumber: user.id, role: user.role_name };
  } catch (error) {
    throw toApiError(error, "Login failed. Please try again.");
  }
}

export async function validateSession(): Promise<unknown> {
  const response = await getApi("auth/account/me");
  return response.data;
}
