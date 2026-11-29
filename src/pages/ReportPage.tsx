import { useData } from '../context/DataContext';
import { EmptyState } from '../components/EmptyState';
import { ReportView } from '../components/ReportView';

export function ReportPage() {
  const { dataset, report, generateReport } = useData();

  if (!dataset) {
    return (
      <EmptyState
        title="No report to compile"
        description="Upload a CSV file or load the sample dataset first, then generate a complete narrative report with printable charts."
      />
    );
  }

  return <ReportView dataset={dataset} report={report} onGenerate={generateReport} />;
}
