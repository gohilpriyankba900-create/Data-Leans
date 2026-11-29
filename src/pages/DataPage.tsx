import { useData } from '../context/DataContext';
import { DataTable } from '../components/DataTable';
import { EmptyState } from '../components/EmptyState';

export function DataPage() {
  const { dataset } = useData();

  if (!dataset) {
    return (
      <EmptyState
        title="No records to browse"
        description="Upload a CSV file or load the sample sales dataset to search, sort, and paginate through every row."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="font-mono-data text-xs uppercase tracking-wider text-[var(--text-muted)]">
            Explorer · {dataset.fileName}
          </p>
          <h1 className="font-serif-editorial italic text-4xl sm:text-5xl text-[var(--text-primary)] mt-1">
            Raw Data Grid
          </h1>
        </div>
        <div className="font-mono-data text-xs text-[var(--text-muted)]">
          {dataset.rowCount.toLocaleString()} rows · {dataset.columnCount} columns
        </div>
      </div>

      <DataTable dataset={dataset} />
    </div>
  );
}
