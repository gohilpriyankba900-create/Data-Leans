import { Upload, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { useData } from '../context/DataContext';

interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  const { setActivePage, loadSampleData } = useData();

  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/70">
      {/* Minimal CSS/SVG Editorial Illustration */}
      <svg
        width="88"
        height="64"
        viewBox="0 0 88 64"
        fill="none"
        aria-hidden="true"
        className="mb-6"
      >
        <rect
          x="6"
          y="10"
          width="76"
          height="46"
          rx="6"
          stroke="var(--border-strong)"
          strokeWidth="1.5"
        />
        <line x1="6" y1="22" x2="82" y2="22" stroke="var(--border-subtle)" strokeWidth="1.5" />
        <rect x="16" y="34" width="10" height="14" rx="2" fill="var(--accent-cyan)" fillOpacity="0.65" />
        <rect x="32" y="28" width="10" height="20" rx="2" fill="var(--accent-lime)" fillOpacity="0.85" />
        <rect x="48" y="38" width="10" height="10" rx="2" fill="var(--accent-coral)" fillOpacity="0.7" />
        <rect x="64" y="31" width="10" height="17" rx="2" fill="var(--text-muted)" fillOpacity="0.4" />
      </svg>

      <h2 className="font-serif-editorial italic text-3xl text-[var(--text-primary)] mb-2">
        {title}
      </h2>
      <p className="text-sm text-[var(--text-secondary)] max-w-md mb-6 leading-relaxed">
        {description}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="lime" onClick={() => setActivePage('upload')}>
          <Upload className="h-4 w-4" />
          Upload a CSV
        </Button>
        <Button variant="ghost" onClick={loadSampleData}>
          <Sparkles className="h-4 w-4" />
          Try sample data
        </Button>
      </div>
    </div>
  );
}
