/**
 * Deterministic, rule-based (non-AI) importance evaluation for emails.
 * Checks subject/body keywords and trusted/work/academic sender patterns.
 */

const IMPORTANT_KEYWORDS: { phrase: string; label: string }[] = [
  { phrase: 'action required', label: 'Action required' },
  { phrase: 'deadline', label: 'Mentions deadline' },
  { phrase: 'due ', label: 'Due date mentioned' },
  { phrase: 'due:', label: 'Due date mentioned' },
  { phrase: 'submission', label: 'Submission notice' },
  { phrase: 'submit', label: 'Submission notice' },
  { phrase: 'assignment', label: 'Work assignment' },
  { phrase: 'meeting', label: 'Meeting details' },
  { phrase: 'urgent', label: 'Marked urgent' },
  { phrase: 'follow-up', label: 'Follow-up requested' },
  { phrase: 'follow up', label: 'Follow-up requested' },
  { phrase: 'presentation', label: 'Presentation update' },
  { phrase: 'schedule', label: 'Scheduling' },
  { phrase: 'exam', label: 'Exam / assessment' },
  { phrase: 'review', label: 'Review requested' },
];

const IMPORTANT_SENDER_PATTERNS: { pattern: string; label: string }[] = [
  { pattern: '.edu', label: 'Academic sender' },
  { pattern: 'prof.', label: 'Faculty sender' },
  { pattern: 'professor', label: 'Faculty sender' },
  { pattern: 'dean', label: 'Department sender' },
  { pattern: 'hr@', label: 'HR / Operations' },
  { pattern: 'registrar', label: 'Registrar notice' },
  { pattern: 'lead@', label: 'Team lead' },
  { pattern: 'manager', label: 'Manager' },
];

export function evaluateEmailImportance(
  senderName: string,
  senderEmail: string,
  subject: string,
  bodyOrPreview: string
): { isImportant: boolean; reasons: string[] } {
  const combinedText = `${subject} ${bodyOrPreview}`.toLowerCase();
  const senderCombined = `${senderName} ${senderEmail}`.toLowerCase();

  const reasons = new Set<string>();

  for (const rule of IMPORTANT_KEYWORDS) {
    if (combinedText.includes(rule.phrase)) {
      reasons.add(rule.label);
    }
  }

  for (const senderRule of IMPORTANT_SENDER_PATTERNS) {
    if (senderCombined.includes(senderRule.pattern)) {
      reasons.add(senderRule.label);
    }
  }

  const reasonList = Array.from(reasons);
  return {
    isImportant: reasonList.length > 0,
    reasons: reasonList.slice(0, 3),
  };
}
