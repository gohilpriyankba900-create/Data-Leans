import { useState } from 'react';
import { useData } from '../context/DataContext';

interface CorrelationHeatmapProps {
  columns: string[];
  matrix: Record<string, Record<string, number>>;
}

function interpolateDivergingColor(r: number, isDark: boolean): string {
  const clamped = Math.max(-1, Math.min(1, r));
  // Coral (#FF6B4A = 255, 107, 74) -> Ink (#181824 = 24, 24, 36) / Paper (#E8E4D8 = 232, 228, 216) -> Lime (#C6FF3D = 198, 255, 61)
  const neutral = isDark ? [24, 24, 36] : [232, 228, 216];
  const target = clamped >= 0 ? [198, 255, 61] : [255, 107, 74];
  const t = Math.abs(clamped);

  const red = Math.round(neutral[0] + (target[0] - neutral[0]) * t);
  const green = Math.round(neutral[1] + (target[1] - neutral[1]) * t);
  const blue = Math.round(neutral[2] + (target[2] - neutral[2]) * t);
  return `rgb(${red}, ${green}, ${blue})`;
}

export function CorrelationHeatmap({ columns, matrix }: CorrelationHeatmapProps) {
  const { theme } = useData();
  const isDark = theme === 'dark';
  const [hovered, setHovered] = useState<{ a: string; b: string; r: number } | null>(null);

  const displayCols = columns.slice(0, 10);

  if (displayCols.length < 2) {
    return (
      <div className="flex h-[240px] items-center justify-center text-xs text-[var(--text-muted)]">
        At least two numeric columns are required for a correlation matrix.
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between h-full gap-3">
      <div className="overflow-x-auto">
        <div
          className="grid gap-1 min-w-[260px]"
          style={{
            gridTemplateColumns: `minmax(78px, auto) repeat(${displayCols.length}, minmax(36px, 1fr))`,
          }}
        >
          {/* Header Row */}
          <div />
          {displayCols.map((col) => (
            <div
              key={`head-${col}`}
              className="font-mono-data text-[10px] text-[var(--text-muted)] truncate text-center pb-1"
              title={col}
            >
              {col}
            </div>
          ))}

          {/* Matrix Rows */}
          {displayCols.map((rowCol) => (
            <div key={`row-${rowCol}`} className="contents">
              <div
                className="font-mono-data text-[11px] text-[var(--text-secondary)] truncate pr-2 flex items-center justify-end"
                title={rowCol}
              >
                {rowCol}
              </div>
              {displayCols.map((colCol) => {
                const r = matrix[rowCol]?.[colCol] ?? (rowCol === colCol ? 1 : 0);
                const bg = interpolateDivergingColor(r, isDark);
                const strongContrast = Math.abs(r) > 0.55;
                const textColor = strongContrast
                  ? '#0A0A0F'
                  : isDark
                    ? '#E5E5EE'
                    : '#14141D';

                return (
                  <div
                    key={`${rowCol}-${colCol}`}
                    onMouseEnter={() => setHovered({ a: rowCol, b: colCol, r })}
                    onMouseLeave={() => setHovered(null)}
                    className="h-9 rounded flex items-center justify-center font-mono-data text-[11px] transition-transform duration-150 hover:scale-[1.04] cursor-default border border-[var(--border-subtle)]"
                    style={{ backgroundColor: bg, color: textColor }}
                    title={`${rowCol} × ${colCol}: r = ${r.toFixed(2)}`}
                  >
                    {r.toFixed(2)}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Diverging scale legend & hover readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono-data text-[var(--text-muted)]">
        <div className="flex items-center gap-2">
          <span style={{ color: 'var(--accent-coral)' }}>-1.0</span>
          <div
            className="h-2 w-28 rounded-full border border-[var(--border-subtle)]"
            style={{
              background: isDark
                ? 'linear-gradient(90deg, #FF6B4A 0%, #181824 50%, #C6FF3D 100%)'
                : 'linear-gradient(90deg, #FF6B4A 0%, #E8E4D8 50%, #C6FF3D 100%)',
            }}
          />
          <span style={{ color: 'var(--accent-lime)' }}>+1.0</span>
        </div>

        <span className="truncate">
          {hovered
            ? `${hovered.a} × ${hovered.b}: r = ${hovered.r.toFixed(3)}`
            : 'Hover cell for exact r'}
        </span>
      </div>
    </div>
  );
}
