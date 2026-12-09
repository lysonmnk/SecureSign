export type ArcadeSoundEffect =
  | "click"
  | "navigate"
  | "openModule"
  | "select"
  | "cardFlip"
  | "folderOpen"
  | "folderClose"
  | "folderPeek"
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
  masterVolume: 0.88,
  uiVolume: 0.9,
  operationVolume: 0.95,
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
  private compressor: DynamicsCompressorNode | null = null;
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
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-12, this.ctx.currentTime);
      comp.knee.setValueAtTime(16, this.ctx.currentTime);
      comp.ratio.setValueAtTime(6, this.ctx.currentTime);
      comp.attack.setValueAtTime(0.003, this.ctx.currentTime);
      comp.release.setValueAtTime(0.12, this.ctx.currentTime);
      comp.connect(this.ctx.destination);
      this.compressor = comp;
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private getOutputNode(ctx: AudioContext): AudioNode {
    return this.compressor ?? ctx.destination;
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
    const gainLevel = Math.min(0.95, this.settings.masterVolume * channelVol * volumeScale * 2.1);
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
    filter.frequency.setValueAtTime(4800, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx));

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  /**
   * Reusable filtered noise burst helper for loud, crisp tactile paper/card/folder foley.
   */
  private playNoiseSwish(
    durationSec: number,
    delaySec: number,
    freqStart: number,
    freqMid: number,
    freqEnd: number,
    qVal: number,
    volumeScale: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const baseVol = this.settings.masterVolume * this.settings.uiVolume;
    if (baseVol <= 0.001) return;

    const now = ctx.currentTime + delaySec;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const env = Math.sin((i / sampleCount) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.Q.setValueAtTime(qVal, now);
    bandpass.frequency.setValueAtTime(freqStart, now);
    bandpass.frequency.exponentialRampToValueAtTime(freqMid, now + durationSec * 0.48);
    bandpass.frequency.exponentialRampToValueAtTime(freqEnd, now + durationSec);

    const gain = ctx.createGain();
    const peak = Math.min(1.4, baseVol * volumeScale * 2.2);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + durationSec * 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    noise.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(this.getOutputNode(ctx));

    noise.start(now);
    noise.stop(now + durationSec + 0.015);
  }

  /**
   * Strong, crystal-clear physical card flip (~165ms):
   * crisp air-swish followed by a clear two-part acrylic/card snap settle.
   */
  private playCardFlip() {
    this.playNoiseSwish(0.125, 0, 680, 2900, 1050, 1.1, 0.65);
    this.playTone(320, 128, 0.06, 0.08, "triangle", 0.34, "ui");
    this.playTone(1320, 820, 0.036, 0.088, "sine", 0.22, "ui");
  }

  /**
   * Loud, crisp physical folder opening sound (~220ms):
   * folder flap lift + fanned document-card rustle + crisp crystal chime.
   */
  private playFolderOpen() {
    this.playNoiseSwish(0.13, 0, 560, 2200, 1200, 1.0, 0.62);
    this.playNoiseSwish(0.075, 0.065, 1400, 3000, 1600, 1.35, 0.48);
    this.playTone(587.33, 820, 0.085, 0.072, "triangle", 0.28, "ui");
    this.playTone(987.77, 1174.66, 0.105, 0.118, "sine", 0.24, "ui");
  }

  /**
   * Loud, crisp physical folder closing sound (~145ms):
   * downward paper flap sweep + clear tactile tuck snap.
   */
  private playFolderClose() {
    this.playNoiseSwish(0.098, 0, 1900, 920, 480, 1.1, 0.56);
    this.playTone(265, 110, 0.06, 0.065, "triangle", 0.32, "ui");
  }

  /**
   * Clear top-hover folder peek brush (~72ms):
   * crisp paper-tab rustle when cursor enters a closed folder from above.
   */
  private playFolderPeek() {
    this.playNoiseSwish(0.068, 0, 1250, 2750, 1480, 1.3, 0.44);
    this.playTone(780, 940, 0.045, 0.014, "sine", 0.18, "ui");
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
      case "cardFlip":
        this.playCardFlip();
        break;
      case "folderOpen":
        this.playFolderOpen();
        break;
      case "folderClose":
        this.playFolderClose();
        break;
      case "folderPeek":
        this.playFolderPeek();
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
