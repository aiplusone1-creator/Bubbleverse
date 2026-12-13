import { memo } from 'react';
import { useTheme } from 'next-themes';

interface LuminousBubble {
  id: number;
  x: number;
  y: number;
  size: number;
  hue: number;
  opacity: number;
  duration: number;
  delay: number;
  driftX: number;
  driftY: number;
}

/**
 * Peripheral bubble constellation. Pure CSS transform animation only:
 * no scroll listeners, no parallax, no giant blurred layers — those forced
 * full-viewport repaints on every scroll frame and made scrolling stutter.
 */
const AMBIENT_BUBBLES: LuminousBubble[] = [
  { id: 1, x: 7, y: 14, size: 34, hue: 190, opacity: 0.2, duration: 15, delay: 0, driftX: 10, driftY: 18 },
  { id: 2, x: 90, y: 18, size: 42, hue: 274, opacity: 0.18, duration: 18, delay: -3, driftX: -12, driftY: 22 },
  { id: 3, x: 14, y: 46, size: 22, hue: 330, opacity: 0.17, duration: 14, delay: -6, driftX: 9, driftY: 16 },
  { id: 4, x: 86, y: 52, size: 28, hue: 192, opacity: 0.19, duration: 16, delay: -2, driftX: -11, driftY: 20 },
  { id: 5, x: 6, y: 78, size: 38, hue: 268, opacity: 0.17, duration: 19, delay: -5, driftX: 12, driftY: 24 },
  { id: 6, x: 92, y: 82, size: 30, hue: 328, opacity: 0.18, duration: 17, delay: -4, driftX: -10, driftY: 18 },
  { id: 7, x: 24, y: 9, size: 16, hue: 195, opacity: 0.15, duration: 13, delay: -7, driftX: 8, driftY: 14 },
  { id: 8, x: 78, y: 90, size: 24, hue: 272, opacity: 0.16, duration: 18, delay: -3.5, driftX: -9, driftY: 18 },
];

const STARLIGHT_POINTS = [
  { id: 1, x: 12, y: 16, size: 2, opacity: 0.32 },
  { id: 2, x: 28, y: 8, size: 1.5, opacity: 0.25 },
  { id: 3, x: 64, y: 12, size: 2, opacity: 0.28 },
  { id: 4, x: 84, y: 24, size: 1.5, opacity: 0.3 },
  { id: 5, x: 9, y: 58, size: 2, opacity: 0.24 },
  { id: 6, x: 91, y: 62, size: 2, opacity: 0.26 },
  { id: 7, x: 19, y: 84, size: 1.5, opacity: 0.24 },
  { id: 8, x: 74, y: 86, size: 2, opacity: 0.28 },
];

const DARK_BACKDROP = `
  radial-gradient(ellipse 65% 48% at 22% 10%, hsla(268, 66%, 24%, 0.42) 0%, transparent 62%),
  radial-gradient(ellipse 58% 46% at 82% 20%, hsla(194, 92%, 22%, 0.28) 0%, transparent 58%),
  radial-gradient(ellipse 62% 52% at 68% 86%, hsla(326, 68%, 24%, 0.22) 0%, transparent 62%),
  linear-gradient(180deg,
    hsl(228, 56%, 6%) 0%,
    hsl(226, 52%, 8%) 42%,
    hsl(234, 48%, 8%) 74%,
    hsl(252, 46%, 7%) 100%
  )
`;

const LIGHT_BACKDROP = `
  radial-gradient(ellipse 65% 48% at 22% 10%, hsla(268, 60%, 88%, 0.48) 0%, transparent 62%),
  radial-gradient(ellipse 58% 46% at 82% 20%, hsla(194, 82%, 86%, 0.42) 0%, transparent 58%),
  radial-gradient(ellipse 62% 52% at 68% 86%, hsla(326, 62%, 89%, 0.34) 0%, transparent 62%),
  linear-gradient(180deg,
    hsl(214, 44%, 97%) 0%,
    hsl(218, 36%, 96%) 50%,
    hsl(252, 32%, 96%) 100%
  )
`;

const ImmersiveBackground = memo(() => {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== 'light';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 overflow-hidden pointer-events-none z-0"
      style={{
        background: isDark ? DARK_BACKDROP : LIGHT_BACKDROP,
        contain: 'strict',
      }}
    >
      {isDark &&
        STARLIGHT_POINTS.map((star) => (
          <span
            key={star.id}
            className="absolute rounded-full bg-cyan-100"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.size,
              height: star.size,
              opacity: star.opacity,
            }}
          />
        ))}

      {AMBIENT_BUBBLES.map((bubble) => {
        const alpha = isDark ? bubble.opacity : bubble.opacity * 1.15;
        const highlightLightness = isDark ? 88 : 66;
        const midLightness = isDark ? 64 : 52;
        return (
          <span
            key={bubble.id}
            className="ambient-bubble absolute rounded-full"
            style={
              {
                left: `${bubble.x}%`,
                top: `${bubble.y}%`,
                width: bubble.size,
                height: bubble.size,
                background: `radial-gradient(circle at 30% 28%,
                  hsla(${bubble.hue}, 100%, ${highlightLightness}%, ${alpha * 1.25}),
                  hsla(${bubble.hue}, 92%, ${midLightness}%, ${alpha * 0.55}) 48%,
                  hsla(${bubble.hue + 36}, 82%, 58%, ${alpha * 0.22}) 74%,
                  transparent 100%)`,
                boxShadow: `inset 0 0 ${Math.round(bubble.size / 3)}px hsla(${bubble.hue}, 100%, 92%, ${alpha * 0.9})`,
                animationDuration: `${bubble.duration}s`,
                animationDelay: `${bubble.delay}s`,
                '--bubble-drift-x': `${bubble.driftX}px`,
                '--bubble-drift-y': `${bubble.driftY}px`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
});

ImmersiveBackground.displayName = 'ImmersiveBackground';

export default ImmersiveBackground;
