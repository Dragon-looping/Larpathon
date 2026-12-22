let context: AudioContext | undefined;
export let muted = false;
export function enable() {
  if (!window.AudioContext) return;
  context ??= new AudioContext();
  void context.resume();
}
export function mute() {
  muted = !muted;
  return muted;
}
export function tone(f: number, length = 0.12) {
  if (!context || muted) return;
  const t = context.currentTime,
    o = context.createOscillator(),
    g = context.createGain();
  o.frequency.value = f;
  g.gain.value = 0.09;
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(context.destination);
  o.start();
  o.stop(t + length);
}
