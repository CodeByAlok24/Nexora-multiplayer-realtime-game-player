'use client';

type ConfettiKind = 'champion' | 'podium' | 'round';

const PALETTE = ['#8B5CF6', '#3B82F6', '#22D3EE', '#F8FAFC', '#F472B6', '#FBBF24'];

/**
 * Tasteful burst of brand-colored confetti. Loads canvas-confetti lazily and
 * does nothing when the visitor prefers reduced motion.
 */
export async function fireConfetti(kind: ConfettiKind = 'champion') {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let confetti: typeof import('canvas-confetti');
  try {
    const mod = await import('canvas-confetti');
    confetti = mod.default;
  } catch {
    return;
  }

  const shared = {
    colors: PALETTE,
    zIndex: 80,
    disableForReducedMotion: true,
  };

  if (kind === 'champion') {
    confetti({
      ...shared,
      particleCount: 110,
      spread: 82,
      startVelocity: 48,
      scalar: 1.05,
      origin: { x: 0.5, y: 0.6 },
    });
    window.setTimeout(() => {
      confetti({
        ...shared,
        particleCount: 60,
        angle: 58,
        spread: 62,
        startVelocity: 56,
        origin: { x: 0.02, y: 0.72 },
      });
      confetti({
        ...shared,
        particleCount: 60,
        angle: 122,
        spread: 62,
        startVelocity: 56,
        origin: { x: 0.98, y: 0.72 },
      });
    }, 200);
    window.setTimeout(() => {
      confetti({
        ...shared,
        particleCount: 70,
        spread: 110,
        startVelocity: 32,
        gravity: 0.9,
        decay: 0.92,
        scalar: 0.9,
        ticks: 220,
        origin: { x: 0.5, y: 0.28 },
      });
    }, 520);
    return;
  }

  if (kind === 'podium') {
    confetti({
      ...shared,
      particleCount: 70,
      spread: 74,
      startVelocity: 42,
      scalar: 0.95,
      origin: { x: 0.5, y: 0.56 },
    });
    window.setTimeout(() => {
      confetti({
        ...shared,
        particleCount: 42,
        angle: 62,
        spread: 54,
        startVelocity: 48,
        origin: { x: 0.04, y: 0.7 },
      });
      confetti({
        ...shared,
        particleCount: 42,
        angle: 118,
        spread: 54,
        startVelocity: 48,
        origin: { x: 0.96, y: 0.7 },
      });
    }, 180);
    return;
  }

  confetti({
    ...shared,
    particleCount: 46,
    spread: 68,
    startVelocity: 38,
    scalar: 0.85,
    origin: { x: 0.5, y: 0.42 },
  });
}
