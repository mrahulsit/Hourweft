import type {
  AuthUser,
  DashboardStats,
  MonthEntriesResponse,
  ThemePreference,
  UserSettings,
  WorkEntry,
} from "./constants";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const TOKEN_KEY = "worklog_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export const AUTH_CHANGED_EVENT = "worklog:auth-changed";

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function getAuthHeader(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...getAuthHeader(),
    ...(options.headers as Record<string, string>),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 401) {
    clearToken();
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/login";
    }
    throw new ApiError("Unauthorized", 401);
  }

  if (!res.ok) {
    let message = "Something went wrong";
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      /* ignore parse errors */
    }
    throw new ApiError(message, res.status);
  }

  const contentType = res.headers.get("Content-Type") || "";
  if (contentType.includes("application/json")) {
    return (await res.json()) as T;
  }
  return res.text() as unknown as T;
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ token: string; user: AuthUser }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    register: (data: {
      email: string;
      password: string;
      name?: string;
      image?: string;
      securityQuestion: string;
      securityAnswer: string;
    }) =>
      request<{ token: string; user: AuthUser }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    forgotPassword: (email: string) =>
      request<{ question: string }>("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      }),
    verifySecurityAnswer: (email: string, answer: string) =>
      request<{ resetToken: string }>("/api/auth/forgot-password/verify", {
        method: "POST",
        body: JSON.stringify({ email, answer }),
      }),
    resetPassword: (email: string, resetToken: string, password: string) =>
      request<{ success: boolean }>("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ email, resetToken, password }),
      }),
    updateAvatar: (image: string | null) =>
      request<{ success: boolean; image: string | null }>("/api/auth/avatar", {
        method: "PUT",
        body: JSON.stringify({ image }),
      }),
    updateProfile: (data: { name?: string; image?: string | null }) =>
      request<{ user: AuthUser }>("/api/auth/me", {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    changePassword: (currentPassword: string, newPassword: string) =>
      request<{ success: boolean }>("/api/auth/password", {
        method: "PUT",
        body: JSON.stringify({ currentPassword, newPassword }),
      }),
    me: () => request<{ user: AuthUser }>("/api/auth/me"),
  },
  entries: {
    list: (month: number, year: number) =>
      request<MonthEntriesResponse>(`/api/entries?month=${month}&year=${year}`),
    today: () => request<MonthEntriesResponse>("/api/entries/today"),
    create: (data: Partial<WorkEntry> & { workDate: string; project: string; description: string; hours: number }) =>
      request<{ entry: WorkEntry }>("/api/entries", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<WorkEntry>) =>
      request<{ entry: WorkEntry }>(`/api/entries/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    remove: (id: string) =>
      request<{ success: boolean }>(`/api/entries/${id}`, { method: "DELETE" }),
    duplicate: (id: string) =>
      request<{ entry: WorkEntry }>(`/api/entries/${id}/duplicate`, { method: "POST" }),
  },
  projects: {
    list: (q?: string) =>
      request<{ projects: string[] }>(
        `/api/projects${q ? `?q=${encodeURIComponent(q)}` : ""}`
      ),
  },
  dashboard: {
    get: (month: number, year: number) =>
      request<DashboardStats>(`/api/dashboard?month=${month}&year=${year}`),
  },
  settings: {
    get: () =>
      request<{ settings: UserSettings; timezones: string[] }>("/api/settings"),
    update: (data: Partial<UserSettings>) =>
      request<{ settings: UserSettings }>("/api/settings", {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    setTheme: (theme: ThemePreference) =>
      request<{ settings: UserSettings }>("/api/settings", {
        method: "PUT",
        body: JSON.stringify({ theme }),
      }),
  },
  import: {
    parse: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`${API_BASE}/api/import/parse`, {
        method: "POST",
        headers: getAuthHeader(),
        body: formData,
      });
      if (!res.ok) {
        let message = "Failed to parse file";
        try {
          const data = await res.json();
          if (data?.error) message = data.error;
        } catch {
          /* ignore */
        }
        throw new ApiError(message, res.status);
      }
      return res.json() as Promise<ImportParseResponse>;
    },
    commit: (rows: ImportCommitRow[]) =>
      request<ImportCommitResponse>("/api/import/commit", {
        method: "POST",
        body: JSON.stringify({ rows }),
      }),
  },
};

export interface ImportParsedRow {
  workDate: string;
  description: string;
  hours: number | null;
  raw: string;
}

export interface ImportParseResponse {
  rows: ImportParsedRow[];
  detectedProject: string | null;
  warnings: string[];
}

export interface ImportCommitRow {
  workDate: string;
  project: string;
  category: string;
  description: string;
  hours: number;
}

export interface ImportCommitResponse {
  created: number;
  skippedDuplicates: number;
  errors: { index: number; error: string }[];
}
