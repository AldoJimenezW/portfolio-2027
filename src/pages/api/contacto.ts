import type { APIRoute } from 'astro';
import { CONTACT_FROM, CONTACT_TO, RESEND_API_KEY, TURNSTILE_SECRET_KEY } from 'astro:env/server';
import { Resend } from 'resend';
import { buildEmail } from '../../lib/contact/email';
import { handleContact, type ContactDeps } from '../../lib/contact/handler';
import { createRateLimiter } from '../../lib/contact/rate-limit';
import { verifyTurnstile } from '../../lib/contact/turnstile';

/** The only server-rendered route: everything else is static. */
export const prerender = false;

// 5 submissions per IP every 10 minutes (per warm instance; see rate-limit.ts).
/** Resend's test sender: only delivers to the Resend account's own email. */
const DEFAULT_FROM = 'Operación Digital <onboarding@resend.dev>';

const rateLimiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

function turnstileCheck(): ContactDeps['verifyTurnstile'] {
  if (TURNSTILE_SECRET_KEY) {
    const secret = TURNSTILE_SECRET_KEY;
    return (token, ip) => verifyTurnstile(secret, token, ip);
  }
  // Without a key: skip in development, fail closed in production.
  return import.meta.env.DEV ? null : async () => false;
}

function emailSender(): ContactDeps['sendEmail'] {
  if (!RESEND_API_KEY || !CONTACT_TO) return null;
  const resend = new Resend(RESEND_API_KEY);
  const to = CONTACT_TO;
  return async (message) => {
    const { subject, text, replyTo } = buildEmail(message);
    const { error } = await resend.emails.send({
      from: CONTACT_FROM || DEFAULT_FROM,
      to,
      subject,
      text,
      replyTo,
    });
    if (error) throw new Error(error.name);
  };
}

export const ALL: APIRoute = ({ request, clientAddress, site, url }) => {
  const allowedOrigins = [url.origin, site?.origin].filter((o): o is string => Boolean(o));
  let ip: string | undefined;
  try {
    ip = clientAddress;
  } catch {
    ip = undefined;
  }

  return handleContact(request, ip, {
    allowedOrigins,
    now: Date.now,
    rateLimiter,
    verifyTurnstile: turnstileCheck(),
    sendEmail: emailSender(),
    log: (event, reason) => console.info(JSON.stringify({ event, reason })),
  });
};
