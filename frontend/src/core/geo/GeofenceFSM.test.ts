import { describe, expect, it } from "vitest";
import { GeofenceFSM } from "./GeofenceFSM";

describe("GeofenceFSM (isteresi 20 m / 25 m)", () => {
  it("entra sotto T_enter ed esce solo sopra T_exit", () => {
    const fsm = new GeofenceFSM(20, 25);
    expect(fsm.next(40)).toBeNull();
    expect(fsm.next(19)).toBe("ENTERED");
    expect(fsm.state).toBe("ACTIVE");
    // jitter nella zona buffer: nessuna uscita spuria
    expect(fsm.next(23)).toBeNull();
    expect(fsm.state).toBe("BUFFER");
    expect(fsm.isActive).toBe(true);
    expect(fsm.next(26)).toBe("EXITED");
    expect(fsm.state).toBe("INACTIVE");
  });

  it("dalla zona buffer non entra se prima era fuori", () => {
    const fsm = new GeofenceFSM(20, 25);
    expect(fsm.next(22)).toBeNull();
    expect(fsm.isActive).toBe(false);
  });

  it("rifiuta soglie senza isteresi", () => {
    expect(() => new GeofenceFSM(25, 20)).toThrow();
  });
});
