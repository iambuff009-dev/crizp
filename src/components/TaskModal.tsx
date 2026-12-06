import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Priority, Task } from '../types';
import { toLocalDateISO } from '../utils/dateUtils';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  defaultDate?: string;
  onClose: () => void;
  onSave: (data: {
    name: string;
    date: string;
    time: string;
    notes: string;
    priority: Priority;
  }) => void;
}

const PRIORITIES: Priority[] = ['Low', 'Medium', 'High'];

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  editingTask,
  defaultDate,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [date, setDate] = useState(toLocalDateISO());
  const [time, setTime] = useState('17:00');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [errors, setErrors] = useState<{ name?: string; date?: string; time?: string }>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setName(editingTask.name);
      setDate(editingTask.date);
      setTime(editingTask.time);
      setNotes(editingTask.notes || '');
      setPriority(editingTask.priority);
    } else {
      setName('');
      setDate(defaultDate || toLocalDateISO());
      setTime('17:00');
      setNotes('');
      setPriority('Medium');
    }
    setErrors({});
  }, [isOpen, editingTask, defaultDate]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; date?: string; time?: string } = {};

    if (!name.trim()) nextErrors.name = 'Task name is required.';
    if (!date) nextErrors.date = 'Date is required.';
    if (!time) nextErrors.time = 'Time is required.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      name: name.trim(),
      date,
      time,
      notes: notes.trim(),
      priority,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-orbit-ink/30 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="animate-fade-up w-full max-w-lg bg-orbit-surface border border-orbit-border rounded-2xl shadow-modal overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-orbit-border">
          <h2 id="task-modal-title" className="font-serif text-2xl text-orbit-ink">
            {editingTask ? 'Edit task' : 'New task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-orbit-muted hover:text-orbit-ink hover:bg-orbit-subtle transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label htmlFor="task-name" className="block text-xs font-semibold uppercase tracking-wider text-orbit-muted mb-1.5">
              Task name <span className="text-orbit-accent">*</span>
            </label>
            <input
              id="task-name"
              type="text"
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="e.g., Complete economics assignment"
              className="w-full px-3.5 py-2.5 rounded-xl border border-orbit-border bg-orbit-bg/50 text-sm text-orbit-ink placeholder:text-orbit-muted/60 focus:outline-none focus:ring-2 focus:ring-orbit-accent/25 focus:border-orbit-accent"
            />
            {errors.name && <p className="mt-1 text-xs text-orbit-accent">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="task-date" className="block text-xs font-semibold uppercase tracking-wider text-orbit-muted mb-1.5">
                Date <span className="text-orbit-accent">*</span>
              </label>
              <input
                id="task-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-orbit-border bg-orbit-bg/50 text-sm text-orbit-ink focus:outline-none focus:ring-2 focus:ring-orbit-accent/25 focus:border-orbit-accent"
              />
              {errors.date && <p className="mt-1 text-xs text-orbit-accent">{errors.date}</p>}
            </div>

            <div>
              <label htmlFor="task-time" className="block text-xs font-semibold uppercase tracking-wider text-orbit-muted mb-1.5">
                Time <span className="text-orbit-accent">*</span>
              </label>
              <input
                id="task-time"
                type="time"
                value={time}
                onChange={(e) => {
                  setTime(e.target.value);
                  if (errors.time) setErrors((prev) => ({ ...prev, time: undefined }));
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-orbit-border bg-orbit-bg/50 text-sm text-orbit-ink focus:outline-none focus:ring-2 focus:ring-orbit-accent/25 focus:border-orbit-accent"
              />
              {errors.time && <p className="mt-1 text-xs text-orbit-accent">{errors.time}</p>}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-orbit-muted mb-1.5">
              Priority
            </span>
            <div className="grid grid-cols-3 gap-2">
              {PRIORITIES.map((level) => {
                const selected = priority === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setPriority(level)}
                    className={`py-2 px-3 rounded-xl text-sm font-medium border transition-all ${
                      selected
                        ? 'border-orbit-accent bg-orbit-accent-soft text-orbit-accent'
                        : 'border-orbit-border bg-orbit-surface text-orbit-muted hover:text-orbit-ink hover:bg-orbit-subtle/60'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="task-notes" className="block text-xs font-semibold uppercase tracking-wider text-orbit-muted mb-1.5">
              Notes <span className="font-normal lowercase">(optional)</span>
            </label>
            <textarea
              id="task-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add helpful context, links, or sub-steps..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-orbit-border bg-orbit-bg/50 text-sm text-orbit-ink placeholder:text-orbit-muted/60 focus:outline-none focus:ring-2 focus:ring-orbit-accent/25 focus:border-orbit-accent resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-orbit-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-orbit-muted hover:text-orbit-ink hover:bg-orbit-subtle transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-medium bg-orbit-accent hover:bg-orbit-accent-hover text-white transition-colors"
            >
              {editingTask ? 'Save changes' : 'Save task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
