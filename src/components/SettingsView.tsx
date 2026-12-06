import React, { useEffect, useState } from 'react';
import { Check, KeyRound, RotateCcw, User, Palette } from 'lucide-react';
import { ConfirmModal } from './ConfirmModal';

interface SettingsViewProps {
  userName: string;
  googleClientId: string;
  isGmailConnected: boolean;
  onUpdateName: (name: string) => void;
  onSaveClientId: (clientId: string) => void;
  onDisconnectGmail: () => void;
  onResetDemoData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  userName,
  googleClientId,
  isGmailConnected,
  onUpdateName,
  onSaveClientId,
  onDisconnectGmail,
  onResetDemoData,
}) => {
  const [nameInput, setNameInput] = useState(userName);
  const [clientIdInput, setClientIdInput] = useState(googleClientId);
  const [nameError, setNameError] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const themePresets = [
    { name: 'Orange', color: '#D96B3B', hover: '#C15A2C' },
    { name: 'Blue', color: '#4F7CAC', hover: '#3D648C' },
    { name: 'Green', color: '#4D8B68', hover: '#3C7053' },
    { name: 'Purple', color: '#8867B2', hover: '#705394' },
    { name: 'Rose', color: '#C65D7B', hover: '#A94B67' },
    { name: 'Teal', color: '#399A94', hover: '#2D7E79' },
  ];

  const [accentColor, setAccentColor] = useState(
    () => localStorage.getItem('crizp_accent') || '#D96B3B'
  );
  const [accentHover, setAccentHover] = useState(
    () => localStorage.getItem('crizp_accent_hover') || '#C15A2C'
  );
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('crizp_dark_mode') === 'true'
  );

  const [compactMode, setCompactMode] = useState(
    () => localStorage.getItem('crizp_compact_mode') === 'true'
  );

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--app-accent', accentColor);
    root.style.setProperty('--app-accent-hover', accentHover);
    root.style.setProperty('--app-accent-soft', accentColor + '18');
    root.classList.toggle('dark', darkMode);
    root.classList.toggle('compact', compactMode);

    localStorage.setItem('crizp_compact_mode', String(compactMode));
    localStorage.setItem('crizp_accent', accentColor);
    localStorage.setItem('crizp_accent_hover', accentHover);
    localStorage.setItem('crizp_dark_mode', String(darkMode));
  }, [accentColor, accentHover, darkMode, compactMode]);

  const choosePreset = (preset: typeof themePresets[number]) => {
    setAccentColor(preset.color);
    setAccentHover(preset.hover);
  };


  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameError('Name cannot be empty.');
      return;
    }
    onUpdateName(trimmed);
    setNameError('');
  };

  const handleSaveOAuth = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveClientId(clientIdInput.trim());
  };

  return (
    <div className="space-y-8 max-w-2xl animate-fade-up">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl text-orbit-ink">Settings</h1>
        <p className="text-sm text-orbit-muted mt-1">
          Personalize your greeting, configure Gmail OAuth, or restore sample data.
        </p>
      </div>

      {/* Theme Studio */}
      <section className="bg-orbit-surface border border-orbit-border rounded-2xl p-6 shadow-card space-y-5">
        <div className="flex items-center gap-2.5">
          <Palette className="w-4 h-4 text-orbit-accent" />
          <h2 className="text-base font-semibold text-orbit-ink">Theme Studio</h2>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-orbit-muted mb-3">
            Accent Color
          </p>
          <div className="flex flex-wrap gap-3">
            {themePresets.map((preset) => (
              <button
                key={preset.name}
                type="button"
                title={preset.name}
                aria-label={preset.name}
                onClick={() => choosePreset(preset)}
                className="w-9 h-9 rounded-full flex items-center justify-center ring-offset-2 ring-offset-orbit-surface transition-transform hover:scale-110"
                style={{
                  backgroundColor: preset.color,
                  boxShadow: accentColor === preset.color ? `0 0 0 2px ${preset.color}` : undefined,
                }}
              >
                {accentColor === preset.color && <Check className="w-4 h-4 text-white" />}
              </button>
            ))}
          </div>
          <p className="text-xs text-orbit-muted mt-2">Choose a preset or pick your own color below.</p>
        </div>

        <div className="flex items-center justify-between gap-4">
          <label htmlFor="custom-accent" className="text-sm font-medium text-orbit-ink">
            Custom Accent
          </label>
          <div className="flex items-center gap-2">
            <input
              id="custom-accent"
              type="color"
              value={accentColor}
              onChange={(e) => {
                setAccentColor(e.target.value);
                setAccentHover(e.target.value);
              }}
              className="w-10 h-10 cursor-pointer rounded-lg border border-orbit-border bg-orbit-surface p-1"
            />
            <span className="text-xs text-orbit-muted font-mono">{accentColor}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-2 border-t border-orbit-border">
          <div>
            <p className="text-sm font-medium text-orbit-ink">Dark Mode</p>
            <p className="text-xs text-orbit-muted mt-0.5">Switch between light and dark appearance</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={darkMode}
            onClick={() => setDarkMode((current) => !current)}
            className={`relative w-11 h-6 rounded-full transition-colors ${
              darkMode ? 'bg-orbit-accent' : 'bg-orbit-border'
            }`}
          >
            <span
              className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                darkMode ? 'translate-x-5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 pt-2 border-t border-orbit-border">
          <div>
            <p className="text-sm font-medium text-orbit-ink">Compact Mode</p>
            <p className="text-xs text-orbit-muted mt-0.5">Reduce spacing to fit more content on screen</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={compactMode}
            onClick={() => setCompactMode((current) => !current)}
            className={`relative w-11 h-6 rounded-full transition-colors ${
              compactMode ? 'bg-orbit-accent' : 'bg-orbit-border'
            }`}
          >
            <span
              className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                compactMode ? 'translate-x-5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="rounded-xl border border-orbit-border p-4 bg-orbit-bg">
          <p className="text-xs text-orbit-muted mb-2">Live Preview</p>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-orbit-ink">Your theme</span>
            <button
              type="button"
              className="px-3 py-2 rounded-lg text-white text-xs font-medium"
              style={{ backgroundColor: accentColor }}
            >
              Accent Button
            </button>
          </div>
        </div>
      </section>

      {/* Profile Name */}
      <section className="bg-orbit-surface border border-orbit-border rounded-2xl p-6 shadow-card space-y-4">
        <div className="flex items-center gap-2.5">
          <User className="w-4 h-4 text-orbit-accent" />
          <h2 className="text-base font-semibold text-orbit-ink">Personalization</h2>
        </div>

        <form onSubmit={handleSaveName} className="space-y-3">
          <div>
            <label
              htmlFor="settings-name"
              className="block text-xs font-semibold uppercase tracking-wider text-orbit-muted mb-1.5"
            >
              Display Name
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                id="settings-name"
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (nameError) setNameError('');
                }}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-orbit-border bg-orbit-bg/50 text-sm text-orbit-ink focus:outline-none focus:ring-2 focus:ring-orbit-accent/25 focus:border-orbit-accent"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-orbit-accent hover:bg-orbit-accent-hover text-white text-sm font-medium transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>Update Name</span>
              </button>
            </div>
            {nameError && <p className="mt-1 text-xs text-orbit-accent">{nameError}</p>}
          </div>
        </form>
      </section>

      {/* Gmail Integration Config */}
      <section className="bg-orbit-surface border border-orbit-border rounded-2xl p-6 shadow-card space-y-4">
        <div className="flex items-center gap-2.5">
          <KeyRound className="w-4 h-4 text-orbit-accent" />
          <h2 className="text-base font-semibold text-orbit-ink">Gmail OAuth Configuration</h2>
        </div>
        <p className="text-xs text-orbit-muted leading-relaxed">
          CRIZP requests strictly read-only permissions (<code>gmail.readonly</code>). You can
          store your Google Cloud OAuth Client ID locally in this browser or via{' '}
          <code>VITE_GOOGLE_CLIENT_ID</code>.
        </p>

        <form onSubmit={handleSaveOAuth} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={clientIdInput}
              onChange={(e) => setClientIdInput(e.target.value)}
              placeholder="Paste Google OAuth Client ID..."
              aria-label="Google OAuth Client ID"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-orbit-border bg-orbit-bg/50 text-sm text-orbit-ink focus:outline-none focus:ring-2 focus:ring-orbit-accent/25 focus:border-orbit-accent"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl border border-orbit-border bg-orbit-subtle hover:bg-orbit-border/60 text-sm font-medium text-orbit-ink transition-colors"
            >
              Save ID
            </button>
          </div>
        </form>

        {isGmailConnected && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onDisconnectGmail}
              className="text-xs font-medium text-orbit-accent hover:underline"
            >
              Disconnect current Gmail session
            </button>
          </div>
        )}
      </section>

      {/* Demo Data Reset */}
      <section className="bg-orbit-surface border border-orbit-border rounded-2xl p-6 shadow-card space-y-3">
        <div className="flex items-center gap-2.5">
          <RotateCcw className="w-4 h-4 text-orbit-warn" />
          <h2 className="text-base font-semibold text-orbit-ink">Demo Workspace</h2>
        </div>
        <p className="text-xs text-orbit-muted leading-relaxed">
          Restore the default sample tasks (Economics assignment, Presentation prep, Saturday notes)
          and switch back to sample demo emails. Your display name stays saved.
        </p>
        <button
          type="button"
          onClick={() => setShowResetConfirm(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-orbit-border bg-orbit-bg hover:bg-orbit-subtle text-sm font-medium text-orbit-ink transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Demo Data</span>
        </button>
      </section>

      <ConfirmModal
        isOpen={showResetConfirm}
        title="Reset demo data?"
        description="This will replace your current tasks with the original sample tasks so you can demonstrate CRIZP from a clean slate."
        confirmLabel="Reset Data"
        onConfirm={() => {
          onResetDemoData();
          setShowResetConfirm(false);
        }}
        onCancel={() => setShowResetConfirm(false)}
      />
    </div>
  );
};
