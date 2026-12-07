/**
 * Tiny synthesized audio engine. Sound is always OFF until the visitor
 * enables it; no audio is loaded or played before that.
 *
 * Synthesized ambience and UI blips (no recorded assets) — deliberately lean
 * for the first build.
 */
class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambientNodes: AudioNode[] = [];
  enabled = false;

  async enable() {
    if (this.enabled) return;
    this.enabled = true;
    try {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new Ctor();
      const ctx = this.ctx;

      this.master = ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(ctx.destination);
      this.master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 1.2);

      // Deep space drone: two detuned low oscillators.
      const oscA = ctx.createOscillator();
      oscA.type = "sine";
      oscA.frequency.value = 54;
      const oscB = ctx.createOscillator();
      oscB.type = "sine";
      oscB.frequency.value = 81.4;
      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.05;
      oscA.connect(droneGain);
      oscB.connect(droneGain);
      droneGain.connect(this.master);

      // Slowly-breathing filtered noise: distant cosmic hiss.
      const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 220;
      filter.Q.value = 0.8;
      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.045;
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.master);

      // Breathe the noise filter up and down very slowly.
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.05;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 110;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      oscA.start();
      oscB.start();
      noise.start();
      lfo.start();
      this.ambientNodes = [oscA, oscB, noise, lfo];
      if (ctx.state === "suspended") await ctx.resume();
    } catch {
      // Audio is optional; never break the experience over it.
      this.enabled = false;
    }
  }

  disable() {
    if (!this.enabled) return;
    this.enabled = false;
    const ctx = this.ctx;
    const master = this.master;
    if (ctx && master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);
      window.setTimeout(() => {
        this.ambientNodes.forEach((n) => {
          try {
            (n as OscillatorNode).stop?.();
          } catch {
            /* already stopped */
          }
        });
        this.ambientNodes = [];
        void ctx.close();
      }, 350);
    }
    this.ctx = null;
    this.master = null;
  }

  /** Short UI blip for portal activation (only while enabled). */
  blip(freq = 660) {
    if (!this.enabled || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + 0.1);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  }
}

export const audio = new AudioEngine();
