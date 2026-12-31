import type { ApiErrorBody } from "@geoheritage/types";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }

  get isNetwork() {
    return this.status === 0;
  }
}

export class RestApiClient {
  private token: string | null =
    typeof sessionStorage === "undefined"
      ? null
      : sessionStorage.getItem("geoheritage:ente-token");
  private onUnauthorized: (() => void) | null = null;
  private resolveBaseUrl: () => string;

  constructor(resolveBaseUrl: () => string = () => import.meta.env.VITE_DEV_API ?? "/api") {
    this.resolveBaseUrl = resolveBaseUrl;
  }

  setBaseUrlResolver(fn: () => string) {
    this.resolveBaseUrl = fn;
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof sessionStorage !== "undefined") {
      if (token) sessionStorage.setItem("geoheritage:ente-token", token);
      else sessionStorage.removeItem("geoheritage:ente-token");
    }
  }

  setUnauthorizedHandler(fn: () => void) {
    this.onUnauthorized = fn;
  }

  async request<T>(
    method: string,
    path: string,
    body?: unknown,
    init: RequestInit = {},
  ): Promise<T> {
    const base = this.resolveBaseUrl();
    const isForm = body instanceof FormData;
    let response: Response;
    try {
      response = await fetch(`${base}${path}`, {
        ...init,
        method,
        headers: {
          ...(isForm || body === undefined
            ? {}
            : { "content-type": "application/json" }),
          ...(this.token ? { authorization: `Bearer ${this.token}` } : {}),
        },
        body:
          body === undefined
            ? undefined
            : isForm
              ? body
              : JSON.stringify(body),
      });
    } catch {
      throw new ApiError("Sei offline o il server non risponde.", 0, "NETWORK");
    }

    if (response.status === 204) return undefined as T;
    const payload = (await response.json().catch(() => null)) as
      | T
      | ApiErrorBody
      | null;
    if (!response.ok) {
      const error = (payload as ApiErrorBody | null)?.error;
      if (response.status === 401) {
        this.setToken(null);
        this.onUnauthorized?.();
      }
      throw new ApiError(
        error?.message ?? "Errore del server.",
        response.status,
        error?.code ?? `HTTP_${response.status}`,
      );
    }
    if (payload === null) {
      throw new ApiError(
        "Risposta non valida dal server.",
        response.status,
        "INVALID_RESPONSE",
      );
    }
    return payload as T;
  }

  get<T>(path: string) {
    return this.request<T>("GET", path);
  }
  post<T>(path: string, body?: unknown) {
    return this.request<T>("POST", path, body ?? {});
  }
  put<T>(path: string, body: unknown) {
    return this.request<T>("PUT", path, body);
  }
  patch<T>(path: string, body: unknown) {
    return this.request<T>("PATCH", path, body);
  }
  delete<T>(path: string) {
    return this.request<T>("DELETE", path);
  }
}
