export type ArcadeSoundEffect =
  | "click"
  | "navigate"
  | "openModule"
  | "select"
  | "themeChange"
  | "langChange"
  | "fileSelect"
  | "upload"
  | "keygen"
  | "sign"
  | "download"
  | "verifyValid"
  | "verifyInvalid"
  | "error"
  | "notify";

export interface SoundSettings {
  enabled: boolean;
  masterVolume: number; // 0..1
  uiVolume: number; // 0..1
  operationVolume: number; // 0..1
  ambientEnabled: boolean; // OFF by default
  ambientVolume: number; // 0..1
}

export const DEFAULT_SOUND_SETTINGS: SoundSettings = {
  enabled: true,
  masterVolume: 0.65,
  uiVolume: 0.7,
  operationVolume: 0.8,
  ambientEnabled: false,
  ambientVolume: 0.25,
};

const OPERATION_EFFECTS = new Set<ArcadeSoundEffect>([
  "upload",
  "keygen",
  "sign",
  "download",
  "verifyValid",
  "verifyInvalid",
  "error",
  "notify",
]);

class SecureSignAudioEngine {
  private ctx: AudioContext | null = null;
  private settings: SoundSettings = { ...DEFAULT_SOUND_SETTINGS };
  private ambientNodes: {
    osc1: OscillatorNode;
    osc2: OscillatorNode;
    gain: GainNode;
  } | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  public updateSettings(next: SoundSettings) {
    this.settings = { ...next };
    if (!next.enabled || !next.ambientEnabled) {
      this.stopAmbient();
    } else {
      this.updateAmbientGain();
    }
  }

  public startAmbientFromUserGesture() {
    if (!this.settings.enabled || !this.settings.ambientEnabled) {
      this.stopAmbient();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.ambientNodes) {
      this.updateAmbientGain();
      return;
    }

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 340;

    const gain = ctx.createGain();
    const targetGain = this.computeAmbientGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(targetGain, ctx.currentTime + 0.8);

    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.value = 130.81; // C3 warm gentle pad

    const osc2 = ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.value = 196.0; // G3 fifth

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start();
    osc2.start();
    this.ambientNodes = { osc1, osc2, gain };
  }

  public stopAmbient() {
    if (!this.ambientNodes || !this.ctx) return;
    const { osc1, osc2, gain } = this.ambientNodes;
    const now = this.ctx.currentTime;
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0.0001, now + 0.15);
      osc1.stop(now + 0.18);
      osc2.stop(now + 0.18);
    } catch {
      // ignore if already stopped
    }
    this.ambientNodes = null;
  }

  private computeAmbientGain(): number {
    return Math.max(0.0001, this.settings.masterVolume * this.settings.ambientVolume * 0.08);
  }

  private updateAmbientGain() {
    if (!this.ambientNodes || !this.ctx) return;
    this.ambientNodes.gain.gain.setTargetAtTime(
      this.computeAmbientGain(),
      this.ctx.currentTime,
      0.12
    );
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    delaySec: number,
    type: OscillatorType,
    volumeScale: number,
    channel: "ui" | "operation"
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const channelVol =
      channel === "operation" ? this.settings.operationVolume : this.settings.uiVolume;
    const gainLevel = this.settings.masterVolume * channelVol * volumeScale;
    if (gainLevel <= 0.001) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
    }

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2600, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public play(effect: ArcadeSoundEffect) {
    if (!this.settings.enabled) return;
    const ch: "ui" | "operation" = OPERATION_EFFECTS.has(effect) ? "operation" : "ui";

    switch (effect) {
      case "click":
        this.playTone(660, 460, 0.038, 0, "triangle", 0.14, ch);
        break;
      case "navigate":
        this.playTone(420, 620, 0.06, 0, "sine", 0.13, ch);
        break;
      case "openModule":
        this.playTone(523.25, 523.25, 0.055, 0, "triangle", 0.14, ch);
        this.playTone(783.99, 783.99, 0.09, 0.055, "sine", 0.16, ch);
        break;
      case "select":
        this.playTone(490, 680, 0.065, 0, "triangle", 0.15, ch);
        break;
      case "themeChange":
        this.playTone(392, 587.33, 0.09, 0, "sine", 0.14, ch);
        this.playTone(783.99, 987.77, 0.11, 0.06, "sine", 0.12, ch);
        break;
      case "langChange":
        this.playTone(587.33, 587.33, 0.045, 0, "triangle", 0.13, ch);
        this.playTone(698.46, 698.46, 0.055, 0.045, "triangle", 0.13, ch);
        break;
      case "fileSelect":
        this.playTone(360, 520, 0.055, 0, "triangle", 0.14, ch);
        break;
      case "upload":
        this.playTone(440, 440, 0.055, 0, "triangle", 0.14, ch);
        this.playTone(659.25, 659.25, 0.08, 0.055, "sine", 0.16, ch);
        break;
      case "keygen":
        this.playTone(523.25, 523.25, 0.08, 0, "triangle", 0.16, ch);
        this.playTone(659.25, 659.25, 0.08, 0.075, "triangle", 0.16, ch);
        this.playTone(783.99, 783.99, 0.09, 0.15, "triangle", 0.18, ch);
        this.playTone(1046.5, 1046.5, 0.2, 0.23, "sine", 0.18, ch);
        break;
      case "sign":
        this.playTone(587.33, 587.33, 0.08, 0, "sine", 0.16, ch);
        this.playTone(880, 880, 0.13, 0.07, "triangle", 0.17, ch);
        this.playTone(1174.66, 1174.66, 0.2, 0.15, "sine", 0.15, ch);
        break;
      case "download":
        this.playTone(880, 659.25, 0.06, 0, "sine", 0.14, ch);
        this.playTone(659.25, 523.25, 0.09, 0.06, "triangle", 0.15, ch);
        break;
      case "verifyValid":
        this.playTone(523.25, 523.25, 0.08, 0, "sine", 0.16, ch);
        this.playTone(783.99, 783.99, 0.09, 0.08, "triangle", 0.17, ch);
        this.playTone(1046.5, 1046.5, 0.22, 0.16, "sine", 0.2, ch);
        break;
      case "verifyInvalid":
        this.playTone(349.23, 311.13, 0.12, 0, "triangle", 0.14, ch);
        this.playTone(261.63, 220, 0.18, 0.12, "sine", 0.14, ch);
        break;
      case "error":
        this.playTone(240, 175, 0.14, 0, "triangle", 0.14, ch);
        break;
      case "notify":
        this.playTone(880, 1046.5, 0.09, 0, "sine", 0.12, ch);
        break;
    }
  }
}

export const arcadeSound = new SecureSignAudioEngine();
