
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type AuthUser = {
  id: number;
  name?: string;
  email: string;
  phone?: string;
  description?: string | null;
  role: "usuario" | "administrador";
};

const API_URL = process.env.WAYPET_API_URL?.replace(/\/$/, "");
const API_TIMEOUT_MS = 90_000;

export const AUTH_COOKIE_NAME = "waypet_token";

export const AUTH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 15 * 60,
};

export async function getToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_COOKIE_NAME)?.value ?? null;
}

export async function requireToken(): Promise<string> {
  const token = await getToken();

  if (!token) {
    redirect("/login");
  }

  return token;
}

function getApiUrl(path: string): string {
  if (!API_URL) {
    throw new Error("WAYPET_API_URL no está configurada");
  }

  return `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

// Limita a 90 segundos la espera de una respuesta del backend.
async function fetchWithTimeout(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const timeoutSignal = AbortSignal.timeout(API_TIMEOUT_MS);

  const signal = options.signal
    ? AbortSignal.any([options.signal, timeoutSignal])
    : timeoutSignal;

  try {
    return await fetch(url, {
      ...options,
      signal,
    });
  } catch (error) {
    if (timeoutSignal.aborted) {
      throw new Error(
        "El servidor está tardando demasiado en responder. Inténtalo nuevamente en un momento."
      );
    }

    throw error;
  }
}

export async function apiFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = await requireToken();

  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetchWithTimeout(getApiUrl(path), {
    ...options,
    headers,
    cache: "no-store",
  });

  if (response.status === 401) {
    redirect("/login");
  }

  return response;
}

export async function apiFetchSafe(
  path: string,
  options: RequestInit = {}
): Promise<Response | null> {
  const token = await requireToken();

  let response: Response;

  try {
    const headers = new Headers(options.headers);
    headers.set("Authorization", `Bearer ${token}`);

    response = await fetchWithTimeout(getApiUrl(path), {
      ...options,
      headers,
      cache: "no-store",
    });
  } catch {
    return null;
  }

  if (response.status === 401) {
    redirect("/login");
  }

  return response;
}

export async function apiFetchOptional(
  path: string,
  options: RequestInit = {}
): Promise<Response | null> {
  const token = await getToken();

  if (!token || !API_URL) {
    return null;
  }

  try {
    const headers = new Headers(options.headers);
    headers.set("Authorization", `Bearer ${token}`);

    const response = await fetchWithTimeout(getApiUrl(path), {
      ...options,
      headers,
      cache: "no-store",
    });

    if (response.status === 401) {
      return null;
    }

    return response;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const response = await apiFetchOptional("/auth/me");

    if (!response || !response.ok) {
      return null;
    }

    return (await response.json()) as AuthUser;
  } catch {
    return null;
  }
}
