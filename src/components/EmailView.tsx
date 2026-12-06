import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Info,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Unplug,
} from 'lucide-react';
import { EmailMessage } from '../types';
import { formatEmailDate } from '../utils/dateUtils';

interface EmailViewProps {
  emails: EmailMessage[];
  isGmailConnected: boolean;
  connectedEmailAddress: string;
  googleClientId: string;
  isLoading: boolean;
  oauthError: string;
  onSaveClientId: (clientId: string) => void;
  onConnectGmail: (overrideClientId?: string) => void;
  onDisconnectGmail: () => void;
  onRefreshGmail: () => void;
}

export const EmailView: React.FC<EmailViewProps> = ({
  emails,
  isGmailConnected,
  connectedEmailAddress,
  googleClientId,
  isLoading,
  oauthError,
  onSaveClientId,
  onConnectGmail,
  onDisconnectGmail,
  onRefreshGmail,
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'important'>('all');
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(
    emails[0]?.id ?? null
  );
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [clientIdDraft, setClientIdDraft] = useState(googleClientId);

  const visibleEmails = useMemo(() => {
    if (filterMode === 'important') {
      return emails.filter((e) => e.isImportant);
    }
    return emails;
  }, [emails, filterMode]);

  const selectedEmail =
    visibleEmails.find((e) => e.id === selectedEmailId) || visibleEmails[0] || null;

  const handleConnectClick = () => {
    if (!googleClientId.trim()) {
      setClientIdDraft(googleClientId);
      setShowSetupModal(true);
      return;
    }
    onConnectGmail();
  };

  const handleSaveAndConnect = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = clientIdDraft.trim();
    if (!trimmed) return;
    onSaveClientId(trimmed);
    setShowSetupModal(false);
    onConnectGmail(trimmed);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-serif text-3xl sm:text-4xl text-orbit-ink">Email</h1>
            {!isGmailConnected ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-orbit-warn-soft text-orbit-warn border border-orbit-warn/20">
                <Info className="w-3.5 h-3.5" />
                Sample Data — Demo Mode
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-orbit-sage-soft text-orbit-sage border border-orbit-sage/20">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Connected: {connectedEmailAddress}
              </span>
            )}
          </div>
          <p className="text-sm text-orbit-muted mt-1">
            Read-only inbox view highlighting deadlines, meetings, and action items using keyword
            rules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isGmailConnected ? (
            <>
              <button
                type="button"
                onClick={handleConnectClick}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orbit-accent hover:bg-orbit-accent-hover disabled:opacity-60 text-white text-sm font-medium transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>{isLoading ? 'Connecting...' : 'Connect Gmail'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setClientIdDraft(googleClientId);
                  setShowSetupModal(true);
                }}
                className="px-3.5 py-2.5 rounded-xl border border-orbit-border bg-orbit-surface hover:bg-orbit-subtle text-xs font-medium text-orbit-muted hover:text-orbit-ink transition-colors"
              >
                OAuth Setup
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onRefreshGmail}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-orbit-border bg-orbit-surface hover:bg-orbit-subtle text-xs font-medium text-orbit-ink transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={onDisconnectGmail}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-orbit-border bg-orbit-surface hover:bg-orbit-subtle text-xs font-medium text-orbit-muted hover:text-orbit-ink transition-colors"
              >
                <Unplug className="w-3.5 h-3.5" />
                <span>Disconnect (Use Demo)</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Read-Only Security Notice */}
      <div className="bg-orbit-surface border border-orbit-border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-orbit-sage-soft text-orbit-sage flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <p className="text-xs text-orbit-muted leading-relaxed">
            <strong className="text-orbit-ink">Strict Read-Only Access:</strong> CRIZP uses
            Google OAuth (<code className="text-[11px]">gmail.readonly</code>). We never ask for
            your password and never send, modify, mark as read, or delete your emails.
          </p>
        </div>
      </div>

      {oauthError && (
        <div className="bg-orbit-warn-soft border border-orbit-warn/30 rounded-xl p-4 flex items-start gap-3 text-xs text-orbit-ink">
          <AlertCircle className="w-4 h-4 text-orbit-warn shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Gmail connection could not be completed</p>
            <p className="text-orbit-muted mt-0.5">{oauthError}</p>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-orbit-subtle border border-orbit-border">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filterMode === 'all'
                ? 'bg-orbit-surface text-orbit-ink shadow-sm'
                : 'text-orbit-muted hover:text-orbit-ink'
            }`}
          >
            All ({emails.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('important')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filterMode === 'important'
                ? 'bg-orbit-surface text-orbit-ink shadow-sm'
                : 'text-orbit-muted hover:text-orbit-ink'
            }`}
          >
            Important ({emails.filter((e) => e.isImportant).length})
          </button>
        </div>
      </div>

      {/* Email Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-2.5">
          {visibleEmails.length === 0 ? (
            <div className="bg-orbit-surface border border-orbit-border rounded-2xl p-8 text-center text-sm text-orbit-muted">
              No emails match this filter.
            </div>
          ) : (
            visibleEmails.map((email) => {
              const active = selectedEmail?.id === email.id;
              return (
                <button
                  key={email.id}
                  type="button"
                  onClick={() => setSelectedEmailId(email.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    active
                      ? 'bg-orbit-surface border-orbit-accent shadow-card'
                      : 'bg-orbit-surface border-orbit-border hover:border-orbit-muted/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold text-orbit-ink truncate">
                      {email.senderName}
                    </span>
                    <span className="text-[11px] text-orbit-muted shrink-0">
                      {formatEmailDate(email.receivedAt)}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-orbit-ink line-clamp-1 mb-1">
                    {email.subject}
                  </p>
                  <p className="text-xs text-orbit-muted line-clamp-2">{email.preview}</p>

                  {email.isImportant && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-orbit-accent-soft text-orbit-accent">
                        Important
                      </span>
                      {email.importanceReasons[0] && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-orbit-subtle text-orbit-muted">
                          {email.importanceReasons[0]}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Reading Pane */}
        <div className="lg:col-span-7">
          {selectedEmail ? (
            <div className="bg-orbit-surface border border-orbit-border rounded-2xl p-6 shadow-card h-full">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-orbit-border">
                <div className="flex flex-wrap items-center gap-2">
                  {selectedEmail.isSample && (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-orbit-warn-soft text-orbit-warn">
                      Sample Demo Email
                    </span>
                  )}
                  {selectedEmail.isImportant &&
                    selectedEmail.importanceReasons.map((reason) => (
                      <span
                        key={reason}
                        className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-orbit-accent-soft text-orbit-accent"
                      >
                        {reason}
                      </span>
                    ))}
                </div>
                <span className="text-xs text-orbit-muted">
                  {new Date(selectedEmail.receivedAt).toLocaleString()}
                </span>
              </div>

              <h2 className="font-serif text-2xl text-orbit-ink mt-4 mb-2">
                {selectedEmail.subject}
              </h2>

              <p className="text-xs text-orbit-muted mb-6">
                From <span className="font-medium text-orbit-ink">{selectedEmail.senderName}</span>{' '}
                &lt;{selectedEmail.senderEmail}&gt;
              </p>

              <div className="text-sm text-orbit-ink/90 leading-relaxed whitespace-pre-line">
                {selectedEmail.body}
              </div>
            </div>
          ) : (
            <div className="bg-orbit-surface border border-orbit-border rounded-2xl p-10 text-center text-sm text-orbit-muted">
              Select an email from the list to read its details.
            </div>
          )}
        </div>
      </div>

      {/* Honest OAuth Configuration Modal (shown if no Client ID is set yet) */}
      {showSetupModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-orbit-ink/30 backdrop-blur-[2px] p-4"
          onClick={() => setShowSetupModal(false)}
        >
          <div
            className="animate-fade-up w-full max-w-lg bg-orbit-surface border border-orbit-border rounded-2xl shadow-modal p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-orbit-accent-soft text-orbit-accent flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <h3 className="font-serif text-2xl text-orbit-ink">Configure Gmail OAuth</h3>
            </div>

            <p className="text-xs text-orbit-muted leading-relaxed">
              CRIZP connects directly to Google via OAuth 2.0 in your browser (no password is ever
              entered on this site). To connect a live Gmail inbox, provide a Google Cloud OAuth
              Client ID with the <code className="text-orbit-ink">gmail.readonly</code> scope.
            </p>

            <ol className="text-xs text-orbit-muted space-y-1.5 list-decimal list-inside bg-orbit-bg rounded-xl p-3.5 border border-orbit-border">
              <li>
                Open{' '}
                <a
                  href="https://console.cloud.google.com/apis/credentials"
                  target="_blank"
                  rel="noreferrer"
                  className="text-orbit-accent hover:underline inline-flex items-center gap-0.5"
                >
                  Google Cloud Console <ExternalLink className="w-3 h-3" />
                </a>{' '}
                and enable the <strong>Gmail API</strong>.
              </li>
              <li>Configure the OAuth consent screen and add yourself as a test user.</li>
              <li>
                Create a <strong>Web Application</strong> OAuth Client ID and add{' '}
                <code className="text-orbit-ink">{window.location.origin}</code> to Authorized
                JavaScript Origins.
              </li>
              <li>Paste your Client ID below (or keep using Demo Mode anytime).</li>
            </ol>

            <form onSubmit={handleSaveAndConnect} className="space-y-4">
              <div>
                <label
                  htmlFor="oauth-client-id"
                  className="block text-xs font-semibold uppercase tracking-wider text-orbit-muted mb-1.5"
                >
                  Google OAuth Client ID
                </label>
                <input
                  id="oauth-client-id"
                  type="text"
                  value={clientIdDraft}
                  onChange={(e) => setClientIdDraft(e.target.value)}
                  placeholder="1234567890-abcdef.apps.googleusercontent.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-orbit-border bg-orbit-bg/60 text-sm text-orbit-ink focus:outline-none focus:ring-2 focus:ring-orbit-accent/25 focus:border-orbit-accent"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSetupModal(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-orbit-muted hover:text-orbit-ink hover:bg-orbit-subtle"
                >
                  Stay in Demo Mode
                </button>
                <button
                  type="submit"
                  disabled={!clientIdDraft.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-orbit-accent hover:bg-orbit-accent-hover disabled:opacity-50 text-white"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Save &amp; Connect</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
