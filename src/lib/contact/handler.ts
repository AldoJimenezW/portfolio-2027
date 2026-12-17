/**
 * POST /api/contacto, as a pure function: everything with side effects (email, Turnstile,
 * clock, rate limit, logs) is injected, so the tests run it without network or env vars.
 *
 * Responses are JSON with fixed messages: visitor input is never echoed back.
 * Logs carry an event name and a reason only, never personal data.
 */
import type { RateLimiter } from './rate-limit';
import { HONEYPOT_FIELD, MIN_FILL_MS, STARTED_FIELD, type ContactErrors } from './rules';
import { contactSchema, type ContactMessage } from './schema';
import { TURNSTILE_FIELD } from './turnstile';

/** Bigger bodies are rejected before parsing (the longest valid one is ~3 KB). */
export const MAX_BODY_BYTES = 16 * 1024;

export interface ContactDeps {
  /** Origins allowed to post (the site's canonical origin and the request's own). */
  allowedOrigins: readonly string[];
  now: () => number;
  rateLimiter: RateLimiter;
  /** null only in development without keys; production without a key fails closed. */
  verifyTurnstile: ((token: string, ip: string | undefined) => Promise<boolean>) | null;
  /** null when email isn't configured: the endpoint then fails closed. */
  sendEmail: ((message: ContactMessage) => Promise<void>) | null;
  log: (event: string, reason: string) => void;
}

export const ERROR = {
  method: 'Método no permitido.',
  origin: 'Origen no permitido.',
  type: 'Formato no admitido.',
  size: 'El mensaje es demasiado largo.',
  rate: 'Demasiados intentos. Prueba de nuevo en unos minutos.',
  invalid: 'Revisa los campos marcados.',
  rejected: 'No pude verificar el envío. Recarga la página e inténtalo de nuevo.',
  unavailable: 'El formulario no está disponible ahora. Escríbeme por correo o WhatsApp.',
} as const;

const json = (status: number, body: Record<string, unknown>, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers,
    },
  });

const fail = (status: number, error: string, extra: Record<string, unknown> = {}) =>
  json(status, { ok: false, error, ...extra });

async function readFields(request: Request): Promise<Record<string, unknown> | null> {
  const type = request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase();
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) throw new RangeError('too large');

  if (type === 'application/x-www-form-urlencoded') {
    return Object.fromEntries(new URLSearchParams(raw));
  }
  if (type === 'application/json') {
    try {
      const data: unknown = JSON.parse(raw);
      return typeof data === 'object' && data !== null && !Array.isArray(data)
        ? (data as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
  return null;
}

export async function handleContact(
  request: Request,
  clientIp: string | undefined,
  deps: ContactDeps,
): Promise<Response> {
  if (request.method !== 'POST') {
    return json(405, { ok: false, error: ERROR.method }, { Allow: 'POST' });
  }

  const origin = request.headers.get('origin');
  if (!origin || !deps.allowedOrigins.includes(origin)) {
    deps.log('contact.rejected', 'origin');
    return fail(403, ERROR.origin);
  }

  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (declaredLength > MAX_BODY_BYTES) return fail(413, ERROR.size);

  const now = deps.now();
  if (!deps.rateLimiter.hit(clientIp ?? 'unknown', now)) {
    deps.log('contact.rejected', 'rate-limit');
    return fail(429, ERROR.rate);
  }

  let fields: Record<string, unknown> | null;
  try {
    fields = await readFields(request);
  } catch {
    return fail(413, ERROR.size);
  }
  if (!fields) return fail(415, ERROR.type);

  // Honeypot filled: pretend it worked so the bot learns nothing; send nothing.
  const honeypot = fields[HONEYPOT_FIELD];
  if (typeof honeypot === 'string' && honeypot.trim() !== '') {
    deps.log('contact.spam', 'honeypot');
    return json(200, { ok: true });
  }

  const started = Number(fields[STARTED_FIELD]);
  if (!Number.isFinite(started) || started <= 0 || now - started < MIN_FILL_MS) {
    deps.log('contact.rejected', 'too-fast');
    return fail(400, ERROR.rejected);
  }

  const parsed = contactSchema.safeParse(fields);
  if (!parsed.success) {
    const errors: ContactErrors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if ((field === 'nombre' || field === 'correo' || field === 'proceso') && !errors[field]) {
        errors[field] = issue.message;
      }
    }
    return fail(400, ERROR.invalid, { errors });
  }

  if (deps.verifyTurnstile) {
    const token = typeof fields[TURNSTILE_FIELD] === 'string' ? fields[TURNSTILE_FIELD] : '';
    if (!(await deps.verifyTurnstile(token, clientIp))) {
      deps.log('contact.rejected', 'turnstile');
      return fail(400, ERROR.rejected);
    }
  }

  if (!deps.sendEmail) {
    deps.log('contact.error', 'email-not-configured');
    return fail(503, ERROR.unavailable);
  }

  try {
    await deps.sendEmail(parsed.data);
  } catch {
    deps.log('contact.error', 'email-failed');
    return fail(502, ERROR.unavailable);
  }

  deps.log('contact.sent', 'ok');
  return json(200, { ok: true });
}
