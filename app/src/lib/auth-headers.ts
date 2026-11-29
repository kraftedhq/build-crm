const COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

export function getCookie(name: string): string | null {
  const prefix = `${encodeURIComponent(name)}=`;
  const entry = document.cookie
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(prefix));

  if (!entry) return null;

  const value = entry.slice(prefix.length);
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function setCookie(name: string, value: string) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
}

export function removeCookie(name: string) {
  document.cookie = `${encodeURIComponent(name)}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export function getAuthHeaders() {
  const token = getCookie("token");
  const userNumber = getCookie("userNumber");
  const userRole = getCookie("userRole");

  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(userNumber ? { "User-Number": userNumber } : {}),
    ...(userRole ? { "User-Role": userRole } : {})
  };
}
