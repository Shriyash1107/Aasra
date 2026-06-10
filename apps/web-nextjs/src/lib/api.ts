export class ApiError extends Error {
  public status?: number;
  public details?: unknown;

  constructor(message: string, status?: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:3000/api";

function getAccessToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("aasra_access_token");
}

type ApiFetchOptions = {
  method?: string;
  body?: string;
  headers?: Record<string, string>;
};

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const token = getAccessToken();

  const res = await fetch(`${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`, {
    method: options.method ?? "GET",
    headers: {
      ...(options.headers ?? {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      // Content-Type should NOT be set automatically for FormData.
      ...(typeof options.body === "string" ? { "Content-Type": "application/json" } : {}),
    },
    body: options.body,
  });

  const contentType = res.headers.get("content-type") ?? "";
  const data = contentType.includes("application/json")
    ? await res.json().catch(() => null)
    : await res.text().catch(() => null);

  if (!res.ok) {
    const message =
      (data && typeof data === "object" && "message" in data && typeof (data as any).message === "string" &&
        (data as any).message) ||
      (typeof data === "string" && data) ||
      `Request failed (${res.status})`;

    throw new ApiError(message, res.status, data);
  }

  return data as T;
}


