import React, { useState } from 'react';
import { Calendar, Check, Clock, Pencil, Trash2 } from 'lucide-react';
import { Priority, Task } from '../types';
import { formatFriendlyDate, formatTime12h, toLocalDateISO } from '../utils/dateUtils';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDeleteRequest: (task: Task) => void;
  compact?: boolean;
}

const PRIORITY_STYLES: Record<Priority, { dot: string; badge: string }> = {
  High: {
    dot: 'bg-orbit-accent',
    badge: 'bg-orbit-accent-soft text-orbit-accent',
  },
  Medium: {
    dot: 'bg-orbit-warn',
    badge: 'bg-orbit-warn-soft text-orbit-warn',
  },
  Low: {
    dot: 'bg-orbit-muted/50',
    badge: 'bg-orbit-subtle text-orbit-muted',
  },
};

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggle,
  onEdit,
  onDeleteRequest,
  compact = false,
}) => {
  const [justChecked, setJustChecked] = useState(false);

  const todayISO = toLocalDateISO();
  const isOverdue = !task.completed && task.date < todayISO;
  const style = PRIORITY_STYLES[task.priority];

  const handleToggle = () => {
    if (!task.completed) {
      setJustChecked(true);
      setTimeout(() => setJustChecked(false), 280);
    }
    onToggle(task.id);
  };

  return (
    <div
      className={`group flex items-start gap-3.5 rounded-xl border transition-all duration-200 ${
        compact ? 'p-3.5' : 'p-4'
      } ${
        task.completed
          ? 'bg-orbit-subtle/40 border-orbit-border/70 opacity-70'
          : isOverdue
          ? 'bg-orbit-surface border-orbit-warn/35 hover:border-orbit-warn/60 shadow-card'
          : 'bg-orbit-surface border-orbit-border hover:border-orbit-muted/40 shadow-card'
      }`}
    >
      <button
        type="button"
        onClick={handleToggle}
        aria-label={task.completed ? `Mark "${task.name}" as pending` : `Complete "${task.name}"`}
        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all duration-200 ${
          justChecked ? 'animate-check-pop' : ''
        } ${
          task.completed
            ? 'bg-orbit-accent border-orbit-accent text-white'
            : 'border-orbit-muted/40 hover:border-orbit-accent bg-orbit-surface'
        }`}
      >
        {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            className={`text-sm font-medium transition-all duration-200 ${
              task.completed ? 'line-through text-orbit-muted' : 'text-orbit-ink'
            }`}
          >
            {task.name}
          </p>

          <div className="flex items-center gap-2">
            {isOverdue && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-orbit-warn-soft text-orbit-warn">
                Overdue
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full ${style.badge}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
              {task.priority}
            </span>
          </div>
        </div>

        {!compact && task.notes && (
          <p className="mt-1 text-xs text-orbit-muted leading-relaxed line-clamp-2">
            {task.notes}
          </p>
        )}

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3 text-xs text-orbit-muted">
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {formatFriendlyDate(task.date)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {formatTime12h(task.time)}
            </span>
          </div>

          <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => onEdit(task)}
              aria-label={`Edit "${task.name}"`}
              className="p-1.5 rounded-lg text-orbit-muted hover:text-orbit-ink hover:bg-orbit-subtle transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteRequest(task)}
              aria-label={`Delete "${task.name}"`}
              className="p-1.5 rounded-lg text-orbit-muted hover:text-orbit-accent hover:bg-orbit-accent-soft transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
