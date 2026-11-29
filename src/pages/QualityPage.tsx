import { useMemo } from 'react';
import { Download } from 'lucide-react';
import { useData } from '../context/DataContext';
import { EmptyState } from '../components/EmptyState';
import { KpiCard } from '../components/KpiCard';
import { SpotlightCard } from '../components/SpotlightCard';
import { Button } from '../components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { exportCleanedCsv } from '../lib/csvAnalyzer';
import { formatNumber } from '../lib/utils';

export function QualityPage() {
  const { dataset } = useData();

  const summary = useMemo(() => {
    if (!dataset) return null;
    const colsWithMissing = dataset.profiles.filter((p) => p.missingCount > 0).length;
    const totalOutliers = dataset.profiles.reduce(
      (acc, p) => acc + (p.stats?.outlierCount ?? 0),
      0
    );
    const completeness = Math.max(0, 100 - dataset.missingPercent);
    return {
      completeness,
      colsWithMissing,
      totalOutliers,
    };
  }, [dataset]);

  if (!dataset || !summary) {
    return (
      <EmptyState
        title="No quality audit available"
        description="Load a CSV dataset to inspect per-column missing values, duplicate rows, detected types, and IQR outlier counts."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono-data text-xs uppercase tracking-wider text-[var(--text-muted)]">
            Diagnostics · {dataset.fileName}
          </p>
          <h1 className="font-serif-editorial italic text-4xl sm:text-5xl text-[var(--text-primary)] mt-1">
            Data Quality Audit
          </h1>
        </div>

        {dataset.duplicateRowCount > 0 && (
          <Button variant="lime" size="sm" onClick={() => exportCleanedCsv(dataset)}>
            <Download className="h-3.5 w-3.5" />
            Download deduplicated CSV ({dataset.duplicateRowCount} removed)
          </Button>
        )}
      </div>

      {/* Quality KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          index={0}
          label="Completeness"
          value={summary.completeness}
          suffix="%"
          decimals={1}
          accent="lime"
          hint={`${dataset.totalMissingCount.toLocaleString()} missing cells`}
        />
        <KpiCard
          index={1}
          label="Duplicate Rows"
          value={dataset.duplicateRowCount}
          accent={dataset.duplicateRowCount > 0 ? 'coral' : 'lime'}
          hint={`${((dataset.duplicateRowCount / dataset.rowCount) * 100).toFixed(1)}% of dataset`}
        />
        <KpiCard
          index={2}
          label="Cols With Nulls"
          value={summary.colsWithMissing}
          accent="cyan"
          hint={`Out of ${dataset.columnCount} columns`}
        />
        <KpiCard
          index={3}
          label="IQR Outliers"
          value={summary.totalOutliers}
          accent="coral"
          hint="Across numeric fields"
        />
      </div>

      {/* Per-column Audit Table */}
      <SpotlightCard hoverLift={false} className="overflow-hidden">
        <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Column-Level Hygiene & Outlier Matrix
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Outliers flagged using the Tukey IQR rule (&lt; Q1 − 1.5·IQR or &gt; Q3 + 1.5·IQR).
            </p>
          </div>
          <span className="font-mono-data text-xs text-[var(--text-muted)] shrink-0">
            {dataset.columnCount} columns
          </span>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Column</TableHead>
              <TableHead>Detected Type</TableHead>
              <TableHead className="text-right">Missing</TableHead>
              <TableHead>Completeness</TableHead>
              <TableHead className="text-right">Unique</TableHead>
              <TableHead className="text-right">Outliers (IQR)</TableHead>
              <TableHead>IQR Fences</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dataset.profiles.map((prof) => {
              const completeness = 100 - prof.missingPercent;
              const typeColor =
                prof.type === 'numeric'
                  ? 'var(--accent-lime)'
                  : prof.type === 'date'
                    ? 'var(--accent-cyan)'
                    : 'var(--text-secondary)';
              return (
                <TableRow key={prof.name}>
                  <TableCell className="font-medium text-[var(--text-primary)]">
                    <div className="flex items-center gap-2">
                      <span>{prof.name}</span>
                      {prof.isAllNull && (
                        <span className="text-[11px] text-[var(--accent-coral)]">all-null</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="capitalize" style={{ color: typeColor }}>
                      {prof.type}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      style={{
                        color:
                          prof.missingCount > 0 ? 'var(--accent-coral)' : 'var(--text-secondary)',
                      }}
                    >
                      {prof.missingCount.toLocaleString()} ({prof.missingPercent.toFixed(1)}%)
                    </span>
                  </TableCell>
                  <TableCell className="min-w-[140px]">
                    <div className="flex items-center gap-2.5">
                      <div className="h-1.5 w-24 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${completeness}%`,
                            backgroundColor:
                              completeness < 85 ? 'var(--accent-coral)' : 'var(--accent-lime)',
                          }}
                        />
                      </div>
                      <span className="text-xs text-[var(--text-muted)]">
                        {completeness.toFixed(0)}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right text-[var(--text-secondary)]">
                    {prof.uniqueCount.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {prof.stats ? (
                      <span
                        style={{
                          color:
                            prof.stats.outlierCount > 0
                              ? 'var(--accent-coral)'
                              : 'var(--accent-lime)',
                        }}
                      >
                        {prof.stats.outlierCount.toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-[var(--text-muted)]">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-[var(--text-muted)]">
                    {prof.stats
                      ? `[${formatNumber(prof.stats.lowerFence, 1)}, ${formatNumber(
                          prof.stats.upperFence,
                          1
                        )}]`
                      : '—'}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </SpotlightCard>
    </div>
  );
}
