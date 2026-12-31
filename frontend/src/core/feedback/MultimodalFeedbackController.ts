import type { GeofenceEvent } from "@geoheritage/types";
import type { ILocationObserver } from "../geo/GeolocationTracker";

export interface FeedbackPrefs {
  vibration: boolean;
  sound: boolean;
}

/**
 * Observer del GeolocationTracker
 *  su POI_ENTERED emette suono (Web Audio API) e vibrazione (Vibration API)
 */
export class MultimodalFeedbackController implements ILocationObserver {
  private ctx: AudioContext | null = null;
  private readonly prefs: () => FeedbackPrefs;

  constructor(prefs: () => FeedbackPrefs) {
    this.prefs = prefs;
  }

  onGeofenceEvent(event: GeofenceEvent) {
    if (event.type !== "POI_ENTERED") return;
    const { vibration, sound } = this.prefs();
    if (vibration) navigator.vibrate?.([120, 60, 120]);
    if (sound) void this.chime();
  }

  unlockAudio() {
    if (!this.ctx && typeof AudioContext !== "undefined") this.ctx = new AudioContext();
    void this.ctx?.resume();
  }

  async chime() {
    if (typeof AudioContext === "undefined") return;
    this.ctx ??= new AudioContext();
    const audio = this.ctx;
    if (audio.state === "suspended") await audio.resume().catch(() => undefined);
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(740, audio.currentTime);
    osc.frequency.setValueAtTime(988, audio.currentTime + 0.12);
    gain.gain.setValueAtTime(0.001, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.16, audio.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.36);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.36);
  }
}
