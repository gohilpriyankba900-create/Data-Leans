import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActiveFilter,
  AnalysisReport,
  CsvRow,
  Dataset,
  PageId,
} from '../types/data';
import {
  generateAnalysisReport,
  parseAndAnalyzeCsv,
  validateCsvFile,
} from '../lib/csvAnalyzer';
import { SAMPLE_SALES_CSV, SAMPLE_SALES_FILE_NAME } from '../lib/sampleData';

interface DataContextValue {
  dataset: Dataset | null;
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  activeFilter: ActiveFilter;
  setActiveFilter: (filter: ActiveFilter) => void;
  resetFilter: () => void;
  filteredRows: CsvRow[];
  isAnalyzing: boolean;
  error: string | null;
  clearError: () => void;
  loadCsvFile: (file: File) => void;
  loadSampleData: () => void;
  report: AnalysisReport | null;
  generateReport: () => void;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

const EMPTY_FILTER: ActiveFilter = { column: '', value: '__all__' };

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [activePage, setActivePage] = useState<PageId>('upload');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>(EMPTY_FILTER);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<AnalysisReport | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const resetFilter = useCallback(() => {
    setActiveFilter((prev) => ({ column: prev.column, value: '__all__' }));
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const runAnalysisSequence = useCallback((parsedDataset: Dataset) => {
    setIsAnalyzing(true);
    setError(null);

    // Pick a natural default filter column (first categorical column with <= 30 unique values)
    const defaultFilterCol =
      parsedDataset.profiles.find(
        (p) => p.type === 'categorical' && !p.isAllNull && p.uniqueCount > 1 && p.uniqueCount <= 40
      )?.name ??
      parsedDataset.categoricalColumns[0] ??
      '';

    setDataset(parsedDataset);
    setActiveFilter({ column: defaultFilterCol, value: '__all__' });
    setReport(null);

    // 1.5s editorial "Analyzing..." sequence before opening Dashboard
    window.setTimeout(() => {
      setIsAnalyzing(false);
      setActivePage('dashboard');
    }, 1500);
  }, []);

  const loadCsvFile = useCallback(
    (file: File) => {
      setError(null);
      const validationError = validateCsvFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        try {
          const text = typeof reader.result === 'string' ? reader.result : '';
          const parsed = parseAndAnalyzeCsv(text, file.name, file.size, false);
          runAnalysisSequence(parsed);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Unable to parse this CSV file.');
        }
      };
      reader.onerror = () => {
        setError('Could not read the selected file from disk. Please try again.');
      };
      reader.readAsText(file);
    },
    [runAnalysisSequence]
  );

  const loadSampleData = useCallback(() => {
    setError(null);
    try {
      const byteSize = new Blob([SAMPLE_SALES_CSV]).size;
      const parsed = parseAndAnalyzeCsv(SAMPLE_SALES_CSV, SAMPLE_SALES_FILE_NAME, byteSize, true);
      runAnalysisSequence(parsed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sample dataset.');
    }
  }, [runAnalysisSequence]);

  const filteredRows = useMemo(() => {
    if (!dataset) return [];
    if (!activeFilter.column || activeFilter.value === '__all__') {
      return dataset.rows;
    }
    return dataset.rows.filter((r) => r[activeFilter.column] === activeFilter.value);
  }, [dataset, activeFilter]);

  const generateReport = useCallback(() => {
    if (!dataset) return;
    const built = generateAnalysisReport(dataset);
    setReport(built);
  }, [dataset]);

  const value = useMemo<DataContextValue>(
    () => ({
      dataset,
      activePage,
      setActivePage,
      theme,
      toggleTheme,
      activeFilter,
      setActiveFilter,
      resetFilter,
      filteredRows,
      isAnalyzing,
      error,
      clearError,
      loadCsvFile,
      loadSampleData,
      report,
      generateReport,
    }),
    [
      dataset,
      activePage,
      theme,
      toggleTheme,
      activeFilter,
      resetFilter,
      filteredRows,
      isAnalyzing,
      error,
      clearError,
      loadCsvFile,
      loadSampleData,
      report,
      generateReport,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used within a DataProvider');
  }
  return ctx;
}
