import { EmailMessage, Task } from '../types';
import { addDaysISO, getUpcomingSaturdayISO, toLocalDateISO } from '../utils/dateUtils';
import { evaluateEmailImportance } from '../utils/emailRules';

export function createDemoTasks(): Task[] {
  const today = toLocalDateISO();
  const tomorrow = addDaysISO(1);
  const saturday = getUpcomingSaturdayISO();
  const yesterday = addDaysISO(-1);
  const now = new Date().toISOString();

  return [
    {
      id: 'demo-task-1',
      name: 'Complete economics assignment',
      date: today,
      time: '16:00',
      notes: 'Finish macro policy section and double-check references before upload.',
      priority: 'High',
      completed: false,
      createdAt: now,
    },
    {
      id: 'demo-task-2',
      name: 'Prepare presentation',
      date: today,
      time: '18:30',
      notes: 'Refine slides 4–8 and rehearse the 3-minute product walkthrough.',
      priority: 'High',
      completed: false,
      createdAt: now,
    },
    {
      id: 'demo-task-3',
      name: 'Reply to project email',
      date: tomorrow,
      time: '10:00',
      notes: 'Confirm timeline with Maya and share finalized slide deck.',
      priority: 'Medium',
      completed: false,
      createdAt: now,
    },
    {
      id: 'demo-task-4',
      name: 'Review chapter notes',
      date: saturday,
      time: '11:00',
      notes: 'Summarize key graphs from Chapters 5 and 6.',
      priority: 'Low',
      completed: false,
      createdAt: now,
    },
    {
      id: 'demo-task-5',
      name: 'Outline weekly study plan',
      date: today,
      time: '09:00',
      notes: 'Block focused morning hours for coursework.',
      priority: 'Medium',
      completed: true,
      createdAt: now,
    },
    {
      id: 'demo-task-6',
      name: 'Send signed lab form',
      date: yesterday,
      time: '15:00',
      notes: 'Upload PDF to the department portal.',
      priority: 'Medium',
      completed: false,
      createdAt: now,
    },
  ];
}

export function createDemoEmails(): EmailMessage[] {
  const now = new Date();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600 * 1000).toISOString();

  const rawSamples = [
    {
      id: 'demo-email-1',
      senderName: 'Prof. Elena Vance',
      senderEmail: 'e.vance@university.edu',
      subject: 'Action Required: Economics Assignment Submission Portal',
      receivedAt: hoursAgo(2),
      preview:
        'Reminder that the Problem Set 4 submission closes tonight at 11:59 PM. Please verify your PDF format...',
      body: `Hi everyone,\n\nThis is a quick reminder that the deadline for Economics Problem Set 4 submission is tonight at 11:59 PM on the course portal.\n\nPlease make sure:\n1. Your graphs are clearly labeled.\n2. You upload a single PDF file.\n3. Your student ID appears on page one.\n\nIf you encounter upload issues, email the TA before 9:00 PM.\n\nBest,\nProf. Elena Vance`,
    },
    {
      id: 'demo-email-2',
      senderName: 'Maya Lin',
      senderEmail: 'maya.lin@projectteam.org',
      subject: 'Follow-up: Tomorrow 10 AM Presentation Sync Meeting',
      receivedAt: hoursAgo(5),
      preview:
        'Hey! Can we do a quick dry run before the pitch? Need your updated slides prior to our meeting...',
      body: `Hi there,\n\nThanks for taking the lead on the middle section of the deck.\n\nCould you reply with your final slide notes before tomorrow's 10:00 AM meeting? We want to lock the transitions and practice timing once through.\n\nTalk soon,\nMaya`,
    },
    {
      id: 'demo-email-3',
      senderName: 'Academic Advising Office',
      senderEmail: 'advising@university.edu',
      subject: 'Upcoming Course Registration Deadline & Schedule Review',
      receivedAt: hoursAgo(26),
      preview:
        'Spring semester registration opens Monday. Review your degree audit and resolve any holds...',
      body: `Hello,\n\nSpring semester registration opens this Monday at 8:00 AM.\n\nAction required before registration:\n- Review your updated schedule plan\n- Confirm prerequisite approvals with your advisor\n- Clear any library or lab fee holds\n\nWarm regards,\nAcademic Advising`,
    },
    {
      id: 'demo-email-4',
      senderName: 'Liam Patel',
      senderEmail: 'liam.p@designclub.co',
      subject: 'Urgent: Room change for Thursday workshop',
      receivedAt: hoursAgo(30),
      preview:
        'Heads up—our meeting moved from Hall B to Studio 204 due to AV maintenance...',
      body: `Hi team,\n\nQuick urgent update: Thursday's design workshop meeting has been relocated from Hall B to Studio 204.\n\nSame time (5:00 PM). Please bring your laptops.\n\nBest,\nLiam`,
    },
    {
      id: 'demo-email-5',
      senderName: 'Morning Paper Digest',
      senderEmail: 'digest@morningpaper.example.com',
      subject: 'Weekend reading: Quiet cities and urban parks',
      receivedAt: hoursAgo(42),
      preview:
        'Five thoughtful essays on public libraries, transit architecture, and neighborhood design...',
      body: `Happy weekend,\n\nHere are five essays we enjoyed this week on how walkable streets and small neighborhood parks shape daily routines.\n\nRead online anytime—no rush.`,
    },
  ];

  return rawSamples.map((item) => {
    const evaluation = evaluateEmailImportance(
      item.senderName,
      item.senderEmail,
      item.subject,
      item.body
    );

    return {
      ...item,
      isImportant: evaluation.isImportant,
      importanceReasons: evaluation.reasons,
      isSample: true,
    };
  });
}
