import type { GeofenceState } from "@geoheritage/types";

/**
 * Macchina a stati finiti con isteresi
 *   S_t = 1 (ACTIVE)   se d_t < T_enter
 *   S_t = 0 (INACTIVE) se d_t > T_exit
 *   S_t = S_{t-1}      se T_enter <= d_t <= T_exit  (zona BUFFER)
 * Filtra il jitter GNSS evitando ingressi/uscite spurie.
 */
export class GeofenceFSM {
  private active = false;
  private zone: GeofenceState = "INACTIVE";
  private readonly enter: number;
  private readonly exit: number;

  constructor(enterMeters: number, exitMeters: number) {
    if (exitMeters <= enterMeters) throw new Error("T_exit deve essere maggiore di T_enter");
    this.enter = enterMeters;
    this.exit = exitMeters;
  }

  /** Restituisce la transizione avvenuta (se c'è) dato il nuovo campione di distanza. */
  next(distance: number): "ENTERED" | "EXITED" | null {
    const was = this.active;
    if (distance < this.enter) {
      this.active = true;
      this.zone = "ACTIVE";
    } else if (distance > this.exit) {
      this.active = false;
      this.zone = "INACTIVE";
    } else {
      this.zone = "BUFFER"; // mantiene S_{t-1}
    }
    if (!was && this.active) return "ENTERED";
    if (was && !this.active) return "EXITED";
    return null;
  }

  get isActive() {
    return this.active;
  }
  get state(): GeofenceState {
    return this.zone;
  }
  reset() {
    this.active = false;
    this.zone = "INACTIVE";
  }
}
