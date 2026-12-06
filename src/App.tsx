import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, Plus, LayoutDashboard, CheckSquare, CalendarDays, Mail, Settings, X } from 'lucide-react';
import { ConfirmModal } from './components/ConfirmModal';
import { EmailView } from './components/EmailView';
import { OverviewView } from './components/OverviewView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { TaskModal } from './components/TaskModal';
import { TasksView } from './components/TasksView';
import { ToastContainer } from './components/Toast';
import { UpcomingView } from './components/UpcomingView';
import { WelcomeModal } from './components/WelcomeModal';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  fetchConnectedUserEmail,
  fetchReadOnlyGmailInbox,
  requestGmailAccessToken,
} from './services/gmailService';
import { EmailMessage, NavSection, Priority, Task, ToastMessage } from './types';

export default function App() {
  const [userName, setUserName] = useLocalStorage<string>('orbit_user_name', '');
  const [tasks, setTasks] = useLocalStorage<Task[]>('orbit_tasks_v1', []);
  const [googleClientId, setGoogleClientId] = useLocalStorage<string>(
    'orbit_google_client_id',
    import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
  );

  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [commandIndex, setCommandIndex] = useState(0);



  const commandItems = [
    { label: 'Create a new task', category: 'Actions', icon: Plus, action: () => openAddTask() },
    { label: 'Open dashboard', category: 'Navigation', icon: LayoutDashboard, action: () => setActiveNav('overview') },
    { label: 'View all tasks', category: 'Navigation', icon: CheckSquare, action: () => setActiveNav('tasks') },
    { label: 'Open upcoming', category: 'Navigation', icon: CalendarDays, action: () => setActiveNav('upcoming') },
    { label: 'Open email', category: 'Navigation', icon: Mail, action: () => setActiveNav('email') },
    { label: 'Open settings', category: 'Navigation', icon: Settings, action: () => setActiveNav('settings') },
  ];

  const filteredCommands = commandItems.filter((item) =>
    item.label.toLowerCase().includes(commandQuery.toLowerCase())
  );

  const runCommand = (item: (typeof commandItems)[number]) => {
    item.action();
    setCommandOpen(false);
    setCommandQuery('');
    setCommandIndex(0);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((open) => !open);
        setCommandQuery('');
        setCommandIndex(0);
      }

      if (!commandOpen) return;

      if (event.key === 'Escape') {
        setCommandOpen(false);
        setCommandQuery('');
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setCommandIndex((index) =>
          Math.min(index + 1, filteredCommands.length - 1)
        );
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setCommandIndex((index) => Math.max(index - 1, 0));
      } else if (event.key === 'Enter' && filteredCommands[commandIndex]) {
        event.preventDefault();
        runCommand(filteredCommands[commandIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandOpen, commandQuery, commandIndex, filteredCommands]);

  useEffect(() => {
    setCommandIndex(0);
  }, [commandQuery]);

  // Task Modal & Delete Confirmation State
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultModalDate, setDefaultModalDate] = useState<string | undefined>(undefined);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  // Email State (Demo mode by default; OAuth token kept strictly in memory)
  const [gmailAccessToken, setGmailAccessToken] = useState<string>('');
  const [connectedEmailAddress, setConnectedEmailAddress] = useState<string>('');
  const [emails, setEmails] = useState<EmailMessage[]>([]);
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [oauthError, setOauthError] = useState('');

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string, actionLabel?: string, onAction?: () => void) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, actionLabel, onAction }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4000);
    },
    [dismissToast]
  );

  // Task CRUD Handlers
  const openAddTask = (dateOverride?: string) => {
    setEditingTask(null);
    setDefaultModalDate(dateOverride);
    setIsTaskModalOpen(true);
  };

  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setDefaultModalDate(undefined);
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = (data: {
    name: string;
    date: string;
    time: string;
    notes: string;
    priority: Priority;
  }) => {
    if (editingTask) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === editingTask.id
            ? {
                ...t,
                name: data.name,
                date: data.date,
                time: data.time,
                notes: data.notes,
                priority: data.priority,
              }
            : t
        )
      );
      pushToast('Task updated');
    } else {
      const newTask: Task = {
        id: `task-${Date.now()}`,
        name: data.name,
        date: data.date,
        time: data.time,
        notes: data.notes,
        priority: data.priority,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) => [newTask, ...prev]);
      pushToast('Task added');
    }
    setIsTaskModalOpen(false);
    setEditingTask(null);
  };

  const handleToggleTask = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;

    const nextCompleted = !target.completed;
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: nextCompleted } : t))
    );

    if (nextCompleted) {
      pushToast(`Completed "${target.name}"`, 'Undo', () => {
        setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: false } : t)));
      });
    } else {
      pushToast(`Reopened "${target.name}"`);
    }
  };

  const handleConfirmDelete = () => {
    if (!taskToDelete) return;
    const deleted = taskToDelete;
    setTasks((prev) => prev.filter((t) => t.id !== deleted.id));
    setTaskToDelete(null);

    pushToast(`Deleted "${deleted.name}"`, 'Undo', () => {
      setTasks((prev) => [deleted, ...prev]);
    });
  };

  // Gmail Read-Only OAuth Handlers
  const handleConnectGmail = async (overrideClientId?: string) => {
    const activeClientId = (overrideClientId ?? googleClientId).trim();
    if (!activeClientId) return;

    setIsEmailLoading(true);
    setOauthError('');

    try {
      const token = await requestGmailAccessToken(activeClientId);
      const [userEmail, inboxMessages] = await Promise.all([
        fetchConnectedUserEmail(token),
        fetchReadOnlyGmailInbox(token, 15),
      ]);

      setGmailAccessToken(token);
      setConnectedEmailAddress(userEmail);
      setEmails(inboxMessages);
      pushToast(`Connected ${userEmail} (read-only)`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to connect Gmail.';
      setOauthError(msg);
    } finally {
      setIsEmailLoading(false);
    }
  };

  const handleRefreshGmail = async () => {
    if (!gmailAccessToken) return;
    setIsEmailLoading(true);
    setOauthError('');
    try {
      const inboxMessages = await fetchReadOnlyGmailInbox(gmailAccessToken, 15);
      setEmails(inboxMessages);
      pushToast('Inbox refreshed');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Session expired. Please reconnect.';
      setOauthError(msg);
    } finally {
      setIsEmailLoading(false);
    }
  };

  const handleDisconnectGmail = () => {
    if (gmailAccessToken && window.google?.accounts?.oauth2) {
      window.google.accounts.oauth2.revoke(gmailAccessToken);
    }
    setGmailAccessToken('');
    setConnectedEmailAddress('');
    setOauthError('');
    setEmails([]);
    pushToast('Email disconnected');
  };

  const handleResetDemoData = () => {
    setTasks([]);
    setGmailAccessToken('');
    setConnectedEmailAddress('');
    setOauthError('');
    setEmails([]);
    pushToast('CRIZP cleared');
  };

  const pendingCount = useMemo(() => tasks.filter((t) => !t.completed).length, [tasks]);
  const importantEmailCount = useMemo(
    () => emails.filter((e) => e.isImportant).length,
    [emails]
  );

  return (
    <div className="min-h-screen bg-orbit-bg text-orbit-ink">
      {!userName && <WelcomeModal onSaveName={(name) => setUserName(name)} />}
      {commandOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-start justify-center px-4 pt-[15vh]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setCommandOpen(false);
              setCommandQuery('');
            }
          }}
        >
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-orbit-border bg-orbit-surface shadow-modal animate-fade-up">
            <div className="flex items-center gap-3 px-4 border-b border-orbit-border">
              <Search className="w-5 h-5 text-orbit-muted shrink-0" />
              <input
                autoFocus
                value={commandQuery}
                onChange={(event) => setCommandQuery(event.target.value)}
                placeholder="Search commands..."
                className="w-full py-4 bg-transparent outline-none text-orbit-ink placeholder:text-orbit-muted"
              />
              <button
                onClick={() => {
                  setCommandOpen(false);
                  setCommandQuery('');
                }}
                className="p-1.5 rounded-lg text-orbit-muted hover:bg-orbit-subtle"
                aria-label="Close command palette"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-2 max-h-[55vh] overflow-y-auto">
              {filteredCommands.length > 0 ? (
                <>
                  <p className="px-3 py-2 text-[10px] uppercase tracking-wider font-semibold text-orbit-muted">
                    Quick Actions
                  </p>
                  {filteredCommands.map((item, index) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        onClick={() => runCommand(item)}
                        onMouseEnter={() => setCommandIndex(index)}
                        className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-colors ${
                          commandIndex === index
                            ? 'bg-orbit-accent-soft text-orbit-accent'
                            : 'text-orbit-ink hover:bg-orbit-subtle'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="text-sm flex-1">{item.label}</span>
                        <span className="text-xs text-orbit-muted">↵</span>
                      </button>
                    );
                  })}
                </>
              ) : (
                <div className="py-10 text-center text-sm text-orbit-muted">
                  No matching commands found.
                </div>
              )}
            </div>

            <div className="flex items-center justify-between px-4 py-3 border-t border-orbit-border text-[11px] text-orbit-muted">
              <span>Navigate with ↑ ↓ and press Enter</span>
              <span className="flex items-center gap-1.5">
                <kbd className="px-1.5 py-0.5 rounded border border-orbit-border">Ctrl</kbd>
                <kbd className="px-1.5 py-0.5 rounded border border-orbit-border">K</kbd>
              </span>
            </div>
          </div>
        </div>
      )}


      <Sidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        onOpenAddTask={() => openAddTask()}
        userName={userName}
        pendingCount={pendingCount}
        importantEmailCount={importantEmailCount}
      />

      <main className="md:pl-64 pb-24 md:pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-10">
          {activeNav === 'overview' && (
            <OverviewView
              userName={userName || 'there'}
              tasks={tasks}
              emails={emails}
              isGmailConnected={Boolean(gmailAccessToken)}
              onOpenAddTask={() => openAddTask()}
              onToggleTask={handleToggleTask}
              onEditTask={openEditTask}
              onDeleteRequest={setTaskToDelete}
              onNavigate={setActiveNav}
            />
          )}

          {activeNav === 'tasks' && (
            <TasksView
              tasks={tasks}
              onOpenAddTask={() => openAddTask()}
              onToggleTask={handleToggleTask}
              onEditTask={openEditTask}
              onDeleteRequest={setTaskToDelete}
            />
          )}

          {activeNav === 'upcoming' && (
            <UpcomingView
              tasks={tasks}
              onOpenAddTaskForDate={(dateISO) => openAddTask(dateISO)}
              onToggleTask={handleToggleTask}
              onEditTask={openEditTask}
              onDeleteRequest={setTaskToDelete}
            />
          )}

          {activeNav === 'email' && (
            <EmailView
              emails={emails}
              isGmailConnected={Boolean(gmailAccessToken)}
              connectedEmailAddress={connectedEmailAddress}
              googleClientId={googleClientId}
              isLoading={isEmailLoading}
              oauthError={oauthError}
              onSaveClientId={(id) => {
                setGoogleClientId(id);
                pushToast('OAuth Client ID saved');
              }}
              onConnectGmail={handleConnectGmail}
              onDisconnectGmail={handleDisconnectGmail}
              onRefreshGmail={handleRefreshGmail}
            />
          )}

          {activeNav === 'settings' && (
            <SettingsView
              userName={userName}
              googleClientId={googleClientId}
              isGmailConnected={Boolean(gmailAccessToken)}
              onUpdateName={(name) => {
                setUserName(name);
                pushToast('Name updated');
              }}
              onSaveClientId={(id) => {
                setGoogleClientId(id);
                pushToast('OAuth Client ID saved');
              }}
              onDisconnectGmail={handleDisconnectGmail}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </div>
      </main>

      <TaskModal
        isOpen={isTaskModalOpen}
        editingTask={editingTask}
        defaultDate={defaultModalDate}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
      />

      <ConfirmModal
        isOpen={Boolean(taskToDelete)}
        title="Delete this task?"
        description={
          taskToDelete
            ? `"${taskToDelete.name}" will be removed from your schedule.`
            : ''
        }
        confirmLabel="Delete task"
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
