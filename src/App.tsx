import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { BarChart3, Moon, Sun } from 'lucide-react';
import { DataProvider, useData } from './context/DataContext';
import { SidebarNav } from './components/SidebarNav';
import { UploadPage } from './pages/UploadPage';
import { DashboardPage } from './pages/DashboardPage';
import { DataPage } from './pages/DataPage';
import { QualityPage } from './pages/QualityPage';
import { StatisticsPage } from './pages/StatisticsPage';
import { ReportPage } from './pages/ReportPage';

function AppShell() {
  const { activePage, setActivePage, theme, toggleTheme } = useData();

  const renderPage = () => {
    switch (activePage) {
      case 'upload':
        return <UploadPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'data':
        return <DataPage />;
      case 'quality':
        return <QualityPage />;
      case 'statistics':
        return <StatisticsPage />;
      case 'report':
        return <ReportPage />;
    }
  };

  return (
    <div className="relative min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] bg-noir-dots">
      {/* Subtle CSS film-grain overlay */}
      <div
        aria-hidden="true"
        className="noir-grain pointer-events-none fixed inset-0 z-50 opacity-75 no-print"
      />

      <SidebarNav />

      {/* Mobile Compact Header */}
      <header className="no-print md:hidden sticky top-0 z-30 flex items-center justify-between h-14 px-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setActivePage('upload')}
          className="flex items-center gap-2 cursor-pointer"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent-lime-fill)] text-[var(--accent-lime-ink)]">
            <BarChart3 className="h-4 w-4" />
          </div>
          <span className="font-serif-editorial text-xl tracking-tight">
            Data<span className="italic text-[var(--accent-lime)]">Lens</span>
          </span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-primary)] cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-[var(--accent-lime)]" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </header>

      {/* Main Content Area */}
      <div className="md:pl-16 pb-20 md:pb-10">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
          <AnimatePresence mode="wait">
            <motion.main
              key={activePage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderPage()}
            </motion.main>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <DataProvider>
        <AppShell />
      </DataProvider>
    </MotionConfig>
  );
}
