import React, { useEffect, useState } from 'react';
import { ArrowRight, Calendar, CheckCircle2, Clock, Mail, Plus } from 'lucide-react';
import { EmailMessage, NavSection, Task } from '../types';
import {
  formatDashboardDate,
  formatEmailDate,
  formatFriendlyDate,
  formatTime12h,
  getTimeGreeting,
  toLocalDateISO,
} from '../utils/dateUtils';
import { TaskItem } from './TaskItem';

interface OverviewViewProps {
  userName: string;
  tasks: Task[];
  emails: EmailMessage[];
  isGmailConnected: boolean;
  onOpenAddTask: () => void;
  onToggleTask: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteRequest: (task: Task) => void;
  onNavigate: (section: NavSection) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  userName,
  tasks,
  emails,
  isGmailConnected,
  onOpenAddTask,
  onToggleTask,
  onEditTask,
  onDeleteRequest,
  onNavigate,
}) => {
  const todayISO = toLocalDateISO();
  const sortedTasks = [...tasks].sort((a, b) =>
    `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
  );

  const todayTasks = sortedTasks.filter((t) => t.date === todayISO);
  const [dailyGoal, setDailyGoal] = useState(() => {
    const saved = localStorage.getItem('crizp_daily_goal');
    return saved ? Math.max(1, Math.min(20, Number(saved) || 5)) : 5;
  });

  useEffect(() => {
    localStorage.setItem('crizp_daily_goal', String(dailyGoal));
  }, [dailyGoal]);

  const todayCompleted = todayTasks.filter((t) => t.completed).length;
  const goalProgress = Math.min(100, Math.round((todayCompleted / dailyGoal) * 100));
  const goalReached = todayCompleted >= dailyGoal;

  const upcomingTasks = sortedTasks.filter((t) => !t.completed && t.date > todayISO);
  const overdueTasks = sortedTasks.filter((t) => !t.completed && t.date < todayISO);
  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const completionPct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const importantEmails = emails.filter((e) => e.isImportant).slice(0, 3);

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-orbit-muted mb-1.5">
            {formatDashboardDate()}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-orbit-ink tracking-tight">
            {getTimeGreeting()}, {userName}.
          </h1>
          <p className="text-sm text-orbit-muted mt-1">Let&apos;s make today count.</p>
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

      {/* Compact Day Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-orbit-surface border border-orbit-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-orbit-muted">
              Daily Progress
            </span>
            <span className="text-xs font-semibold text-orbit-accent">{completionPct}%</span>
          </div>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="font-serif text-3xl text-orbit-ink">{completedCount}</span>
            <span className="text-sm text-orbit-muted">of {totalCount} tasks done</span>
          </div>
          <div className="w-full h-2 rounded-full bg-orbit-subtle overflow-hidden">
            <div
              className="h-full bg-orbit-accent rounded-full transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        <div className="bg-orbit-surface border border-orbit-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-orbit-muted">
              Due Today
            </span>
            <Clock className="w-4 h-4 text-orbit-muted" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl text-orbit-ink">
              {todayTasks.filter((t) => !t.completed).length}
            </span>
            <span className="text-sm text-orbit-muted">pending today</span>
          </div>
          {overdueTasks.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="mt-2.5 text-xs font-medium text-orbit-warn hover:underline"
            >
              {overdueTasks.length} overdue {overdueTasks.length === 1 ? 'task' : 'tasks'} →
            </button>
          )}
        </div>

        <div className="bg-orbit-surface border border-orbit-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-orbit-muted">
              Upcoming
            </span>
            <Calendar className="w-4 h-4 text-orbit-muted" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl text-orbit-ink">{upcomingTasks.length}</span>
            <span className="text-sm text-orbit-muted">scheduled ahead</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('upcoming')}
            className="mt-2.5 text-xs font-medium text-orbit-muted hover:text-orbit-ink transition-colors"
          >
            Open calendar →
          </button>
        </div>
      </div>

      {/* Daily Goal */}
      <section className="bg-orbit-surface border border-orbit-border rounded-2xl p-5 sm:p-6 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="relative w-24 h-24 shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="var(--app-subtle)"
                  strokeWidth="9"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="var(--app-accent)"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={251.2}
                  strokeDashoffset={251.2 * (1 - goalProgress / 100)}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-semibold text-orbit-ink">{goalProgress}%</span>
                <span className="text-[10px] text-orbit-muted">today</span>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-orbit-muted">Daily Goal</p>
              <h2 className="font-serif text-2xl text-orbit-ink mt-1">
                {goalReached ? 'Goal completed!' : 'Keep your momentum'}
              </h2>
              <p className="text-sm text-orbit-muted mt-1">
                {todayCompleted} of {dailyGoal} tasks completed today
              </p>
              {goalReached && (
                <p className="text-xs font-medium text-orbit-accent mt-1">
                  You reached your daily target. Great work!
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 rounded-xl bg-orbit-bg border border-orbit-border p-3">
            <div>
              <p className="text-xs font-medium text-orbit-ink">Daily target</p>
              <p className="text-[11px] text-orbit-muted">Tasks to complete</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDailyGoal((g) => Math.max(1, g - 1))}
                disabled={dailyGoal <= 1}
                aria-label="Decrease daily goal"
                className="w-8 h-8 rounded-lg border border-orbit-border bg-orbit-surface text-orbit-ink hover:bg-orbit-subtle disabled:opacity-40"
              >
                −
              </button>
              <span className="w-7 text-center text-lg font-semibold tabular-nums text-orbit-ink">
                {dailyGoal}
              </span>
              <button
                type="button"
                onClick={() => setDailyGoal((g) => Math.min(20, g + 1))}
                disabled={dailyGoal >= 20}
                aria-label="Increase daily goal"
                className="w-8 h-8 rounded-lg border border-orbit-border bg-orbit-surface text-orbit-ink hover:bg-orbit-subtle disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Split: Today's Focus & Right Column */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-orbit-ink">Today&apos;s tasks</h2>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="inline-flex items-center gap-1 text-xs font-medium text-orbit-muted hover:text-orbit-ink transition-colors"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {todayTasks.length === 0 ? (
            <div className="bg-orbit-surface border border-orbit-border rounded-2xl p-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-orbit-sage mx-auto mb-2.5" />
              <p className="text-sm font-medium text-orbit-ink">Nothing scheduled for today yet</p>
              <p className="text-xs text-orbit-muted mt-1 mb-4">
                Add a task to map out your day cleanly.
              </p>
              <button
                type="button"
                onClick={onOpenAddTask}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orbit-subtle hover:bg-orbit-border/60 text-xs font-medium text-orbit-ink transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add today&apos;s first task
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {todayTasks.map((task) => (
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

        {/* Right Column: Upcoming preview & Priority Emails */}
        <aside className="space-y-6">
          <div className="bg-orbit-surface border border-orbit-border rounded-2xl p-5 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-orbit-ink">Coming up next</h3>
              <button
                type="button"
                onClick={() => onNavigate('upcoming')}
                className="text-xs text-orbit-muted hover:text-orbit-ink"
              >
                Calendar
              </button>
            </div>

            {upcomingTasks.length === 0 ? (
              <p className="text-xs text-orbit-muted py-2">No upcoming tasks scheduled.</p>
            ) : (
              <ul className="divide-y divide-orbit-border">
                {upcomingTasks.slice(0, 4).map((task) => (
                  <li key={task.id} className="py-2.5 first:pt-0 last:pb-0">
                    <p className="text-sm font-medium text-orbit-ink truncate">{task.name}</p>
                    <p className="text-xs text-orbit-muted mt-0.5">
                      {formatFriendlyDate(task.date)} · {formatTime12h(task.time)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-orbit-surface border border-orbit-border rounded-2xl p-5 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-orbit-accent" />
                <h3 className="text-sm font-semibold text-orbit-ink">Priority Emails</h3>
              </div>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-orbit-subtle text-orbit-muted">
                {isGmailConnected ? 'Gmail' : 'Demo'}
              </span>
            </div>

            {importantEmails.length === 0 ? (
              <p className="text-xs text-orbit-muted py-2">No urgent emails flagged.</p>
            ) : (
              <ul className="divide-y divide-orbit-border">
                {importantEmails.map((email) => (
                  <li key={email.id} className="py-2.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('email')}
                      className="w-full text-left group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-orbit-ink truncate group-hover:text-orbit-accent transition-colors">
                          {email.senderName}
                        </span>
                        <span className="text-[11px] text-orbit-muted shrink-0">
                          {formatEmailDate(email.receivedAt)}
                        </span>
                      </div>
                      <p className="text-xs text-orbit-muted truncate mt-0.5">{email.subject}</p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
