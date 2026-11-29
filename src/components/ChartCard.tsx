import React from 'react';
import { motion } from 'framer-motion';
import { SpotlightCard } from './SpotlightCard';
import { cn } from '../lib/utils';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  rightLabel?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  index?: number;
}

export function ChartCard({
  title,
  subtitle,
  rightLabel,
  headerRight,
  children,
  className,
  index = 0,
}: ChartCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay: Math.min(index * 0.05, 0.3), ease: [0.16, 1, 0.3, 1] }}
      className={cn('h-full print-break-inside-avoid', className)}
    >
      <SpotlightCard className="h-full p-5 flex flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)] truncate print-text-black">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate print-text-muted">
                {subtitle}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {rightLabel && (
              <span className="font-mono-data text-xs text-[var(--accent-lime)] whitespace-nowrap print-text-black">
                {rightLabel}
              </span>
            )}
            {headerRight}
          </div>
        </div>

        <div className="w-full flex-1 min-h-[240px]">{children}</div>
      </SpotlightCard>
    </motion.div>
  );
}
