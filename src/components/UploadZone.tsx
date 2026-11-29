import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileSpreadsheet, Upload, AlertCircle, Sparkles, Check } from 'lucide-react';
import { Button } from './ui/button';
import { useData } from '../context/DataContext';
import { cn } from '../lib/utils';

const ANALYSIS_STEPS = [
  'Reading rows...',
  'Detecting types...',
  'Profiling quality & outliers...',
  'Finding patterns...',
];

export function UploadZone() {
  const { loadCsvFile, loadSampleData, isAnalyzing, error, clearError } = useData();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (!isAnalyzing) {
      setStepIndex(0);
      return;
    }
    setStepIndex(0);
    const timers = [
      window.setTimeout(() => setStepIndex(1), 320),
      window.setTimeout(() => setStepIndex(2), 680),
      window.setTimeout(() => setStepIndex(3), 1040),
    ];
    return () => timers.forEach(clearTimeout);
  }, [isAnalyzing]);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    loadCsvFile(files[0]);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAnalyzing) setIsDragOver(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (isAnalyzing) return;
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="w-full space-y-4">
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={cn(
          'relative overflow-hidden rounded-2xl border-2 border-dashed p-8 sm:p-12 transition-all duration-200',
          isDragOver
            ? 'border-[var(--accent-lime)] bg-[var(--accent-lime-fill)]/12 shadow-[0_0_50px_-10px_rgba(198,255,61,0.35)]'
            : 'upload-dash-pulse bg-[var(--bg-surface)]/90'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />

        <AnimatePresence mode="wait">
          {isAnalyzing ? (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col items-center justify-center py-6 text-center"
            >
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl border border-[var(--accent-lime)]/40 bg-[var(--accent-lime-fill)]/15">
                <Sparkles className="h-6 w-6 text-[var(--accent-lime)] animate-pulse" />
              </div>

              <h3 className="font-serif-editorial italic text-3xl text-[var(--text-primary)] mb-5">
                Analyzing dataset...
              </h3>

              <div className="w-full max-w-xs space-y-2.5 text-left">
                {ANALYSIS_STEPS.map((step, idx) => {
                  const isDone = idx < stepIndex;
                  const isCurrent = idx === stepIndex;
                  return (
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: idx <= stepIndex ? 1 : 0.3, x: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center gap-3 font-mono-data text-xs"
                    >
                      <span
                        className={cn(
                          'flex h-5 w-5 items-center justify-center rounded-full border text-[10px] shrink-0',
                          isDone
                            ? 'border-[var(--accent-lime)] bg-[var(--accent-lime-fill)] text-[var(--accent-lime-ink)]'
                            : isCurrent
                              ? 'border-[var(--accent-lime)] text-[var(--accent-lime)]'
                              : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                        )}
                      >
                        {isDone ? <Check className="h-3 w-3" /> : idx + 1}
                      </span>
                      <span
                        className={cn(
                          isCurrent
                            ? 'text-[var(--accent-lime)] font-medium'
                            : isDone
                              ? 'text-[var(--text-primary)]'
                              : 'text-[var(--text-muted)]'
                        )}
                      >
                        {step}
                      </span>
                    </motion.div>
                  );
                })}
              </div>

              <div className="mt-6 w-full max-w-sm h-1.5 rounded-full overflow-hidden bg-[var(--bg-elevated)]">
                <div className="h-full w-full skeleton-shimmer" />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center text-center"
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className={cn(
                  'mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border transition-colors',
                  isDragOver
                    ? 'border-[var(--accent-lime)] bg-[var(--accent-lime-fill)] text-[var(--accent-lime-ink)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--accent-lime)]'
                )}
              >
                <FileSpreadsheet className="h-7 w-7" />
              </motion.div>

              <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                {isDragOver ? 'Release to analyze' : 'Drop your CSV file here'}
              </h3>

              <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-md">
                {isDragOver
                  ? 'Parsing, type detection, and statistical profiling happen 100% locally in your browser.'
                  : 'Comma-separated (.csv) up to 20 MB. Zero uploads — your data never leaves this device.'}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Button
                  type="button"
                  variant="lime"
                  size="lg"
                  onClick={() => inputRef.current?.click()}
                >
                  <Upload className="h-4 w-4" />
                  Browse
                </Button>
                <Button type="button" variant="ghost" size="lg" onClick={loadSampleData}>
                  <Sparkles className="h-4 w-4 text-[var(--accent-lime)]" />
                  Try sample data
                </Button>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3 font-mono-data text-[11px] text-[var(--text-muted)]">
                <span>Max 20 MB</span>
                <span aria-hidden="true">·</span>
                <span>Auto-detects numeric, categorical & date columns</span>
                <span aria-hidden="true">·</span>
                <span>Client-side only</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-[var(--accent-coral)]/50 bg-[var(--accent-coral)]/10 px-4 py-3 text-sm text-[var(--text-primary)]"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="h-4 w-4 text-[var(--accent-coral)] mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-[var(--accent-coral)]">Unable to load CSV</p>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={clearError}
            className="text-xs font-mono-data text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </motion.div>
      )}
    </div>
  );
}
