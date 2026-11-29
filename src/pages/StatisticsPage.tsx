import { motion } from 'framer-motion';
import { useData } from '../context/DataContext';
import { EmptyState } from '../components/EmptyState';
import { SpotlightCard } from '../components/SpotlightCard';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { formatNumber } from '../lib/utils';

export function StatisticsPage() {
  const { dataset } = useData();

  if (!dataset) {
    return (
      <EmptyState
        title="No statistics computed"
        description="Upload a CSV or load our sample sales dataset to view mean, median, mode, min, max, standard deviation, and quartiles."
      />
    );
  }

  const numericProfiles = dataset.profiles.filter(
    (p) => p.type === 'numeric' && p.stats !== null
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-data text-xs uppercase tracking-wider text-[var(--text-muted)]">
          Descriptive Summary · {dataset.fileName}
        </p>
        <h1 className="font-serif-editorial italic text-4xl sm:text-5xl text-[var(--text-primary)] mt-1">
          Numeric Statistics
        </h1>
      </div>

      {numericProfiles.length === 0 ? (
        <SpotlightCard hoverLift={false} className="p-12 text-center">
          <h2 className="font-serif-editorial italic text-3xl text-[var(--text-primary)]">
            No numeric columns detected
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-md mx-auto">
            This CSV contains only categorical or date columns. Numeric summary statistics apply to
            continuous or integer columns.
          </p>
        </SpotlightCard>
      ) : (
        <>
          {/* Stat Cards per numeric column */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {numericProfiles.map((prof, idx) => {
              const s = prof.stats!;
              const metrics = [
                { label: 'Mean', val: formatNumber(s.mean, 2), accent: true },
                { label: 'Median', val: formatNumber(s.median, 2) },
                { label: 'Mode', val: s.mode !== null ? formatNumber(s.mode, 2) : '—' },
                { label: 'Std Dev', val: formatNumber(s.stdDev, 2) },
                { label: 'Min', val: formatNumber(s.min, 2) },
                { label: 'Max', val: formatNumber(s.max, 2) },
                { label: 'Q1 (25%)', val: formatNumber(s.q1, 2) },
                { label: 'Q3 (75%)', val: formatNumber(s.q3, 2) },
              ];
              return (
                <motion.div
                  key={prof.name}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: idx * 0.05 }}
                >
                  <SpotlightCard className="p-5 sm:p-6">
                    <div className="flex items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-3 mb-4">
                      <h2 className="text-lg font-semibold text-[var(--text-primary)] truncate">
                        {prof.name}
                      </h2>
                      <span className="font-mono-data text-xs text-[var(--text-muted)] shrink-0">
                        n = {s.count.toLocaleString()}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {metrics.map((m) => (
                        <div key={m.label}>
                          <div className="font-mono-data text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                            {m.label}
                          </div>
                          <div
                            className="font-mono-data text-base font-semibold mt-0.5"
                            style={{
                              color: m.accent ? 'var(--accent-lime)' : 'var(--text-primary)',
                            }}
                          >
                            {m.val}
                          </div>
                        </div>
                      ))}
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </div>

          {/* Full Comparison Matrix */}
          <SpotlightCard hoverLift={false} className="overflow-hidden">
            <div className="p-4 border-b border-[var(--border-subtle)]">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Side-by-Side Comparison
              </h2>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Column</TableHead>
                  <TableHead className="text-right">Mean</TableHead>
                  <TableHead className="text-right">Median</TableHead>
                  <TableHead className="text-right">Mode</TableHead>
                  <TableHead className="text-right">Min</TableHead>
                  <TableHead className="text-right">Max</TableHead>
                  <TableHead className="text-right">Std Dev</TableHead>
                  <TableHead className="text-right">Q1</TableHead>
                  <TableHead className="text-right">Q3</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {numericProfiles.map((prof) => {
                  const s = prof.stats!;
                  return (
                    <TableRow key={prof.name}>
                      <TableCell className="font-medium text-[var(--text-primary)]">
                        {prof.name}
                      </TableCell>
                      <TableCell className="text-right text-[var(--accent-lime)]">
                        {formatNumber(s.mean, 2)}
                      </TableCell>
                      <TableCell className="text-right">{formatNumber(s.median, 2)}</TableCell>
                      <TableCell className="text-right">
                        {s.mode !== null ? formatNumber(s.mode, 2) : '—'}
                      </TableCell>
                      <TableCell className="text-right">{formatNumber(s.min, 2)}</TableCell>
                      <TableCell className="text-right">{formatNumber(s.max, 2)}</TableCell>
                      <TableCell className="text-right">{formatNumber(s.stdDev, 2)}</TableCell>
                      <TableCell className="text-right">{formatNumber(s.q1, 2)}</TableCell>
                      <TableCell className="text-right">{formatNumber(s.q3, 2)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </SpotlightCard>
        </>
      )}
    </div>
  );
}
