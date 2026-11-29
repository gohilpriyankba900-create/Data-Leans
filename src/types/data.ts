export type PageId = 'upload' | 'dashboard' | 'data' | 'quality' | 'statistics' | 'report';

export type ColumnType = 'numeric' | 'categorical' | 'date';

export type CsvRow = Record<string, string>;

export interface NumericStats {
  count: number;
  mean: number;
  median: number;
  mode: number | null;
  min: number;
  max: number;
  stdDev: number;
  q1: number;
  q3: number;
  iqr: number;
  lowerFence: number;
  upperFence: number;
  outlierCount: number;
}

export interface CategoryCount {
  name: string;
  count: number;
  percentage: number;
}

export interface ColumnProfile {
  name: string;
  type: ColumnType;
  totalCount: number;
  nonNullCount: number;
  missingCount: number;
  missingPercent: number;
  uniqueCount: number;
  isAllNull: boolean;
  stats: NumericStats | null;
  topCategories: CategoryCount[];
  sampleValues: string[];
}

export interface CorrelationPair {
  colA: string;
  colB: string;
  r: number;
}

export interface Dataset {
  id: string;
  fileName: string;
  fileSize: number;
  rowCount: number;
  columnCount: number;
  rows: CsvRow[];
  columns: string[];
  profiles: ColumnProfile[];
  numericColumns: string[];
  categoricalColumns: string[];
  dateColumns: string[];
  duplicateRowCount: number;
  duplicateRowIndices: number[];
  totalMissingCount: number;
  missingPercent: number;
  correlations: CorrelationPair[];
  correlationMatrix: Record<string, Record<string, number>>;
  mostCorrelatedPair: CorrelationPair | null;
  parsedAt: string;
  isSample: boolean;
}

export interface ActiveFilter {
  column: string;
  value: string;
}

export interface InsightItem {
  index: string;
  metric: string;
  metricLabel: string;
  title: string;
  description: string;
  tone: 'lime' | 'coral' | 'cyan';
}

export interface OutlierFinding {
  column: string;
  outlierCount: number;
  outlierPercent: number;
  lowerFence: number;
  upperFence: number;
  min: number;
  max: number;
}

export interface AnalysisReport {
  generatedAt: string;
  overviewText: string;
  qualitySummary: string;
  insights: InsightItem[];
  outlierFindings: OutlierFinding[];
  recommendations: string[];
}
