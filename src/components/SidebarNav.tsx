import React, { useState } from 'react';
import {
  BarChart3,
  FileText,
  LayoutDashboard,
  Moon,
  ShieldCheck,
  Sigma,
  Sun,
  Table2,
  Upload,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { PageId } from '../types/data';
import { cn } from '../lib/utils';

const NAV_ITEMS: Array<{ id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'upload', label: 'Upload', icon: Upload },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'data', label: 'Data', icon: Table2 },
  { id: 'quality', label: 'Quality', icon: ShieldCheck },
  { id: 'statistics', label: 'Statistics', icon: Sigma },
  { id: 'report', label: 'Report', icon: FileText },
];

export function SidebarNav() {
  const { activePage, setActivePage, theme, toggleTheme, dataset } = useData();
  const [hovered, setHovered] = useState(false);

  return (
    <>
      {/* Desktop: Slim icon rail expanding on hover */}
      <aside
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label="Primary navigation"
        className={cn(
          'no-print hidden md:flex fixed left-0 top-0 bottom-0 z-40 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md transition-[width] duration-200 ease-out overflow-hidden',
          hovered ? 'w-56' : 'w-16'
        )}
      >
        {/* Top Brand Mark */}
        <div className="flex flex-col">
          <button
            type="button"
            onClick={() => setActivePage('upload')}
            className="flex items-center gap-3 h-16 px-4 border-b border-[var(--border-subtle)] text-left cursor-pointer shrink-0"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-lime-fill)] text-[var(--accent-lime-ink)] shrink-0">
              <BarChart3 className="h-4 w-4" />
            </div>
            <span
              className={cn(
                'font-serif-editorial text-2xl tracking-tight whitespace-nowrap transition-opacity duration-150',
                hovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
              )}
            >
              Data<span className="italic text-[var(--accent-lime)]">Lens</span>
            </span>
          </button>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1 p-2.5 mt-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivePage(item.id)}
                  className={cn(
                    'relative flex items-center gap-3 h-10 px-2.5 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap',
                    isActive
                      ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/50'
                  )}
                  title={item.label}
                >
                  {/* Active lime indicator line */}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[var(--accent-lime)]"
                    />
                  )}
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0 ml-0.5',
                      isActive ? 'text-[var(--accent-lime)]' : 'text-current'
                    )}
                  />
                  <span
                    className={cn(
                      'flex-1 text-left transition-opacity duration-150',
                      hovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    )}
                  >
                    {item.label}
                  </span>
                  {isActive && hovered && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[var(--accent-lime)] shrink-0"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Theme Toggle & Active File Info */}
        <div className="p-2.5 border-t border-[var(--border-subtle)] space-y-2">
          {dataset && hovered && (
            <div className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)]/70">
              <div className="font-mono-data text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Loaded CSV
              </div>
              <div className="font-mono-data text-xs text-[var(--text-primary)] truncate">
                {dataset.fileName}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex items-center gap-3 w-full h-10 px-2.5 rounded-lg text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60 transition-colors cursor-pointer whitespace-nowrap"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 shrink-0 ml-0.5 text-[var(--accent-lime)]" />
            ) : (
              <Moon className="h-4 w-4 shrink-0 ml-0.5 text-[var(--text-primary)]" />
            )}
            <span
              className={cn(
                'transition-opacity duration-150',
                hovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
              )}
            >
              {theme === 'dark' ? 'Light paper' : 'Dark noir'}
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar (<= 15% height) */}
      <nav
        aria-label="Mobile navigation"
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 grid grid-cols-6 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md h-16 px-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActivePage(item.id)}
              className={cn(
                'relative flex flex-col items-center justify-center gap-1 text-[10px] font-medium cursor-pointer',
                isActive ? 'text-[var(--accent-lime)]' : 'text-[var(--text-muted)]'
              )}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-3 right-3 h-0.5 rounded-b-full bg-[var(--accent-lime)]"
                />
              )}
              <Icon className="h-4 w-4" />
              <span className="truncate max-w-full px-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
