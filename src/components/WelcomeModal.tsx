import React, { useState } from 'react';
import { ArrowRight, Compass } from 'lucide-react';

interface WelcomeModalProps {
  onSaveName: (name: string) => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ onSaveName }) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter your name to get started.');
      return;
    }
    onSaveName(trimmed);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-orbit-ink/30 backdrop-blur-[2px] p-4"
    >
      <div className="animate-fade-up w-full max-w-md bg-orbit-surface border border-orbit-border rounded-2xl shadow-modal p-8">
        <div className="w-10 h-10 rounded-xl bg-orbit-accent-soft text-orbit-accent flex items-center justify-center mb-6">
          <Compass className="w-5 h-5" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-widest text-orbit-muted mb-2">
          Welcome to CRIZP
        </p>
        <h1
          id="welcome-title"
          className="font-serif text-3xl sm:text-4xl text-orbit-ink leading-tight mb-3"
        >
          Good to have you here. What should we call you?
        </h1>
        <p className="text-sm text-orbit-muted mb-6">
          Your quiet, personal staff for organizing tasks, days, and important messages.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="welcome-name-input" className="sr-only">
              Your name
            </label>
            <input
              id="welcome-name-input"
              type="text"
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter your first name..."
              className="w-full px-4 py-3 rounded-xl border border-orbit-border bg-orbit-bg/60 text-orbit-ink placeholder:text-orbit-muted/60 focus:outline-none focus:ring-2 focus:ring-orbit-accent/30 focus:border-orbit-accent transition-all"
            />
            {error && <p className="mt-1.5 text-xs text-orbit-accent">{error}</p>}
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-orbit-accent hover:bg-orbit-accent-hover text-white font-medium text-sm transition-colors"
          >
            <span>Enter CRIZP</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
