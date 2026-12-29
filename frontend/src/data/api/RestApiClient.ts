import type { ApiErrorBody } from "@geoheritage/types";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(
    message: string,
    status: number,
    code: string,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export class RestApiClient {
  private token: string | null =
    typeof sessionStorage === "undefined"
      ? null
      : sessionStorage.getItem("geoheritage:ente-token");

  setToken(token: string | null) {
    this.token = token;
    if (typeof sessionStorage !== "undefined") {
      if (token) sessionStorage.setItem("geoheritage:ente-token", token);
      else sessionStorage.removeItem("geoheritage:ente-token");
    }
  }

  async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const isForm = body instanceof FormData;
    let response: Response;
    try {
      response = await fetch(`/api${path}`, {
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
      throw new ApiError(
        "Sei offline o il server non risponde.",
        0,
        "NETWORK",
      );
    }

    if (response.status === 204) return undefined as T;
    const payload = (await response.json().catch(() => null)) as
      | T
      | ApiErrorBody
      | null;
    if (!response.ok) {
      const error = (payload as ApiErrorBody | null)?.error;
      if (response.status === 401) this.setToken(null);
      throw new ApiError(
        error?.message ?? "Errore del server.",
        response.status,
        error?.code ?? `HTTP_${response.status}`,
      );
    }
    if (payload === null) {
      throw new ApiError("Risposta non valida dal server.", response.status, "INVALID_RESPONSE");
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
