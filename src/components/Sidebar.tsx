import React from 'react';
import {
  CalendarDays,
  CheckSquare,
  Compass,
  LayoutDashboard,
  Mail,
  Plus,
  Settings,
} from 'lucide-react';
import { NavSection } from '../types';

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  onOpenAddTask: () => void;
  userName: string;
  pendingCount: number;
  importantEmailCount: number;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
  { id: 'upcoming', label: 'Upcoming', icon: CalendarDays },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav,
  onSelectNav,
  onOpenAddTask,
  userName,
  pendingCount,
  importantEmailCount,
}) => {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 bg-orbit-surface border-r border-orbit-border px-4 py-6">
        <div className="flex items-center gap-2.5 px-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-orbit-accent text-white flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <span className="font-serif text-2xl leading-none text-orbit-ink tracking-tight">
              CRIZP
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenAddTask}
          className="mb-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-orbit-accent hover:bg-orbit-accent-hover text-white text-sm font-medium transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add Task</span>
        </button>

        <nav aria-label="Primary navigation" className="flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            const badge =
              item.id === 'tasks' && pendingCount > 0
                ? pendingCount
                : item.id === 'email' && importantEmailCount > 0
                ? importantEmailCount
                : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNav(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-orbit-accent-soft text-orbit-accent'
                    : 'text-orbit-muted hover:text-orbit-ink hover:bg-orbit-subtle/70'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </span>
                {badge !== null && (
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      active
                        ? 'bg-orbit-accent text-white'
                        : 'bg-orbit-subtle text-orbit-muted'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-orbit-border px-2">
          <p className="text-xs text-orbit-muted">Personal Workspace</p>
          <p className="text-sm font-medium text-orbit-ink truncate">{userName || 'Guest'}</p>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-30 bg-orbit-surface/95 backdrop-blur-sm border-b border-orbit-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-orbit-accent text-white flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </div>
          <span className="font-serif text-xl text-orbit-ink">CRIZP</span>
        </div>

        <button
          type="button"
          onClick={onOpenAddTask}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orbit-accent text-white text-xs font-medium"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Task</span>
        </button>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-orbit-surface border-t border-orbit-border flex items-center justify-around py-2 px-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectNav(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                active ? 'text-orbit-accent' : 'text-orbit-muted'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
