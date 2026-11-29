import { motion } from 'framer-motion';
import { UploadZone } from '../components/UploadZone';
import { SpotlightCard } from '../components/SpotlightCard';
import { useData } from '../context/DataContext';
import { formatBytes } from '../lib/utils';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '../components/ui/button';

const HERO_BARS = [
  { height: 34, color: 'var(--accent-cyan)', delay: 0 },
  { height: 62, color: 'var(--accent-lime)', delay: 0.15 },
  { height: 48, color: 'var(--accent-coral)', delay: 0.3 },
  { height: 84, color: 'var(--accent-lime)', delay: 0.45 },
  { height: 55, color: 'var(--accent-cyan)', delay: 0.6 },
  { height: 92, color: 'var(--accent-lime)', delay: 0.75 },
  { height: 42, color: 'var(--accent-coral)', delay: 0.9 },
  { height: 74, color: 'var(--accent-cyan)', delay: 1.05 },
  { height: 66, color: 'var(--accent-lime)', delay: 1.2 },
];

export function UploadPage() {
  const { dataset, setActivePage } = useData();

  return (
    <div className="mx-auto max-w-5xl space-y-10 py-4 sm:py-8">
      {/* Editorial Hero Section with looping animated mini bar-chart backdrop */}
      <section className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 px-6 py-10 sm:px-10 sm:py-12">
        {/* Animated Mini Bar Chart Visual behind hero right side */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 bottom-0 flex items-end gap-2 sm:gap-3 opacity-20 sm:opacity-30 h-44 sm:h-52"
        >
          {HERO_BARS.map((bar, idx) => (
            <motion.div
              key={idx}
              className="w-4 sm:w-6 rounded-t-md"
              style={{ backgroundColor: bar.color }}
              initial={{ height: `${bar.height * 0.4}%` }}
              animate={{
                height: [`${bar.height * 0.55}%`, `${bar.height}%`, `${bar.height * 0.65}%`],
              }}
              transition={{
                duration: 3.2,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut',
                delay: bar.delay,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 max-w-2xl">
          <p className="font-mono-data text-xs uppercase tracking-widest text-[var(--text-muted)] mb-3">
            Client-Side CSV Intelligence
          </p>
          <h1 className="font-serif-editorial text-5xl sm:text-6xl lg:text-7xl leading-[0.98] tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
            Drop a CSV. Get the{' '}
            <span className="italic text-[var(--accent-lime)]">story.</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[var(--text-secondary)] max-w-xl leading-relaxed">
            Instant interactive bento charts, data quality diagnostics, summary statistics, and a
            print-ready analytical brief — processed entirely in your browser.
          </p>
        </div>
      </section>

      {/* Active Dataset Banner if already loaded */}
      {dataset && (
        <SpotlightCard hoverLift={false} className="p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <CheckCircle2 className="h-5 w-5 text-[var(--accent-lime)] shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                  Active dataset: <span className="font-mono-data">{dataset.fileName}</span>
                </p>
                <p className="font-mono-data text-xs text-[var(--text-muted)]">
                  {dataset.rowCount.toLocaleString()} rows · {dataset.columnCount} columns ·{' '}
                  {formatBytes(dataset.fileSize)}
                </p>
              </div>
            </div>
            <Button variant="lime" size="sm" onClick={() => setActivePage('dashboard')}>
              Open Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </SpotlightCard>
      )}

      {/* Upload Drop Zone */}
      <UploadZone />

      {/* Concise 3-column Capability Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SpotlightCard className="p-5">
          <div className="font-mono-data text-xs text-[var(--accent-lime)] mb-1.5">01 / Profile</div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Auto Type Detection</h3>
          <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
            Detects numeric, categorical, and date columns while handling missing cells and wide
            schemas safely.
          </p>
        </SpotlightCard>
        <SpotlightCard className="p-5">
          <div className="font-mono-data text-xs text-[var(--accent-cyan)] mb-1.5">02 / Visualize</div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Bento Charts & Filter</h3>
          <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
            Histograms, top categories, chronological trends, scatter pairs, and a diverging
            correlation heatmap.
          </p>
        </SpotlightCard>
        <SpotlightCard className="p-5">
          <div className="font-mono-data text-xs text-[var(--accent-coral)] mb-1.5">03 / Export</div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Audit & Clean CSV</h3>
          <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
            Inspect IQR outliers, generate an editorial report for PDF printing, and export
            deduplicated CSVs.
          </p>
        </SpotlightCard>
      </div>
    </div>
  );
}
