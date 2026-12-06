import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Task } from '../types';
import { formatFriendlyDate, toLocalDateISO } from '../utils/dateUtils';
import { TaskItem } from './TaskItem';

interface UpcomingViewProps {
  tasks: Task[];
  onOpenAddTaskForDate: (dateISO: string) => void;
  onToggleTask: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteRequest: (task: Task) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const UpcomingView: React.FC<UpcomingViewProps> = ({
  tasks,
  onOpenAddTaskForDate,
  onToggleTask,
  onEditTask,
  onDeleteRequest,
}) => {
  const todayISO = toLocalDateISO();
  const [selectedDate, setSelectedDate] = useState<string>(todayISO);
  const [viewMonth, setViewMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    const sorted = [...tasks].sort((a, b) =>
      `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
    );
    for (const task of sorted) {
      const list = map.get(task.date) || [];
      list.push(task);
      map.set(task.date, list);
    }
    return map;
  }, [tasks]);

  const calendarCells = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: { dateISO: string | null; dayNumber: number | null }[] = [];
    for (let i = 0; i < firstDayIndex; i++) {
      cells.push({ dateISO: null, dayNumber: null });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateISO = toLocalDateISO(new Date(year, month, day));
      cells.push({ dateISO, dayNumber: day });
    }
    return cells;
  }, [viewMonth]);

  const selectedDayTasks = tasksByDate.get(selectedDate) || [];

  const upcomingAgenda = useMemo(
    () =>
      tasks
        .filter((t) => !t.completed && t.date >= todayISO)
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
    [tasks, todayISO]
  );

  const changeMonth = (offset: number) => {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
  };

  const monthLabel = viewMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl text-orbit-ink">Upcoming</h1>
          <p className="text-sm text-orbit-muted mt-1">
            Select any date to inspect scheduled tasks or plan ahead.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenAddTaskForDate(selectedDate)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-orbit-accent hover:bg-orbit-accent-hover text-white text-sm font-medium transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add for {formatFriendlyDate(selectedDate)}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Clean Calendar Card */}
        <div className="lg:col-span-7 bg-orbit-surface border border-orbit-border rounded-2xl p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-2xl text-orbit-ink">{monthLabel}</h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setViewMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                  setSelectedDate(todayISO);
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-medium text-orbit-muted hover:text-orbit-ink hover:bg-orbit-subtle transition-colors"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
                className="p-1.5 rounded-lg text-orbit-muted hover:text-orbit-ink hover:bg-orbit-subtle transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                className="p-1.5 rounded-lg text-orbit-muted hover:text-orbit-ink hover:bg-orbit-subtle transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="text-center text-[11px] font-semibold uppercase tracking-wider text-orbit-muted py-1"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell, idx) => {
              if (!cell.dateISO || !cell.dayNumber) {
                return <div key={`empty-${idx}`} className="h-12" />;
              }

              const dayTasks = tasksByDate.get(cell.dateISO) || [];
              const pendingForDay = dayTasks.filter((t) => !t.completed).length;
              const isSelected = cell.dateISO === selectedDate;
              const isToday = cell.dateISO === todayISO;

              return (
                <button
                  key={cell.dateISO}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateISO!)}
                  className={`h-12 rounded-xl flex flex-col items-center justify-center relative transition-all border ${
                    isSelected
                      ? 'bg-orbit-accent text-white border-orbit-accent shadow-sm'
                      : isToday
                      ? 'bg-orbit-accent-soft/70 text-orbit-accent border-orbit-accent/30 hover:border-orbit-accent'
                      : 'bg-orbit-bg/40 text-orbit-ink border-transparent hover:border-orbit-border hover:bg-orbit-subtle/60'
                  }`}
                >
                  <span className="text-sm font-medium">{cell.dayNumber}</span>
                  {dayTasks.length > 0 && (
                    <span className="flex items-center gap-0.5 mt-0.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected
                            ? 'bg-white'
                            : pendingForDay > 0
                            ? 'bg-orbit-accent'
                            : 'bg-orbit-sage'
                        }`}
                      />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-orbit-surface border border-orbit-border rounded-2xl p-5 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-orbit-muted">
                  Selected Date
                </p>
                <h3 className="font-serif text-2xl text-orbit-ink">
                  {formatFriendlyDate(selectedDate)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onOpenAddTaskForDate(selectedDate)}
                className="p-2 rounded-xl bg-orbit-subtle hover:bg-orbit-border/60 text-orbit-ink transition-colors"
                aria-label="Add task on selected date"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {selectedDayTasks.length === 0 ? (
              <div className="py-8 text-center">
                <CalendarDays className="w-7 h-7 text-orbit-muted/50 mx-auto mb-2" />
                <p className="text-sm text-orbit-muted">No tasks scheduled for this day.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {selectedDayTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    compact
                    onToggle={onToggleTask}
                    onEdit={onEditTask}
                    onDeleteRequest={onDeleteRequest}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Chronological List */}
      <section className="space-y-3">
        <h2 className="font-serif text-2xl text-orbit-ink">All Upcoming Schedule</h2>
        {upcomingAgenda.length === 0 ? (
          <div className="bg-orbit-surface border border-orbit-border rounded-2xl p-6 text-sm text-orbit-muted">
            You&apos;re all caught up on upcoming tasks.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {upcomingAgenda.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={onToggleTask}
                onEdit={onEditTask}
                onDeleteRequest={onDeleteRequest}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
