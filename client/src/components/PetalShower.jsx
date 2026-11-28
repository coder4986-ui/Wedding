import { useMemo } from 'react';

/**
 * Renders falling rose and lotus petals across the screen when triggered.
 * Pure CSS petals (no generated image files). Lasts ~7 seconds per burst.
 */
export function PetalShower({ burstKey }) {
  const petals = useMemo(() => {
    if (!burstKey) return [];
    const count = 42;
    return Array.from({ length: count }, (_, idx) => {
      const isLotus = idx % 2 === 0;
      const left = (idx * 23 + (idx % 5) * 7) % 98;
      const size = 12 + (idx % 5) * 3;
      const delay = (idx % 9) * 0.16;
      const duration = 5.4 + (idx % 4) * 0.42; // completes ~7s including delay
      const driftX = (idx % 2 === 0 ? 1 : -1) * (18 + (idx % 4) * 14);
      return {
        id: `${burstKey}-${idx}`,
        isLotus,
        left,
        size,
        delay,
        duration,
        driftX
      };
    });
  }, [burstKey]);

  if (!burstKey) return null;

  return (
    <div className="petal-layer" aria-hidden="true">
      {petals.map((p) => (
        <span
          key={p.id}
          className={`petal ${p.isLotus ? 'petal--lotus' : 'petal--rose'}`}
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${Math.round(p.size * 1.28)}px`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            '--drift-x': `${p.driftX}px`
          }}
        />
      ))}
    </div>
  );
}
