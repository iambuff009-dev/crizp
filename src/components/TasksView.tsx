import React, { useMemo, useState } from 'react';
import { CheckCircle2, Plus, Search, X } from 'lucide-react';
import { Task, TaskFilter } from '../types';
import { toLocalDateISO } from '../utils/dateUtils';
import { TaskItem } from './TaskItem';

interface TasksViewProps {
  tasks: Task[];
  onOpenAddTask: () => void;
  onToggleTask: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteRequest: (task: Task) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  onOpenAddTask,
  onToggleTask,
  onEditTask,
  onDeleteRequest,
}) => {
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const todayISO = toLocalDateISO();

  const { overdue, today, upcoming, completed } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = tasks
      .filter((task) => {
        if (filter === 'pending' && task.completed) return false;
        if (filter === 'completed' && !task.completed) return false;
        if (q) {
          const matchesName = task.name.toLowerCase().includes(q);
          const matchesNotes = (task.notes || '').toLowerCase().includes(q);
          return matchesName || matchesNotes;
        }
        return true;
      })
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

    return {
      overdue: filtered.filter((t) => !t.completed && t.date < todayISO),
      today: filtered.filter((t) => !t.completed && t.date === todayISO),
      upcoming: filtered.filter((t) => !t.completed && t.date > todayISO),
      completed: filtered.filter((t) => t.completed),
    };
  }, [tasks, filter, searchQuery, todayISO]);

  const totalMatches = overdue.length + today.length + upcoming.length + completed.length;

  const renderSection = (
    title: string,
    items: Task[],
    badgeClass = 'bg-orbit-subtle text-orbit-muted'
  ) => {
    if (items.length === 0) return null;
    return (
      <section className="space-y-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-orbit-muted">
            {title}
          </h2>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badgeClass}`}>
            {items.length}
          </span>
        </div>
        <div className="space-y-2.5">
          {items.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={onToggleTask}
              onEdit={onEditTask}
              onDeleteRequest={onDeleteRequest}
            />
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl text-orbit-ink">My Tasks</h1>
          <p className="text-sm text-orbit-muted mt-1">
            Automatically organized by date and sorted by time.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddTask}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-orbit-accent hover:bg-orbit-accent-hover text-white text-sm font-medium transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Search and Filter Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-orbit-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks by name..."
            aria-label="Search tasks"
            className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-orbit-border bg-orbit-surface text-sm text-orbit-ink placeholder:text-orbit-muted/70 focus:outline-none focus:ring-2 focus:ring-orbit-accent/25 focus:border-orbit-accent"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-orbit-muted hover:text-orbit-ink"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="inline-flex p-1 rounded-xl bg-orbit-subtle border border-orbit-border self-start">
          {(['all', 'pending', 'completed'] as TaskFilter[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                filter === tab
                  ? 'bg-orbit-surface text-orbit-ink shadow-sm'
                  : 'text-orbit-muted hover:text-orbit-ink'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {totalMatches === 0 ? (
        <div className="bg-orbit-surface border border-orbit-border rounded-2xl p-10 text-center">
          <CheckCircle2 className="w-9 h-9 text-orbit-muted/50 mx-auto mb-3" />
          <p className="text-sm font-medium text-orbit-ink">No matching tasks found</p>
          <p className="text-xs text-orbit-muted mt-1">
            {searchQuery
              ? 'Try clearing your search term or switching filters.'
              : 'Create a new task to get started.'}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {renderSection('Overdue', overdue, 'bg-orbit-warn-soft text-orbit-warn')}
          {renderSection('Today', today, 'bg-orbit-accent-soft text-orbit-accent')}
          {renderSection('Upcoming', upcoming)}
          {renderSection('Completed', completed, 'bg-orbit-sage-soft text-orbit-sage')}
        </div>
      )}
    </div>
  );
};
