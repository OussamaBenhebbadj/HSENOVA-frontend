export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const TOKEN_KEY = "token";

/** Erreur renvoyée par l'API (message lisible + détails de validation éventuels) */
export class ApiError extends Error {
  status: number;
  errors?: string[];

  constructor(message: string, status: number, errors?: string[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

type QueryValue = string | number | boolean | null | undefined;

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, QueryValue>;
  /** false pour les routes publiques (login, inscription, invitation) */
  auth?: boolean;
}

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const url = new URL(`${API_URL}${path}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

/**
 * Appel générique à l'API backend.
 * - ajoute le token JWT
 * - lève une ApiError avec le message du backend
 * - redirige vers /login si la session a expiré (401)
 */
export async function apiRequest<T>(
  path: string,
  { method = "GET", body, query, auth = true }: RequestOptions = {}
): Promise<T> {
  const headers: Record<string, string> = {};

  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (auth) {
    const token = getToken();
    if (!token) {
      redirectToLogin();
      throw new ApiError("Utilisateur non connecté.", 401);
    }
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Impossible de joindre le serveur. Vérifiez que l'API est démarrée.", 0);
  }

  const data = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearToken();
      redirectToLogin();
    }
    throw new ApiError(
      data?.message || "Une erreur est survenue.",
      response.status,
      data?.errors
    );
  }

  return data as T;
}

function redirectToLogin() {
  if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
    window.location.href = "/login";
  }
}

/** Message affichable à partir d'une erreur inconnue */
export function errorMessage(err: unknown, fallback = "Une erreur est survenue."): string {
  if (err instanceof ApiError && err.errors?.length) {
    return `${err.message} ${err.errors.join(" ")}`;
  }
  return err instanceof Error ? err.message : fallback;
}

/* ------------------------------------------------------------------ */
/* Authentification                                                    */
/* ------------------------------------------------------------------ */

export interface SignupPayload {
  fullName: string;
  email: string;
  password: string;
  companyName: string;
  country: string;
  companySize: string;
  industry: string;
  agreeToTerms: boolean;
}

export function signup(data: SignupPayload) {
  return apiRequest<{ message: string }>("/auth/register", {
    method: "POST",
    body: data,
    auth: false,
  });
}

export interface LoginResponse {
  message: string;
  token: string;
  user: {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    companyId: number | null;
    role: string;
  };
}

export function login(data: { email: string; password: string }) {
  return apiRequest<LoginResponse>("/auth/login", {
    method: "POST",
    body: data,
    auth: false,
  });
}

export interface CurrentUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  companyId: number | null;
  companyName: string | null;
  role: string;
}

export async function getCurrentUser(): Promise<CurrentUser> {
  const data = await apiRequest<{ user: CurrentUser }>("/auth/me");
  return data.user;
}
