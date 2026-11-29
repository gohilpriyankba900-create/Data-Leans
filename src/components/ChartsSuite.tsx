import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { CategoryCount, NumericStats } from '../types/data';
import {
  HistogramBin,
  RadarMetricPoint,
  ScatterPoint,
  TimeSeriesPoint,
} from '../lib/csvAnalyzer';
import { formatCompactNumber, formatNumber } from '../lib/utils';

const PALETTE = ['#C6FF3D', '#5CE1E6', '#FF6B4A', '#A3E635', '#94A3B8'];

interface TooltipPayloadItem {
  name?: string;
  value?: number | string;
  payload?: Record<string, unknown>;
}

function MonoTooltip({
  active,
  payload,
  label,
  unitLabel,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  unitLabel?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-mono-data shadow-lg">
      {label !== undefined && label !== '' && (
        <div className="text-[var(--text-muted)] mb-1 truncate max-w-[200px]">{label}</div>
      )}
      {payload.map((entry, idx) => (
        <div
          key={idx}
          className="flex items-center justify-between gap-4 text-[var(--text-primary)]"
        >
          <span className="text-[var(--text-secondary)]">{unitLabel ?? entry.name ?? 'Value'}</span>
          <span className="font-semibold text-[var(--accent-lime)]">
            {typeof entry.value === 'number' ? formatNumber(entry.value, 2) : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Categorical Charts                                                         */
/* -------------------------------------------------------------------------- */

export function CategoryBarChart({
  data,
  color = 'var(--accent-lime)',
}: {
  data: CategoryCount[];
  color?: string;
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-[240px] items-center justify-center text-xs text-[var(--text-muted)]">
        No non-null categories in current slice.
      </div>
    );
  }

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 18 }}>
          <CartesianGrid stroke="var(--grid-line)" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: 'var(--grid-line)' }}
            tickLine={false}
            interval={0}
            angle={data.length > 5 ? -18 : 0}
            textAnchor={data.length > 5 ? 'end' : 'middle'}
            height={42}
            tickFormatter={(v: string) => (v.length > 13 ? `${v.slice(0, 12)}…` : v)}
          />
          <YAxis
            tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={formatCompactNumber}
          />
          <Tooltip
            cursor={{ fill: 'var(--bg-elevated)', opacity: 0.55 }}
            content={<MonoTooltip unitLabel="Count" />}
          />
          <Bar dataKey="count" fill={color} radius={[5, 5, 0, 0]} maxBarSize={42} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryHorizontalBarChart({
  data,
  color = 'var(--accent-cyan)',
}: {
  data: CategoryCount[];
  color?: string;
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-[240px] items-center justify-center text-xs text-[var(--text-muted)]">
        No non-null categories in current slice.
      </div>
    );
  }

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 18, left: 6, bottom: 4 }}
        >
          <CartesianGrid stroke="var(--grid-line)" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: 'var(--grid-line)' }}
            tickLine={false}
            tickFormatter={formatCompactNumber}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={116}
            tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: string) => (v.length > 15 ? `${v.slice(0, 14)}…` : v)}
          />
          <Tooltip
            cursor={{ fill: 'var(--bg-elevated)', opacity: 0.55 }}
            content={({ active, payload }) => {
              if (!active || !payload || !payload.length) return null;
              const item = payload[0].payload as CategoryCount;
              return (
                <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-mono-data shadow-lg">
                  <div className="text-[var(--text-primary)] font-medium mb-1">{item.name}</div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[var(--text-muted)]">Count</span>
                    <span className="text-[var(--accent-cyan)]">
                      {item.count.toLocaleString()} ({item.percentage.toFixed(1)}%)
                    </span>
                  </div>
                </div>
              );
            }}
          />
          <Bar dataKey="count" fill={color} radius={[0, 5, 5, 0]} maxBarSize={22}>
            {data.map((_, idx) => (
              <Cell
                key={`hbar-${idx}`}
                fill={idx === 0 ? 'var(--accent-lime)' : idx === 1 ? 'var(--accent-cyan)' : color}
                fillOpacity={idx < 2 ? 0.92 : 0.68}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryDonutChart({ data }: { data: CategoryCount[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-[240px] items-center justify-center text-xs text-[var(--text-muted)]">
        No non-null categories in current slice.
      </div>
    );
  }

  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 h-[240px] w-full">
      <div className="relative h-[180px] sm:h-[220px] w-full sm:w-[54%]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="56%"
              outerRadius="84%"
              paddingAngle={3}
              stroke="none"
            >
              {data.map((_, idx) => (
                <Cell key={`slice-${idx}`} fill={PALETTE[idx % PALETTE.length]} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;
                const item = payload[0].payload as CategoryCount;
                return (
                  <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-mono-data shadow-lg">
                    <div className="text-[var(--text-primary)] font-medium">{item.name}</div>
                    <div className="text-[var(--accent-lime)] mt-0.5">
                      {item.count.toLocaleString()} ({item.percentage.toFixed(1)}%)
                    </div>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono-data text-lg font-semibold text-[var(--text-primary)]">
            {total.toLocaleString()}
          </span>
          <span className="font-mono-data text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Records
          </span>
        </div>
      </div>

      <div className="w-full sm:w-[46%] space-y-2 pr-1 overflow-y-auto max-h-[210px]">
        {data.map((item, idx) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-2 text-xs font-mono-data"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="h-2.5 w-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
              />
              <span className="truncate text-[var(--text-secondary)]" title={item.name}>
                {item.name}
              </span>
            </div>
            <span className="text-[var(--text-primary)] shrink-0">
              {item.percentage.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Numeric Distribution & Summary Charts                                      */
/* -------------------------------------------------------------------------- */

export function NumericHistogramChart({
  data,
  color = 'var(--accent-coral)',
}: {
  data: HistogramBin[];
  color?: string;
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-[240px] items-center justify-center text-xs text-[var(--text-muted)]">
        No numeric values in current slice.
      </div>
    );
  }

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 16 }}>
          <CartesianGrid stroke="var(--grid-line)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: 'var(--grid-line)' }}
            tickLine={false}
            interval="preserveStartEnd"
            tickFormatter={(v: string) => (v.length > 11 ? v.split('–')[0] : v)}
          />
          <YAxis
            tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            cursor={{ fill: 'var(--bg-elevated)', opacity: 0.55 }}
            content={<MonoTooltip unitLabel="Frequency" />}
          />
          <Bar dataKey="count" fill={color} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function NumericAreaCurveChart({
  data,
  gradientId = 'noirDistArea',
  strokeColor = '#C6FF3D',
}: {
  data: HistogramBin[];
  gradientId?: string;
  strokeColor?: string;
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-[240px] items-center justify-center text-xs text-[var(--text-muted)]">
        No numeric values in current slice.
      </div>
    );
  }

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -14, bottom: 12 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity={0.38} />
              <stop offset="95%" stopColor={strokeColor} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--grid-line)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: 'var(--grid-line)' }}
            tickLine={false}
            interval="preserveStartEnd"
            tickFormatter={(v: string) => (v.length > 11 ? v.split('–')[0] : v)}
          />
          <YAxis
            tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<MonoTooltip unitLabel="Density Count" />} />
          <Area
            type="monotone"
            dataKey="count"
            stroke={strokeColor}
            strokeWidth={2.2}
            fill={`url(#${gradientId})`}
            activeDot={{ r: 4, fill: strokeColor, stroke: '#0A0A0F', strokeWidth: 1.5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function NumericLineCurveChart({
  data,
  strokeColor = '#5CE1E6',
}: {
  data: HistogramBin[];
  strokeColor?: string;
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-[240px] items-center justify-center text-xs text-[var(--text-muted)]">
        No numeric values in current slice.
      </div>
    );
  }

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 12, left: -14, bottom: 12 }}>
          <CartesianGrid stroke="var(--grid-line)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: 'var(--grid-line)' }}
            tickLine={false}
            interval="preserveStartEnd"
            tickFormatter={(v: string) => (v.length > 11 ? v.split('–')[0] : v)}
          />
          <YAxis
            tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<MonoTooltip unitLabel="Count" />} />
          <Line
            type="monotone"
            dataKey="count"
            stroke={strokeColor}
            strokeWidth={2.2}
            dot={{ r: 3, fill: strokeColor }}
            activeDot={{ r: 5, fill: '#C6FF3D', stroke: '#0A0A0F', strokeWidth: 1.5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function NumericComposedChart({ data }: { data: HistogramBin[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-[240px] items-center justify-center text-xs text-[var(--text-muted)]">
        No numeric values in current slice.
      </div>
    );
  }

  // Add 3-point moving average trend line
  const composedData = data.map((bin, idx, arr) => {
    const prev = arr[idx - 1]?.count ?? bin.count;
    const next = arr[idx + 1]?.count ?? bin.count;
    return {
      ...bin,
      trend: Math.round(((prev + bin.count + next) / 3) * 10) / 10,
    };
  });

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={composedData} margin={{ top: 10, right: 12, left: -14, bottom: 12 }}>
          <CartesianGrid stroke="var(--grid-line)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: 'var(--grid-line)' }}
            tickLine={false}
            interval="preserveStartEnd"
            tickFormatter={(v: string) => (v.length > 11 ? v.split('–')[0] : v)}
          />
          <YAxis
            tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            content={({ active, payload, label }) => {
              if (!active || !payload || !payload.length) return null;
              return (
                <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-mono-data shadow-lg">
                  <div className="text-[var(--text-muted)] mb-1">{label}</div>
                  {payload.map((item, i) => (
                    <div key={i} className="flex justify-between gap-4">
                      <span className="text-[var(--text-secondary)]">
                        {item.dataKey === 'trend' ? 'Smoothed' : 'Bin Count'}
                      </span>
                      <span
                        className="font-semibold"
                        style={{
                          color:
                            item.dataKey === 'trend' ? 'var(--accent-lime)' : 'var(--accent-cyan)',
                        }}
                      >
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              );
            }}
          />
          <Bar dataKey="count" fill="#5CE1E6" fillOpacity={0.55} radius={[4, 4, 0, 0]} />
          <Line
            type="monotone"
            dataKey="trend"
            stroke="#C6FF3D"
            strokeWidth={2.2}
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function NumericRadialGaugeChart({ stats }: { stats: NumericStats | null }) {
  if (!stats) {
    return (
      <div className="flex h-[240px] items-center justify-center text-xs text-[var(--text-muted)]">
        No numeric values in current slice.
      </div>
    );
  }

  const ratioPct =
    stats.max > 0
      ? Math.max(0, Math.min(100, (stats.mean / stats.max) * 100))
      : stats.mean === stats.max
        ? 100
        : 0;

  const gaugeData = [
    { name: 'Max Baseline', value: 100, fill: 'var(--bg-elevated)' },
    { name: 'Average vs Max', value: Math.round(ratioPct * 10) / 10, fill: '#FF6B4A' },
  ];

  return (
    <div className="flex flex-col justify-between h-[240px] w-full">
      <div className="relative flex-1 min-h-[168px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%"
            cy="72%"
            innerRadius="64%"
            outerRadius="98%"
            barSize={14}
            data={gaugeData}
            startAngle={180}
            endAngle={0}
          >
            <RadialBar dataKey="value" cornerRadius={8} background={false} />
            <Tooltip
              content={({ active }) => {
                if (!active) return null;
                return (
                  <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-mono-data shadow-lg">
                    <div className="text-[var(--text-muted)]">Average / Max</div>
                    <div className="text-[var(--accent-coral)] font-semibold">
                      {formatNumber(stats.mean, 2)} / {formatNumber(stats.max, 2)} (
                      {ratioPct.toFixed(1)}%)
                    </div>
                  </div>
                );
              }}
            />
          </RadialBarChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-col items-center">
          <span className="font-mono-data text-2xl font-bold text-[var(--text-primary)]">
            {ratioPct.toFixed(1)}%
          </span>
          <span className="font-mono-data text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Mean of Max
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--border-subtle)] text-center font-mono-data">
        <div>
          <div className="text-[10px] uppercase text-[var(--text-muted)]">Min</div>
          <div className="text-xs font-semibold text-[var(--text-primary)]">
            {formatCompactNumber(stats.min)}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-[var(--text-muted)]">Average</div>
          <div className="text-xs font-semibold text-[var(--accent-coral)]">
            {formatCompactNumber(stats.mean)}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-[var(--text-muted)]">Max</div>
          <div className="text-xs font-semibold text-[var(--accent-lime)]">
            {formatCompactNumber(stats.max)}
          </div>
        </div>
      </div>
    </div>
  );
}

export function NumericBoxPlotChart({ stats }: { stats: NumericStats | null }) {
  if (!stats) {
    return (
      <div className="flex h-[240px] items-center justify-center text-xs text-[var(--text-muted)]">
        No numeric values in current slice.
      </div>
    );
  }

  const span = stats.max - stats.min || 1;
  const pct = (v: number) => Math.max(0, Math.min(100, ((v - stats.min) / span) * 100));

  const q1Pct = pct(stats.q1);
  const medPct = pct(stats.median);
  const meanPct = pct(stats.mean);
  const q3Pct = pct(stats.q3);

  const summaryCells = [
    { label: 'Min', value: stats.min, color: 'var(--text-secondary)' },
    { label: 'Q1', value: stats.q1, color: 'var(--accent-cyan)' },
    { label: 'Median', value: stats.median, color: 'var(--accent-lime)' },
    { label: 'Q3', value: stats.q3, color: 'var(--accent-cyan)' },
    { label: 'Max', value: stats.max, color: 'var(--accent-coral)' },
  ];

  return (
    <div className="flex flex-col justify-between h-[240px] w-full py-2">
      {/* Legend */}
      <div className="flex items-center justify-between text-[11px] font-mono-data text-[var(--text-muted)]">
        <span>IQR Spread: {formatNumber(stats.iqr, 2)}</span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-0.5 bg-[var(--accent-lime)]" />
            Median
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--accent-coral)]" />
            Mean
          </span>
        </div>
      </div>

      {/* Box-Plot Whisker Graphic */}
      <div className="relative h-24 w-full px-2 flex items-center">
        <div className="relative w-full h-14">
          {/* Full Min -> Max Whisker Line */}
          <div
            className="absolute top-1/2 -translate-y-1/2 h-[2px] bg-[var(--border-strong)]"
            style={{ left: '0%', width: '100%' }}
          />
          {/* Min Cap */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[2px] bg-[var(--text-muted)]" />
          {/* Max Cap */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 h-5 w-[2px] bg-[var(--accent-coral)]" />

          {/* IQR Box (Q1 -> Q3) */}
          <div
            className="absolute top-1/2 -translate-y-1/2 h-11 rounded-md border border-[var(--accent-cyan)] bg-[var(--accent-cyan)]/20"
            style={{
              left: `${q1Pct}%`,
              width: `${Math.max(2, q3Pct - q1Pct)}%`,
            }}
            title={`IQR: ${formatNumber(stats.q1, 2)} – ${formatNumber(stats.q3, 2)}`}
          />

          {/* Median Vertical Line */}
          <div
            className="absolute top-1/2 -translate-y-1/2 h-12 w-[3px] rounded-full bg-[var(--accent-lime)]"
            style={{ left: `calc(${medPct}% - 1.5px)` }}
            title={`Median: ${formatNumber(stats.median, 2)}`}
          />

          {/* Mean Dot */}
          <div
            className="absolute top-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-[var(--bg-surface)] bg-[var(--accent-coral)]"
            style={{ left: `calc(${meanPct}% - 6px)` }}
            title={`Mean: ${formatNumber(stats.mean, 2)}`}
          />
        </div>
      </div>

      {/* 5-Number Summary Grid */}
      <div className="grid grid-cols-5 gap-1.5 pt-2 border-t border-[var(--border-subtle)] text-center font-mono-data">
        {summaryCells.map((cell) => (
          <div key={cell.label} className="min-w-0">
            <div className="text-[10px] uppercase text-[var(--text-muted)]">{cell.label}</div>
            <div className="text-xs font-semibold truncate" style={{ color: cell.color }}>
              {formatCompactNumber(cell.value)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NumericBulletChart({ stats }: { stats: NumericStats | null }) {
  if (!stats) {
    return (
      <div className="flex h-[240px] items-center justify-center text-xs text-[var(--text-muted)]">
        No numeric values in current slice.
      </div>
    );
  }

  const maxVal = stats.max || 1;
  const rows = [
    { label: 'Q1 (25th)', val: stats.q1, color: '#5CE1E6' },
    { label: 'Median', val: stats.median, color: '#C6FF3D' },
    { label: 'Mean', val: stats.mean, color: '#FF6B4A' },
    { label: 'Q3 (75th)', val: stats.q3, color: '#5CE1E6' },
  ];

  return (
    <div className="flex flex-col justify-center gap-3.5 h-[240px] w-full">
      {rows.map((row) => {
        const pct =
          stats.max > stats.min
            ? Math.max(2, Math.min(100, ((row.val - stats.min) / (maxVal - stats.min)) * 100))
            : 100;
        return (
          <div key={row.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs font-mono-data">
              <span className="text-[var(--text-secondary)]">{row.label}</span>
              <span className="font-semibold text-[var(--text-primary)]">
                {formatNumber(row.val, 2)}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: row.color }}
              />
            </div>
          </div>
        );
      })}
      <div className="flex justify-between text-[11px] font-mono-data text-[var(--text-muted)] pt-1">
        <span>Floor: {formatNumber(stats.min, 1)}</span>
        <span>Ceiling: {formatNumber(stats.max, 1)}</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Date, Scatter & Radar Charts                                               */
/* -------------------------------------------------------------------------- */

export function TimeSeriesChart({
  data,
  metricLabel,
  variant = 'area',
}: {
  data: TimeSeriesPoint[];
  metricLabel: string;
  variant?: 'area' | 'line' | 'bar';
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-[250px] items-center justify-center text-xs text-[var(--text-muted)]">
        No valid date entries in current slice.
      </div>
    );
  }

  if (variant === 'bar') {
    return (
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 12, left: -8, bottom: 8 }}>
            <CartesianGrid stroke="var(--grid-line)" vertical={false} />
            <XAxis
              dataKey="dateLabel"
              tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              axisLine={{ stroke: 'var(--grid-line)' }}
              tickLine={false}
              minTickGap={28}
            />
            <YAxis
              tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={formatCompactNumber}
            />
            <Tooltip content={<MonoTooltip unitLabel={metricLabel} />} />
            <Bar dataKey="value" fill="#5CE1E6" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (variant === 'line') {
    return (
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 12, left: -8, bottom: 8 }}>
            <CartesianGrid stroke="var(--grid-line)" vertical={false} />
            <XAxis
              dataKey="dateLabel"
              tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              axisLine={{ stroke: 'var(--grid-line)' }}
              tickLine={false}
              minTickGap={28}
            />
            <YAxis
              tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={formatCompactNumber}
            />
            <Tooltip content={<MonoTooltip unitLabel={metricLabel} />} />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#C6FF3D"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: '#C6FF3D', stroke: '#0A0A0F', strokeWidth: 1.5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -8, bottom: 8 }}>
          <defs>
            <linearGradient id="noirAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5CE1E6" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#5CE1E6" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--grid-line)" vertical={false} />
          <XAxis
            dataKey="dateLabel"
            tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: 'var(--grid-line)' }}
            tickLine={false}
            minTickGap={28}
          />
          <YAxis
            tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={formatCompactNumber}
          />
          <Tooltip content={<MonoTooltip unitLabel={metricLabel} />} />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#5CE1E6"
            strokeWidth={2}
            fill="url(#noirAreaGradient)"
            activeDot={{ r: 4, fill: '#C6FF3D', stroke: '#0A0A0F', strokeWidth: 1.5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CorrelationScatterChart({
  data,
  colX,
  colY,
}: {
  data: ScatterPoint[];
  colX: string;
  colY: string;
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-[240px] items-center justify-center text-xs text-[var(--text-muted)]">
        Insufficient numeric pairs in current slice.
      </div>
    );
  }

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 10, right: 14, left: -8, bottom: 8 }}>
          <CartesianGrid stroke="var(--grid-line)" />
          <XAxis
            type="number"
            dataKey="x"
            name={colX}
            tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: 'var(--grid-line)' }}
            tickLine={false}
            tickFormatter={formatCompactNumber}
          />
          <YAxis
            type="number"
            dataKey="y"
            name={colY}
            tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={formatCompactNumber}
          />
          <ZAxis range={[36, 36]} />
          <Tooltip
            cursor={{ strokeDasharray: '3 3', stroke: 'var(--border-strong)' }}
            content={({ active, payload }) => {
              if (!active || !payload || !payload.length) return null;
              const pt = payload[0].payload as ScatterPoint;
              return (
                <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-mono-data shadow-lg">
                  <div className="flex justify-between gap-4">
                    <span className="text-[var(--text-muted)]">{colX}</span>
                    <span className="text-[var(--accent-lime)]">{formatNumber(pt.x, 2)}</span>
                  </div>
                  <div className="flex justify-between gap-4 mt-0.5">
                    <span className="text-[var(--text-muted)]">{colY}</span>
                    <span className="text-[var(--accent-cyan)]">{formatNumber(pt.y, 2)}</span>
                  </div>
                </div>
              );
            }}
          />
          <Scatter data={data} fill="var(--accent-lime)" fillOpacity={0.78} />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

export function NumericRadarChart({
  data,
  allStats,
}: {
  data: RadarMetricPoint[];
  allStats?: Array<{ column: string; stats: NumericStats }>;
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-[250px] items-center justify-center text-xs text-[var(--text-muted)]">
        Numeric columns are required for the radar comparison.
      </div>
    );
  }

  // If fewer than 3 numeric columns, expand axes with normalized median & Q3 so the radar forms a readable polygon
  const radarData =
    data.length >= 3
      ? data.map((d) => ({
          axis: d.metric,
          fullLabel: d.fullMetric,
          score: d.normalized,
          actual: d.mean,
          kind: 'Mean',
        }))
      : (allStats ?? []).flatMap(({ column, stats }) => {
          const span = stats.max - stats.min || 1;
          const normMean = Math.max(0, Math.min(100, ((stats.mean - stats.min) / span) * 100));
          const normQ3 = Math.max(0, Math.min(100, ((stats.q3 - stats.min) / span) * 100));
          const short = column.length > 9 ? `${column.slice(0, 8)}…` : column;
          return [
            {
              axis: `${short} Mean`,
              fullLabel: `${column} (Mean)`,
              score: Math.round(normMean * 10) / 10,
              actual: stats.mean,
              kind: 'Mean',
            },
            {
              axis: `${short} Q3`,
              fullLabel: `${column} (Q3)`,
              score: Math.round(normQ3 * 10) / 10,
              actual: stats.q3,
              kind: 'Q3',
            },
          ];
        });

  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="52%" outerRadius="72%" data={radarData}>
          <PolarGrid stroke="var(--grid-line)" />
          <PolarAngleAxis
            dataKey="axis"
            tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: 'var(--text-muted)', fontSize: 9, fontFamily: 'JetBrains Mono' }}
            tickCount={4}
            axisLine={false}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload || !payload.length) return null;
              const item = payload[0].payload as {
                fullLabel: string;
                score: number;
                actual: number;
                kind: string;
              };
              return (
                <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-mono-data shadow-lg">
                  <div className="text-[var(--text-primary)] font-medium">{item.fullLabel}</div>
                  <div className="flex justify-between gap-4 mt-1">
                    <span className="text-[var(--text-muted)]">Normalized</span>
                    <span className="text-[var(--accent-lime)]">{item.score.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[var(--text-muted)]">Actual {item.kind}</span>
                    <span className="text-[var(--accent-cyan)]">{formatNumber(item.actual, 2)}</span>
                  </div>
                </div>
              );
            }}
          />
          <Radar
            name="Normalized"
            dataKey="score"
            stroke="#C6FF3D"
            strokeWidth={2}
            fill="#C6FF3D"
            fillOpacity={0.22}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
