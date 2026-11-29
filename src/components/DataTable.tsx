import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Dataset } from '../types/data';
import { Input } from './ui/input';
import { Button } from './ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { SpotlightCard } from './SpotlightCard';
import { isMissingValue, parseDateTimestamp, parseNumericValue } from '../lib/csvAnalyzer';
import { cn } from '../lib/utils';

interface DataTableProps {
  dataset: Dataset;
}

type SortDirection = 'asc' | 'desc' | null;

export function DataTable({ dataset }: DataTableProps) {
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>(null);
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);

  const columnTypeMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of dataset.profiles) {
      map.set(p.name, p.type);
    }
    return map;
  }, [dataset.profiles]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return dataset.rows;
    return dataset.rows.filter((row) =>
      dataset.columns.some((col) => (row[col] ?? '').toLowerCase().includes(q))
    );
  }, [dataset.rows, dataset.columns, search]);

  const sortedRows = useMemo(() => {
    if (!sortCol || !sortDir) return filteredRows;
    const colType = columnTypeMap.get(sortCol) ?? 'categorical';
    const copy = [...filteredRows];

    copy.sort((a, b) => {
      const rawA = a[sortCol] ?? '';
      const rawB = b[sortCol] ?? '';
      const missA = isMissingValue(rawA);
      const missB = isMissingValue(rawB);
      if (missA && missB) return 0;
      if (missA) return 1;
      if (missB) return -1;

      let cmp = 0;
      if (colType === 'numeric') {
        const numA = parseNumericValue(rawA) ?? 0;
        const numB = parseNumericValue(rawB) ?? 0;
        cmp = numA - numB;
      } else if (colType === 'date') {
        const tsA = parseDateTimestamp(rawA) ?? 0;
        const tsB = parseDateTimestamp(rawB) ?? 0;
        cmp = tsA - tsB;
      } else {
        cmp = rawA.localeCompare(rawB, undefined, { sensitivity: 'base' });
      }

      return sortDir === 'asc' ? cmp : -cmp;
    });

    return copy;
  }, [filteredRows, sortCol, sortDir, columnTypeMap]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, safePage, pageSize]);

  const toggleSort = (col: string) => {
    setPage(1);
    if (sortCol !== col) {
      setSortCol(col);
      setSortDir('asc');
    } else if (sortDir === 'asc') {
      setSortDir('desc');
    } else {
      setSortCol(null);
      setSortDir(null);
    }
  };

  return (
    <SpotlightCard hoverLift={false} className="overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border-b border-[var(--border-subtle)]">
        <div className="relative w-full sm:max-w-sm">
          <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search across all columns..."
            className="pl-9"
            aria-label="Search table rows"
          />
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <span className="font-mono-data text-xs text-[var(--text-muted)] whitespace-nowrap">
            {sortedRows.length.toLocaleString()} of {dataset.rowCount.toLocaleString()} rows
          </span>

          <div className="w-28">
            <Select
              value={String(pageSize)}
              onValueChange={(val) => {
                setPageSize(Number(val));
                setPage(1);
              }}
            >
              <SelectTrigger aria-label="Rows per page" className="h-9 text-xs font-mono-data">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="25">25 / page</SelectItem>
                <SelectItem value="50">50 / page</SelectItem>
                <SelectItem value="100">100 / page</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Table */}
      {pagedRows.length === 0 ? (
        <div className="py-16 px-4 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)]">No matching rows found</p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Try clearing or adjusting your search query.
          </p>
          {search && (
            <Button variant="ghost" size="sm" className="mt-4" onClick={() => setSearch('')}>
              Clear search
            </Button>
          )}
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-14 text-right text-[var(--text-muted)]">#</TableHead>
              {dataset.columns.map((col) => {
                const isActive = sortCol === col;
                const colType = columnTypeMap.get(col);
                return (
                  <TableHead
                    key={col}
                    className={cn(colType === 'numeric' && 'text-right')}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort(col)}
                      className={cn(
                        'inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap',
                        colType === 'numeric' && 'flex-row-reverse',
                        isActive && 'text-[var(--accent-lime)]'
                      )}
                    >
                      <span>{col}</span>
                      {isActive && sortDir === 'asc' ? (
                        <ArrowUp className="h-3.5 w-3.5" />
                      ) : isActive && sortDir === 'desc' ? (
                        <ArrowDown className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowUpDown className="h-3 w-3 opacity-45" />
                      )}
                    </button>
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagedRows.map((row, idx) => {
              const absoluteIdx = (safePage - 1) * pageSize + idx + 1;
              return (
                <TableRow key={`${absoluteIdx}-${idx}`}>
                  <TableCell className="text-right text-[var(--text-muted)] text-xs">
                    {absoluteIdx}
                  </TableCell>
                  {dataset.columns.map((col) => {
                    const val = row[col];
                    const missing = isMissingValue(val);
                    const colType = columnTypeMap.get(col);
                    return (
                      <TableCell
                        key={col}
                        className={cn(
                          'max-w-[240px] truncate',
                          colType === 'numeric' ? 'text-right' : 'text-left',
                          missing
                            ? 'text-[var(--accent-coral)]/70 italic'
                            : 'text-[var(--text-primary)]'
                        )}
                        title={missing ? 'Missing value' : val}
                      >
                        {missing ? '—' : val}
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-between gap-4 px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/30">
        <span className="font-mono-data text-xs text-[var(--text-muted)]">
          Page {safePage} of {totalPages}
        </span>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </SpotlightCard>
  );
}
