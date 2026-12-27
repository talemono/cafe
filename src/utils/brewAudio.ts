let sharedAudioContext: AudioContext | null = null;

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  const AudioContextCtor =
    window.AudioContext ?? (window as WindowWithWebkitAudio).webkitAudioContext;
  if (typeof AudioContextCtor !== 'function') return null;

  try {
    if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
      sharedAudioContext = new AudioContextCtor();
    }
    if (sharedAudioContext.state === 'suspended') {
      const resumePromise = sharedAudioContext.resume();
      if (resumePromise && typeof resumePromise.catch === 'function') {
        resumePromise.catch(() => {
          // Ignore autoplay restriction errors.
        });
      }
    }
    return sharedAudioContext;
  } catch {
    return null;
  }
}

function playTone(
  ctx: AudioContext,
  frequency: number,
  startOffset: number,
  duration: number,
  peakGain: number,
  type: OscillatorType = 'sine',
): void {
  const now = ctx.currentTime + startOffset;
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);

  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

export function playStageChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    playTone(ctx, 660, 0, 0.28, 0.09, 'sine');
  } catch {
    // Ignore audio synthesis errors in restricted environments.
  }
}

export function playFinishChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    // Warm two-note cafe bell chime (E5 -> A5 with soft overtone)
    playTone(ctx, 659.25, 0, 0.45, 0.1, 'sine');
    playTone(ctx, 880, 0.18, 0.72, 0.11, 'sine');
    playTone(ctx, 1760, 0.18, 0.35, 0.03, 'triangle');
  } catch {
    // Ignore audio synthesis errors in restricted environments.
  }
}

export function triggerHaptic(pattern: number | number[] = [120, 60, 120]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore vibration errors on unsupported devices.
  }
}
