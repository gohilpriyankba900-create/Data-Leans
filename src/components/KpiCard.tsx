import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { SpotlightCard } from './SpotlightCard';
import { cn } from '../lib/utils';

interface KpiCardProps {
  label: string;
  value: number;
  suffix?: string;
  decimals?: number;
  accent?: 'lime' | 'coral' | 'cyan';
  sparkline?: number[];
  hint?: string;
  index?: number;
}

export function KpiCard({
  label,
  value,
  suffix = '',
  decimals = 0,
  accent = 'lime',
  sparkline,
  hint,
  index = 0,
}: KpiCardProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const duration = 650;
    const start = performance.now();
    const from = 0;
    const to = value;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // Cubic ease out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(from + (to - from) * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(to);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  const formatted =
    decimals > 0
      ? displayValue.toFixed(decimals)
      : Math.round(displayValue).toLocaleString('en-US');

  const accentVar =
    accent === 'coral'
      ? 'var(--accent-coral)'
      : accent === 'cyan'
        ? 'var(--accent-cyan)'
        : 'var(--accent-lime)';

  // Build crisp SVG sparkline path if sparkline points are provided
  const sparkPath = (() => {
    if (!sparkline || sparkline.length < 2) return null;
    const min = Math.min(...sparkline);
    const max = Math.max(...sparkline);
    const span = max - min || 1;
    const w = 68;
    const h = 22;
    return sparkline
      .map((v, i) => {
        const x = (i / (sparkline.length - 1)) * w;
        const y = h - ((v - min) / span) * (h - 4) - 2;
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  })();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
      className="h-full"
    >
      <SpotlightCard className="h-full p-4 md:p-5">
        <div className="flex flex-col justify-between h-full gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-data text-[11px] uppercase tracking-wider text-[var(--text-muted)] truncate">
              {label}
            </span>
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full shrink-0"
              style={{ backgroundColor: accentVar }}
            />
          </div>

          <div className="flex items-end justify-between gap-3">
            <div className="font-mono-data text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] leading-none">
              {formatted}
              {suffix && (
                <span className="text-base sm:text-lg text-[var(--text-secondary)] ml-0.5">
                  {suffix}
                </span>
              )}
            </div>

            {sparkPath ? (
              <svg
                width="68"
                height="22"
                viewBox="0 0 68 22"
                fill="none"
                aria-hidden="true"
                className="shrink-0 opacity-85"
              >
                <path
                  d={sparkPath}
                  stroke={accentVar}
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : null}
          </div>

          {hint && (
            <p className={cn('text-xs text-[var(--text-muted)] truncate')}>{hint}</p>
          )}
        </div>
      </SpotlightCard>
    </motion.div>
  );
}
