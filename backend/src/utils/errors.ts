/** Errore applicativo tradotto in risposta HTTP dal middleware degli errori. */
export class AppError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;
  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const notFound = (what = "Risorsa") => new AppError(404, "NOT_FOUND", `${what} non trovata`);
export const forbidden = (code = "FORBIDDEN", msg = "Operazione non consentita") => new AppError(403, code, msg);
export const badRequest = (code: string, msg: string, details?: unknown) => new AppError(400, code, msg, details);
