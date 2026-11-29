import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, Printer, Sparkles } from 'lucide-react';
import { AnalysisReport, Dataset } from '../types/data';
import { Button } from './ui/button';
import { SpotlightCard } from './SpotlightCard';
import { ChartCard } from './ChartCard';
import {
  CategoryBarChart,
  CorrelationScatterChart,
  TimeSeriesChart,
} from './ChartsSuite';
import { CorrelationHeatmap } from './CorrelationHeatmap';
import {
  buildCategoryTop10,
  buildScatterPoints,
  buildTimeSeries,
  exportCleanedCsv,
} from '../lib/csvAnalyzer';
import { cn, formatNumber } from '../lib/utils';

interface ReportViewProps {
  dataset: Dataset;
  report: AnalysisReport | null;
  onGenerate: () => void;
}

export function ReportView({ dataset, report, onGenerate }: ReportViewProps) {
  const numericProfiles = useMemo(
    () => dataset.profiles.filter((p) => p.type === 'numeric' && p.stats !== null),
    [dataset.profiles]
  );

  const primaryDateCol = dataset.dateColumns[0] ?? null;
  const primaryNumericCol = dataset.numericColumns[0] ?? null;
  const primaryCatCol = dataset.categoricalColumns[0] ?? null;

  const timeSeriesData = useMemo(() => {
    if (!primaryDateCol) return [];
    return buildTimeSeries(dataset.rows, primaryDateCol, primaryNumericCol);
  }, [dataset.rows, primaryDateCol, primaryNumericCol]);

  const topCatData = useMemo(() => {
    if (!primaryCatCol) return [];
    return buildCategoryTop10(dataset.rows, primaryCatCol);
  }, [dataset.rows, primaryCatCol]);

  const scatterData = useMemo(() => {
    if (!dataset.mostCorrelatedPair) return [];
    return buildScatterPoints(
      dataset.rows,
      dataset.mostCorrelatedPair.colA,
      dataset.mostCorrelatedPair.colB
    );
  }, [dataset.rows, dataset.mostCorrelatedPair]);

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div>
          <h2 className="font-serif-editorial italic text-2xl sm:text-3xl text-[var(--text-primary)]">
            Editorial Analysis Report
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Compile statistical findings, rule-based insights, key charts, and cleaning actions for{' '}
            <span className="font-mono-data text-[var(--text-primary)]">{dataset.fileName}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="lime" onClick={onGenerate}>
            <Sparkles className="h-4 w-4" />
            {report ? 'Regenerate Report' : 'Generate Report'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={!report}
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            Print / Save as PDF
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => exportCleanedCsv(dataset)}
          >
            <Download className="h-4 w-4" />
            Download cleaned CSV
          </Button>
        </div>
      </div>

      {/* Prompt state before generating */}
      {!report ? (
        <SpotlightCard hoverLift={false} className="p-10 sm:p-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--accent-lime)]">
            <FileText className="h-6 w-6" />
          </div>
          <h3 className="font-serif-editorial italic text-3xl text-[var(--text-primary)]">
            Ready to author your brief
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
            Click <span className="text-[var(--text-primary)] font-medium">Generate Report</span> to
            assemble an executive summary, numbered story insights, outlier audit, and print-ready
            charts.
          </p>
          <div className="mt-6 flex justify-center">
            <Button type="button" variant="lime" size="lg" onClick={onGenerate}>
              <Sparkles className="h-4 w-4" />
              Generate Report
            </Button>
          </div>
        </SpotlightCard>
      ) : (
        <motion.article
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-8"
        >
          {/* Editorial Report Masthead */}
          <SpotlightCard hoverLift={false} className="p-6 sm:p-8 print-break-inside-avoid">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
              <div>
                <div className="font-mono-data text-xs uppercase tracking-widest text-[var(--accent-lime)] print-text-muted">
                  DataLens Dossier
                </div>
                <h1 className="font-serif-editorial italic text-4xl sm:text-5xl text-[var(--text-primary)] mt-1 print-text-black">
                  {dataset.fileName}
                </h1>
              </div>
              <div className="font-mono-data text-xs text-[var(--text-muted)] md:text-right space-y-0.5 print-text-muted">
                <div>Generated {new Date(report.generatedAt).toLocaleString()}</div>
                <div>
                  {dataset.rowCount.toLocaleString()} rows · {dataset.columnCount} columns
                </div>
              </div>
            </div>

            {/* 1. Overview & 2. Data Quality */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
              <div>
                <h3 className="font-mono-data text-xs uppercase tracking-wider text-[var(--text-muted)] mb-2 print-text-muted">
                  01 / Overview
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-primary)] print-text-black">
                  {report.overviewText}
                </p>
              </div>
              <div>
                <h3 className="font-mono-data text-xs uppercase tracking-wider text-[var(--text-muted)] mb-2 print-text-muted">
                  02 / Data Quality
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-primary)] print-text-black">
                  {report.qualitySummary}
                </p>
              </div>
            </div>
          </SpotlightCard>

          {/* 3. Key Insights (Story Cards) */}
          <section className="space-y-4">
            <div className="flex items-baseline justify-between">
              <h2 className="font-serif-editorial italic text-3xl text-[var(--text-primary)] print-text-black">
                Key Insights
              </h2>
              <span className="font-mono-data text-xs text-[var(--text-muted)] print-text-muted">
                {report.insights.length} automated findings
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {report.insights.map((item) => {
                const toneColor =
                  item.tone === 'coral'
                    ? 'var(--accent-coral)'
                    : item.tone === 'cyan'
                      ? 'var(--accent-cyan)'
                      : 'var(--accent-lime)';
                return (
                  <SpotlightCard
                    key={item.index}
                    className="p-5 sm:p-6 print-break-inside-avoid"
                  >
                    <div className="flex items-start gap-5">
                      <div className="shrink-0 w-24 sm:w-28 border-r border-[var(--border-subtle)] pr-4">
                        <div className="font-mono-data text-[11px] text-[var(--text-muted)] print-text-muted">
                          {item.index}
                        </div>
                        <div
                          className={cn(
                            'font-mono-data text-2xl sm:text-3xl font-bold tracking-tight mt-1 break-words print-text-black'
                          )}
                          style={{ color: toneColor }}
                        >
                          {item.metric}
                        </div>
                        <div className="font-mono-data text-[10px] uppercase tracking-wider text-[var(--text-muted)] mt-1 leading-tight print-text-muted">
                          {item.metricLabel}
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-semibold text-[var(--text-primary)] leading-snug print-text-black">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed print-text-muted">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          </section>

          {/* 4. Key Statistics */}
          {numericProfiles.length > 0 && (
            <section className="space-y-3 print-break-inside-avoid">
              <h2 className="font-serif-editorial italic text-3xl text-[var(--text-primary)] print-text-black">
                Key Statistics
              </h2>
              <SpotlightCard hoverLift={false} className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60">
                      <th className="py-3 px-4 font-mono-data text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        Column
                      </th>
                      <th className="py-3 px-3 text-right font-mono-data text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        Mean
                      </th>
                      <th className="py-3 px-3 text-right font-mono-data text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        Median
                      </th>
                      <th className="py-3 px-3 text-right font-mono-data text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        Min
                      </th>
                      <th className="py-3 px-3 text-right font-mono-data text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        Max
                      </th>
                      <th className="py-3 px-3 text-right font-mono-data text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        Std Dev
                      </th>
                      <th className="py-3 px-3 text-right font-mono-data text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        Q1
                      </th>
                      <th className="py-3 px-4 text-right font-mono-data text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        Q3
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {numericProfiles.map((prof) => {
                      const s = prof.stats!;
                      return (
                        <tr
                          key={prof.name}
                          className="border-b border-[var(--border-subtle)] last:border-0 text-[13px] font-mono-data"
                        >
                          <td className="py-2.5 px-4 font-medium text-[var(--text-primary)] print-text-black">
                            {prof.name}
                          </td>
                          <td className="py-2.5 px-3 text-right">{formatNumber(s.mean, 2)}</td>
                          <td className="py-2.5 px-3 text-right">{formatNumber(s.median, 2)}</td>
                          <td className="py-2.5 px-3 text-right">{formatNumber(s.min, 2)}</td>
                          <td className="py-2.5 px-3 text-right">{formatNumber(s.max, 2)}</td>
                          <td className="py-2.5 px-3 text-right">{formatNumber(s.stdDev, 2)}</td>
                          <td className="py-2.5 px-3 text-right">{formatNumber(s.q1, 2)}</td>
                          <td className="py-2.5 px-4 text-right">{formatNumber(s.q3, 2)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </SpotlightCard>
            </section>
          )}

          {/* 5. Main Charts */}
          <section className="space-y-4">
            <h2 className="font-serif-editorial italic text-3xl text-[var(--text-primary)] print-text-black">
              Visual Highlights
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {primaryDateCol && (
                <ChartCard
                  title={`${primaryNumericCol ?? 'Record Count'} over ${primaryDateCol}`}
                  subtitle="Chronological trend"
                  className="lg:col-span-2"
                >
                  <TimeSeriesChart
                    data={timeSeriesData}
                    metricLabel={primaryNumericCol ?? 'Count'}
                  />
                </ChartCard>
              )}

              {primaryCatCol && (
                <ChartCard
                  title={`Top Categories — ${primaryCatCol}`}
                  subtitle="Top 10 values by frequency"
                >
                  <CategoryBarChart data={topCatData} color="var(--accent-lime)" />
                </ChartCard>
              )}

              {dataset.mostCorrelatedPair && (
                <ChartCard
                  title={`${dataset.mostCorrelatedPair.colA} vs ${dataset.mostCorrelatedPair.colB}`}
                  subtitle="Strongest numeric correlation"
                  rightLabel={`r = ${dataset.mostCorrelatedPair.r.toFixed(2)}`}
                >
                  <CorrelationScatterChart
                    data={scatterData}
                    colX={dataset.mostCorrelatedPair.colA}
                    colY={dataset.mostCorrelatedPair.colB}
                  />
                </ChartCard>
              )}

              {dataset.numericColumns.length >= 2 && (
                <ChartCard
                  title="Correlation Matrix"
                  subtitle="Pearson r across numeric columns"
                  className={primaryCatCol && dataset.mostCorrelatedPair ? 'lg:col-span-2' : ''}
                >
                  <CorrelationHeatmap
                    columns={dataset.numericColumns}
                    matrix={dataset.correlationMatrix}
                  />
                </ChartCard>
              )}
            </div>
          </section>

          {/* 6. Outlier Findings & 7. Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 print-break-inside-avoid">
            <SpotlightCard hoverLift={false} className="p-6">
              <h2 className="font-serif-editorial italic text-2xl text-[var(--text-primary)] mb-3 print-text-black">
                Outlier Findings (IQR Method)
              </h2>
              {report.outlierFindings.length === 0 ? (
                <p className="text-sm text-[var(--text-secondary)]">
                  No numeric columns present for IQR outlier analysis.
                </p>
              ) : (
                <div className="space-y-3">
                  {report.outlierFindings.map((item) => (
                    <div
                      key={item.column}
                      className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-2.5 last:border-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <div className="font-mono-data text-sm font-medium text-[var(--text-primary)] truncate print-text-black">
                          {item.column}
                        </div>
                        <div className="font-mono-data text-[11px] text-[var(--text-muted)] print-text-muted">
                          Fences [{formatNumber(item.lowerFence, 1)}, {formatNumber(item.upperFence, 1)}]
                        </div>
                      </div>
                      <div className="text-right shrink-0 font-mono-data">
                        <span
                          className="text-sm font-semibold"
                          style={{
                            color:
                              item.outlierCount > 0 ? 'var(--accent-coral)' : 'var(--accent-lime)',
                          }}
                        >
                          {item.outlierCount} outliers
                        </span>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {item.outlierPercent.toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </SpotlightCard>

            <SpotlightCard hoverLift={false} className="p-6">
              <h2 className="font-serif-editorial italic text-2xl text-[var(--text-primary)] mb-3 print-text-black">
                Recommendations
              </h2>
              <ul className="space-y-3">
                {report.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-[var(--text-secondary)] print-text-black">
                    <span className="font-mono-data text-xs text-[var(--accent-lime)] mt-0.5 shrink-0 print-text-black">
                      0{idx + 1}
                    </span>
                    <span className="leading-relaxed">{rec}</span>
                  </li>
                ))}
              </ul>
            </SpotlightCard>
          </div>
        </motion.article>
      )}
    </div>
  );
}
