/**
 * Lightweight Web Audio API Thocky mechanical keyboard click synthesizer
 * for interactive live demo previews (zero audio files required).
 */

let sharedCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) sharedCtx = new Ctx();
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function playThockKey(isEnter = false): void {
  const ctx = getAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const jitter = 0.92 + Math.random() * 0.16;

  // Low PBT thock body
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  const baseFreq = (isEnter ? 115 : 165) * jitter;
  osc.frequency.setValueAtTime(baseFreq * 1.5, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + 0.045);

  gain.gain.setValueAtTime(isEnter ? 0.16 : 0.10, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + (isEnter ? 0.075 : 0.05));

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.08);

  // Subtle top click transient
  const clickOsc = ctx.createOscillator();
  const clickGain = ctx.createGain();
  clickOsc.type = 'sine';
  clickOsc.frequency.setValueAtTime((isEnter ? 980 : 1550) * jitter, now);
  clickGain.gain.setValueAtTime(0.025, now);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.014);

  clickOsc.connect(clickGain);
  clickGain.connect(ctx.destination);
  clickOsc.start(now);
  clickOsc.stop(now + 0.018);
}
