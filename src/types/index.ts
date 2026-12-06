export type Priority = 'Low' | 'Medium' | 'High';

export type NavSection = 'overview' | 'tasks' | 'upcoming' | 'email' | 'settings';

export type TaskFilter = 'all' | 'pending' | 'completed';

export interface Task {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD (local date)
  time: string; // HH:mm (24-hour format)
  notes?: string;
  priority: Priority;
  completed: boolean;
  createdAt: string;
}

export interface EmailMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  receivedAt: string; // ISO date string or displayable timestamp
  preview: string;
  body: string;
  isImportant: boolean;
  importanceReasons: string[];
  isSample?: boolean;
}

export interface ToastMessage {
  id: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}
