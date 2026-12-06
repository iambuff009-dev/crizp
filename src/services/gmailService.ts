import { EmailMessage } from '../types';
import { evaluateEmailImportance } from '../utils/emailRules';

/**
 * Strictly read-only Gmail scope + basic email identity.
 * Never requests send, modify, compose, or delete permissions.
 */
export const GMAIL_READONLY_SCOPE =
  'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/userinfo.email';

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: {
              access_token?: string;
              error?: string;
              error_description?: string;
            }) => void;
          }) => {
            requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
          };
          revoke: (token: string, done?: () => void) => void;
        };
      };
    };
  }
}

export function requestGmailAccessToken(clientId: string): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!clientId.trim()) {
      reject(new Error('Missing Google OAuth Client ID.'));
      return;
    }

    const oauth2 = window.google?.accounts?.oauth2;
    if (!oauth2) {
      reject(
        new Error(
          'Google Identity Services script is not loaded yet. Check your internet connection and refresh.'
        )
      );
      return;
    }

    const tokenClient = oauth2.initTokenClient({
      client_id: clientId.trim(),
      scope: GMAIL_READONLY_SCOPE,
      callback: (response) => {
        if (response.error || !response.access_token) {
          reject(
            new Error(
              response.error_description || response.error || 'OAuth authorization cancelled.'
            )
          );
          return;
        }
        resolve(response.access_token);
      },
    });

    tokenClient.requestAccessToken({ prompt: 'consent' });
  });
}

export async function fetchConnectedUserEmail(accessToken: string): Promise<string> {
  const res = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return 'Connected Gmail Account';
  const data = (await res.json()) as { email?: string };
  return data.email || 'Connected Gmail Account';
}

interface GmailHeader {
  name: string;
  value: string;
}

interface GmailPart {
  mimeType?: string;
  body?: { data?: string };
  parts?: GmailPart[];
}

interface GmailMessageResponse {
  id: string;
  snippet?: string;
  internalDate?: string;
  payload?: {
    headers?: GmailHeader[];
    mimeType?: string;
    body?: { data?: string };
    parts?: GmailPart[];
  };
}

function decodeBase64Url(encoded?: string): string {
  if (!encoded) return '';
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return '';
  }
}

function extractPlainBody(part?: GmailPart): string {
  if (!part) return '';
  if (part.mimeType === 'text/plain' && part.body?.data) {
    return decodeBase64Url(part.body.data);
  }
  if (part.parts) {
    for (const child of part.parts) {
      const found = extractPlainBody(child);
      if (found) return found;
    }
  }
  if (part.mimeType === 'text/html' && part.body?.data) {
    const html = decodeBase64Url(part.body.data);
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  return '';
}

function parseSender(fromHeader: string): { name: string; email: string } {
  const match = fromHeader.match(/^(.*?)\s*<(.+?)>$/);
  if (match) {
    return {
      name: match[1].replace(/^"|"$/g, '').trim() || match[2],
      email: match[2].trim(),
    };
  }
  return { name: fromHeader.trim() || 'Unknown Sender', email: fromHeader.trim() };
}

/**
 * Fetches latest inbox messages using strictly READ-ONLY GET requests.
 * Never modifies labels or marks messages as read.
 */
export async function fetchReadOnlyGmailInbox(
  accessToken: string,
  maxResults = 15
): Promise<EmailMessage[]> {
  const listRes = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${maxResults}&labelIds=INBOX`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );

  if (!listRes.ok) {
    throw new Error(`Gmail API error (${listRes.status}). Please reconnect your account.`);
  }

  const listData = (await listRes.json()) as { messages?: { id: string }[] };
  const messageRefs = listData.messages || [];

  const detailed = await Promise.all(
    messageRefs.map(async (ref) => {
      const msgRes = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${ref.id}?format=full`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (!msgRes.ok) return null;
      return (await msgRes.json()) as GmailMessageResponse;
    })
  );

  return detailed
    .filter((m): m is GmailMessageResponse => m !== null)
    .map((msg) => {
      const headers = msg.payload?.headers || [];
      const getHeader = (name: string) =>
        headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

      const fromRaw = getHeader('From');
      const { name: senderName, email: senderEmail } = parseSender(fromRaw);
      const subject = getHeader('Subject') || '(No subject)';
      const body = extractPlainBody(msg.payload) || msg.snippet || '';
      const receivedAt = msg.internalDate
        ? new Date(Number(msg.internalDate)).toISOString()
        : new Date().toISOString();

      const importance = evaluateEmailImportance(senderName, senderEmail, subject, body);

      return {
        id: msg.id,
        senderName,
        senderEmail,
        subject,
        receivedAt,
        preview: msg.snippet || body.slice(0, 120),
        body,
        isImportant: importance.isImportant,
        importanceReasons: importance.reasons,
        isSample: false,
      };
    });
}
