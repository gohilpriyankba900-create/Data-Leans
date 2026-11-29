import { useEffect, useMemo, useState } from 'react';
import { Filter, RotateCcw } from 'lucide-react';
import { useData } from '../context/DataContext';
import { KpiCard } from '../components/KpiCard';
import { ChartCard } from '../components/ChartCard';
import { EmptyState } from '../components/EmptyState';
import { CorrelationHeatmap } from '../components/CorrelationHeatmap';
import {
  CategoryBarChart,
  CategoryDonutChart,
  CategoryHorizontalBarChart,
  CorrelationScatterChart,
  NumericAreaCurveChart,
  NumericBoxPlotChart,
  NumericBulletChart,
  NumericComposedChart,
  NumericHistogramChart,
  NumericLineCurveChart,
  NumericRadarChart,
  NumericRadialGaugeChart,
  TimeSeriesChart,
} from '../components/ChartsSuite';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Button } from '../components/ui/button';
import {
  buildCategoryTop10,
  buildFilteredNumericStats,
  buildHistogram,
  buildNormalizedRadarData,
  buildScatterPoints,
  buildTimeSeries,
  computePearsonCorrelation,
  isMissingValue,
  parseNumericValue,
} from '../lib/csvAnalyzer';
import { NumericStats } from '../types/data';

type NumericChartType =
  | 'dist-area'
  | 'radial-gauge'
  | 'box-plot'
  | 'dist-line'
  | 'composed'
  | 'bullet'
  | 'histogram';

type CategoricalChartType = 'donut' | 'hbar' | 'vbar';
type DateChartType = 'time-area' | 'time-line' | 'time-bar';
type ScatterChartType = 'scatter' | 'corr-bars';
type RadarChartType = 'radar' | 'radar-bars';

type AnyChartType =
  | NumericChartType
  | CategoricalChartType
  | DateChartType
  | ScatterChartType
  | RadarChartType
  | 'heatmap';

interface ChartOption {
  value: AnyChartType;
  label: string;
}

const NUMERIC_OPTIONS: ChartOption[] = [
  { value: 'dist-area', label: 'Area Curve' },
  { value: 'radial-gauge', label: 'Radial Gauge' },
  { value: 'box-plot', label: 'Box Plot' },
  { value: 'dist-line', label: 'Line Curve' },
  { value: 'composed', label: 'Bar + Line' },
  { value: 'bullet', label: 'Bullet Bars' },
  { value: 'histogram', label: 'Histogram' },
];

const CATEGORICAL_OPTIONS: ChartOption[] = [
  { value: 'donut', label: 'Donut' },
  { value: 'hbar', label: 'Horizontal Bar' },
  { value: 'vbar', label: 'Vertical Bar' },
];

const DATE_OPTIONS: ChartOption[] = [
  { value: 'time-area', label: 'Area Line' },
  { value: 'time-line', label: 'Line' },
  { value: 'time-bar', label: 'Bar' },
];

const SCATTER_OPTIONS: ChartOption[] = [
  { value: 'scatter', label: 'Scatter Plot' },
  { value: 'corr-bars', label: 'Ranked Bars' },
];

const RADAR_OPTIONS: ChartOption[] = [
  { value: 'radar', label: 'Radar' },
  { value: 'radar-bars', label: 'Normalized Bars' },
];

interface DashboardCardSpec {
  id: string;
  kind: 'date' | 'scatter' | 'numeric' | 'categorical' | 'radar';
  column?: string;
  title: string;
  subtitle: string;
  defaultType: AnyChartType;
  options: ChartOption[];
  spanClass: string;
  numericIndex?: number;
}

function ChartTypeSwitcher({
  value,
  options,
  onChange,
  label,
}: {
  value: AnyChartType;
  options: ChartOption[];
  onChange: (next: AnyChartType) => void;
  label: string;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as AnyChartType)}>
      <SelectTrigger
        aria-label={`Change chart type for ${label}`}
        className="h-7 w-[124px] px-2 py-1 text-[11px] font-mono-data bg-[var(--bg-elevated)]/70 border-[var(--border-subtle)]"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value} className="text-xs font-mono-data">
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function DashboardPage() {
  const { dataset, activeFilter, setActiveFilter, resetFilter, filteredRows } = useData();
  const [chartOverrides, setChartOverrides] = useState<Record<string, AnyChartType>>({});

  // Reset user chart-type overrides whenever a new CSV dataset is loaded
  useEffect(() => {
    setChartOverrides({});
  }, [dataset?.id]);

  // Columns suitable for dropdown filtering
  const filterableColumns = useMemo(() => {
    if (!dataset) return [];
    const preferred = dataset.profiles.filter(
      (p) => !p.isAllNull && (p.type !== 'numeric' || p.uniqueCount <= 40)
    );
    return preferred.length > 0 ? preferred : dataset.profiles.filter((p) => !p.isAllNull);
  }, [dataset]);

  const filterValueOptions = useMemo(() => {
    if (!dataset || !activeFilter.column) return [];
    const set = new Set<string>();
    for (const r of dataset.rows) {
      const val = r[activeFilter.column];
      if (!isMissingValue(val)) {
        set.add(val);
      }
      if (set.size >= 80) break;
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [dataset, activeFilter.column]);

  // Dynamic KPIs reflecting active filter
  const kpiMetrics = useMemo(() => {
    if (!dataset) return null;
    const rows = filteredRows;
    let missingCells = 0;
    const totalCells = rows.length * dataset.columnCount;

    for (const row of rows) {
      for (const col of dataset.columns) {
        if (isMissingValue(row[col])) missingCells++;
      }
    }

    const seen = new Set<string>();
    let dups = 0;
    for (const row of rows) {
      const key = dataset.columns.map((c) => row[c]).join('\u0001');
      if (seen.has(key)) dups++;
      else seen.add(key);
    }

    const missingPct = totalCells > 0 ? (missingCells / totalCells) * 100 : 0;

    const primaryNum = dataset.numericColumns[0];
    const spark: number[] = [];
    if (primaryNum && rows.length > 1) {
      const stride = Math.max(1, Math.floor(rows.length / 16));
      for (let i = 0; i < rows.length; i += stride) {
        const val = parseNumericValue(rows[i][primaryNum]);
        if (val !== null) spark.push(val);
        if (spark.length >= 16) break;
      }
    }

    return {
      rows: rows.length,
      columns: dataset.columnCount,
      missingPct,
      duplicates: dups,
      numericCount: dataset.numericColumns.length,
      categoricalCount: dataset.categoricalColumns.length,
      spark,
    };
  }, [dataset, filteredRows]);

  // Filtered correlation pair & matrix
  const filteredCorrelation = useMemo(() => {
    if (!dataset || dataset.numericColumns.length < 2) {
      return { matrix: {}, pair: null };
    }
    if (activeFilter.value === '__all__') {
      return {
        matrix: dataset.correlationMatrix,
        pair: dataset.mostCorrelatedPair,
      };
    }

    const cols = dataset.numericColumns.slice(0, 12);
    const matrix: Record<string, Record<string, number>> = {};
    let bestPair: { colA: string; colB: string; r: number } | null = null;

    for (const c of cols) {
      matrix[c] = { [c]: 1 };
    }

    for (let i = 0; i < cols.length; i++) {
      for (let j = i + 1; j < cols.length; j++) {
        const r = computePearsonCorrelation(filteredRows, cols[i], cols[j]);
        const val = r ?? 0;
        matrix[cols[i]][cols[j]] = val;
        matrix[cols[j]][cols[i]] = val;
        if (r !== null && (!bestPair || Math.abs(r) > Math.abs(bestPair.r))) {
          bestPair = { colA: cols[i], colB: cols[j], r };
        }
      }
    }

    return { matrix, pair: bestPair ?? dataset.mostCorrelatedPair };
  }, [dataset, filteredRows, activeFilter.value]);

  // Build differentiated bento cards with guaranteed non-repeating neighboring chart types
  const cardSpecs = useMemo<DashboardCardSpec[]>(() => {
    if (!dataset) return [];

    const specs: DashboardCardSpec[] = [];
    const primaryDateCol = dataset.dateColumns[0] ?? null;
    const primaryNumericCol = dataset.numericColumns[0] ?? null;

    if (primaryDateCol) {
      specs.push({
        id: `date-${primaryDateCol}`,
        kind: 'date',
        column: primaryDateCol,
        title: `${primaryNumericCol ?? 'Record Volume'} over time`,
        subtitle: `Chronological trend by ${primaryDateCol}`,
        defaultType: 'time-area',
        options: DATE_OPTIONS,
        spanClass: filteredCorrelation.pair
          ? 'md:col-span-2 xl:col-span-8'
          : 'md:col-span-2 xl:col-span-12',
      });
    }

    if (filteredCorrelation.pair) {
      specs.push({
        id: 'top-correlation-scatter',
        kind: 'scatter',
        title: `${filteredCorrelation.pair.colA} vs ${filteredCorrelation.pair.colB}`,
        subtitle: `Top correlated pair · r = ${filteredCorrelation.pair.r.toFixed(2)}`,
        defaultType: 'scatter',
        options: SCATTER_OPTIONS,
        spanClass: primaryDateCol ? 'xl:col-span-4' : 'xl:col-span-6',
      });
    }

    const visibleNumCols = dataset.numericColumns.slice(0, 6);
    const visibleCatCols = dataset.categoricalColumns
      .filter((c) => !dataset.profiles.find((p) => p.name === c)?.isAllNull)
      .slice(0, 6);

    const fourthPlusRotation: NumericChartType[] = ['dist-line', 'composed', 'bullet'];

    const numericCards: DashboardCardSpec[] = visibleNumCols.map((col, idx) => {
      let defaultType: NumericChartType;
      let subtitle: string;
      if (idx === 0) {
        defaultType = 'dist-area';
        subtitle = 'Distribution curve across bins';
      } else if (idx === 1) {
        defaultType = 'radial-gauge';
        subtitle = 'Average vs maximum benchmark';
      } else if (idx === 2) {
        defaultType = 'box-plot';
        subtitle = 'Min, Q1, median, Q3 & max range';
      } else {
        defaultType = fourthPlusRotation[(idx - 3) % fourthPlusRotation.length];
        subtitle =
          defaultType === 'dist-line'
            ? 'Frequency trend line'
            : defaultType === 'composed'
              ? 'Frequency bars + smoothed trend'
              : 'Quartile & average bullet range';
      }

      return {
        id: `num-${col}`,
        kind: 'numeric',
        column: col,
        numericIndex: idx,
        title: col,
        subtitle,
        defaultType,
        options: NUMERIC_OPTIONS,
        spanClass: 'xl:col-span-6',
      };
    });

    const categoricalCards: DashboardCardSpec[] = visibleCatCols.map((col) => {
      const prof = dataset.profiles.find((p) => p.name === col);
      const uniqueCount = prof?.uniqueCount ?? 0;
      const isCompact = uniqueCount >= 2 && uniqueCount <= 4;
      return {
        id: `cat-${col}`,
        kind: 'categorical',
        column: col,
        title: col,
        subtitle: isCompact
          ? `${uniqueCount} segments · proportion breakdown`
          : `Top 10 of ${uniqueCount.toLocaleString()} categories`,
        defaultType: isCompact ? 'donut' : 'hbar',
        options: CATEGORICAL_OPTIONS,
        spanClass: isCompact ? 'xl:col-span-5' : 'xl:col-span-7',
      };
    });

    // Interleave numeric and categorical cards cleanly so adjacent cards stay visually diverse
    const interleaved: DashboardCardSpec[] = [];
    const maxLen = Math.max(numericCards.length, categoricalCards.length);
    for (let i = 0; i < maxLen; i++) {
      if (numericCards[i]) interleaved.push(numericCards[i]);
      if (categoricalCards[i]) interleaved.push(categoricalCards[i]);
    }

    // Assign mixed bento spans for paired rows (7+5, 4+8, 5+7...)
    const spanPairs: Array<[string, string]> = [
      ['xl:col-span-7', 'xl:col-span-5'],
      ['xl:col-span-4', 'xl:col-span-8'],
      ['xl:col-span-5', 'xl:col-span-7'],
      ['xl:col-span-8', 'xl:col-span-4'],
    ];

    for (let i = 0; i < interleaved.length; i += 2) {
      const pairSpans = spanPairs[(i / 2) % spanPairs.length];
      if (interleaved[i + 1]) {
        interleaved[i].spanClass = pairSpans[0];
        interleaved[i + 1].spanClass = pairSpans[1];
      } else {
        // Odd leftover card: if Radar follows, pair them; otherwise span full width
        interleaved[i].spanClass =
          dataset.numericColumns.length >= 2 ? 'xl:col-span-6' : 'md:col-span-2 xl:col-span-12';
      }
    }

    specs.push(...interleaved);

    // All numeric columns together: Radar chart
    if (dataset.numericColumns.length >= 2) {
      const hasOddPreceding = interleaved.length % 2 === 1;
      specs.push({
        id: 'all-numeric-radar',
        kind: 'radar',
        title: 'Numeric Profile Radar',
        subtitle:
          dataset.numericColumns.length >= 3
            ? 'Normalized averages (0–100% of range) across numeric columns'
            : 'Normalized mean & Q3 comparison across numeric columns',
        defaultType: 'radar',
        options: RADAR_OPTIONS,
        spanClass: hasOddPreceding ? 'xl:col-span-6' : 'md:col-span-2 xl:col-span-12',
      });
    }

    // Guarantee NO TWO NEIGHBORING CARDS share the same chart type
    for (let i = 1; i < specs.length; i++) {
      const prevType = chartOverrides[specs[i - 1].id] ?? specs[i - 1].defaultType;
      const currType = chartOverrides[specs[i].id] ?? specs[i].defaultType;
      if (prevType === currType && !chartOverrides[specs[i].id]) {
        const nextChoice = specs[i].options.find((opt) => opt.value !== prevType);
        if (nextChoice) {
          specs[i].defaultType = nextChoice.value;
        }
      }
    }

    return specs;
  }, [dataset, filteredCorrelation.pair, chartOverrides]);

  // Precompute stats per numeric column for filtered rows
  const filteredNumericStatsMap = useMemo(() => {
    const map = new Map<string, NumericStats | null>();
    if (!dataset) return map;
    for (const col of dataset.numericColumns.slice(0, 8)) {
      map.set(col, buildFilteredNumericStats(filteredRows, col));
    }
    return map;
  }, [dataset, filteredRows]);

  const radarData = useMemo(() => {
    if (!dataset || dataset.numericColumns.length < 2) return [];
    return buildNormalizedRadarData(filteredRows, dataset.numericColumns);
  }, [dataset, filteredRows]);

  const radarStatsList = useMemo(() => {
    if (!dataset) return [];
    return dataset.numericColumns
      .slice(0, 8)
      .map((col) => ({ col, stats: filteredNumericStatsMap.get(col) ?? null }))
      .filter((x): x is { col: string; stats: NumericStats } => x.stats !== null)
      .map((x) => ({ column: x.col, stats: x.stats }));
  }, [dataset, filteredNumericStatsMap]);

  if (!dataset || !kpiMetrics) {
    return (
      <EmptyState
        title="No dataset loaded yet"
        description="Drop a CSV file or load our built-in sales dataset to unlock interactive bento charts, radial gauges, box plots, and correlation heatmaps."
      />
    );
  }

  const isFiltered = Boolean(activeFilter.column && activeFilter.value !== '__all__');
  const primaryNumericCol = dataset.numericColumns[0] ?? null;

  const renderCardBody = (spec: DashboardCardSpec, activeType: AnyChartType) => {
    if (spec.kind === 'date' && spec.column) {
      const variant =
        activeType === 'time-line' ? 'line' : activeType === 'time-bar' ? 'bar' : 'area';
      return (
        <TimeSeriesChart
          data={buildTimeSeries(filteredRows, spec.column, primaryNumericCol)}
          metricLabel={primaryNumericCol ?? 'Count'}
          variant={variant}
        />
      );
    }

    if (spec.kind === 'scatter' && filteredCorrelation.pair) {
      if (activeType === 'corr-bars') {
        const pairData = dataset.correlations.slice(0, 6).map((c) => ({
          name: `${c.colA}×${c.colB}`,
          count: Math.round(Math.abs(c.r) * 100),
          percentage: Math.abs(c.r) * 100,
        }));
        return <CategoryHorizontalBarChart data={pairData} color="var(--accent-lime)" />;
      }
      return (
        <CorrelationScatterChart
          data={buildScatterPoints(
            filteredRows,
            filteredCorrelation.pair.colA,
            filteredCorrelation.pair.colB
          )}
          colX={filteredCorrelation.pair.colA}
          colY={filteredCorrelation.pair.colB}
        />
      );
    }

    if (spec.kind === 'categorical' && spec.column) {
      const catData = buildCategoryTop10(filteredRows, spec.column);
      if (activeType === 'donut') {
        return <CategoryDonutChart data={catData} />;
      }
      if (activeType === 'vbar') {
        return <CategoryBarChart data={catData} color="var(--accent-lime)" />;
      }
      return <CategoryHorizontalBarChart data={catData} color="var(--accent-cyan)" />;
    }

    if (spec.kind === 'numeric' && spec.column) {
      const stats = filteredNumericStatsMap.get(spec.column) ?? null;
      const bins = buildHistogram(filteredRows, spec.column);

      switch (activeType) {
        case 'radial-gauge':
          return <NumericRadialGaugeChart stats={stats} />;
        case 'box-plot':
          return <NumericBoxPlotChart stats={stats} />;
        case 'dist-line':
          return <NumericLineCurveChart data={bins} strokeColor="#5CE1E6" />;
        case 'composed':
          return <NumericComposedChart data={bins} />;
        case 'bullet':
          return <NumericBulletChart stats={stats} />;
        case 'histogram':
          return <NumericHistogramChart data={bins} color="var(--accent-coral)" />;
        case 'dist-area':
        default:
          return (
            <NumericAreaCurveChart
              data={bins}
              gradientId={`area-${spec.id}`}
              strokeColor="#C6FF3D"
            />
          );
      }
    }

    if (spec.kind === 'radar') {
      if (activeType === 'radar-bars') {
        const barData = radarData.map((r) => ({
          name: r.fullMetric,
          count: Math.round(r.normalized),
          percentage: r.normalized,
        }));
        return <CategoryHorizontalBarChart data={barData} color="var(--accent-lime)" />;
      }
      return <NumericRadarChart data={radarData} allStats={radarStatsList} />;
    }

    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header + Single Global Dropdown Filter */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="font-mono-data text-xs uppercase tracking-wider text-[var(--text-muted)]">
            Overview · {dataset.fileName}
          </p>
          <h1 className="font-serif-editorial italic text-4xl sm:text-5xl text-[var(--text-primary)] mt-1">
            Visual Dashboard
          </h1>
        </div>

        {filterableColumns.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2">
            <div className="flex items-center gap-1.5 px-2 font-mono-data text-xs text-[var(--text-muted)]">
              <Filter className="h-3.5 w-3.5 text-[var(--accent-lime)]" />
              <span>Slice</span>
            </div>

            <div className="w-40">
              <Select
                value={activeFilter.column}
                onValueChange={(col) => setActiveFilter({ column: col, value: '__all__' })}
              >
                <SelectTrigger className="h-9 text-xs font-mono-data" aria-label="Filter column">
                  <SelectValue placeholder="Column" />
                </SelectTrigger>
                <SelectContent>
                  {filterableColumns.map((col) => (
                    <SelectItem key={col.name} value={col.name}>
                      {col.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-44">
              <Select
                value={activeFilter.value}
                onValueChange={(val) =>
                  setActiveFilter({ column: activeFilter.column, value: val })
                }
              >
                <SelectTrigger className="h-9 text-xs font-mono-data" aria-label="Filter value">
                  <SelectValue placeholder="All values" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">All values</SelectItem>
                  {filterValueOptions.map((val) => (
                    <SelectItem key={val} value={val}>
                      {val}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {isFiltered && (
              <Button variant="ghost" size="sm" onClick={resetFilter} className="h-9">
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            )}
          </div>
        )}
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard
          index={0}
          label="Rows"
          value={kpiMetrics.rows}
          accent="lime"
          sparkline={kpiMetrics.spark}
          hint={isFiltered ? `Filtered from ${dataset.rowCount}` : 'Total records'}
        />
        <KpiCard
          index={1}
          label="Columns"
          value={kpiMetrics.columns}
          accent="cyan"
          hint={`${dataset.dateColumns.length} date detected`}
        />
        <KpiCard
          index={2}
          label="Missing"
          value={kpiMetrics.missingPct}
          suffix="%"
          decimals={1}
          accent="coral"
          hint="Across all cells"
        />
        <KpiCard
          index={3}
          label="Duplicates"
          value={kpiMetrics.duplicates}
          accent="coral"
          hint="Exact row matches"
        />
        <KpiCard
          index={4}
          label="Numeric Cols"
          value={kpiMetrics.numericCount}
          accent="lime"
          hint="Quantified metrics"
        />
        <KpiCard
          index={5}
          label="Categorical"
          value={kpiMetrics.categoricalCount}
          accent="cyan"
          hint="Dimension fields"
        />
      </div>

      {/* Bento Grid with Mixed Sizes & Non-Repeating Chart Types */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">
        {cardSpecs.map((spec, idx) => {
          const activeType = chartOverrides[spec.id] ?? spec.defaultType;
          return (
            <ChartCard
              key={spec.id}
              index={idx}
              title={spec.title}
              subtitle={spec.subtitle}
              className={spec.spanClass}
              headerRight={
                <ChartTypeSwitcher
                  value={activeType}
                  options={spec.options}
                  label={spec.title}
                  onChange={(next) =>
                    setChartOverrides((prev) => ({
                      ...prev,
                      [spec.id]: next,
                    }))
                  }
                />
              }
            >
              {renderCardBody(spec, activeType)}
            </ChartCard>
          );
        })}

        {/* Correlation Heatmap always anchored at the bottom */}
        {dataset.numericColumns.length >= 2 && (
          <ChartCard
            index={cardSpecs.length}
            title="Correlation Heatmap"
            subtitle="Coral (-1) to Ink (0) to Lime (+1)"
            rightLabel={`${Math.min(10, dataset.numericColumns.length)} vars`}
            className="md:col-span-2 xl:col-span-12"
          >
            <CorrelationHeatmap
              columns={dataset.numericColumns}
              matrix={filteredCorrelation.matrix}
            />
          </ChartCard>
        )}
      </div>
    </div>
  );
}
