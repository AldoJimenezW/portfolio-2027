import { describe, expect, it, vi } from 'vitest';
import { buildEmail } from './email';
import { ERROR, handleContact, MAX_BODY_BYTES, type ContactDeps } from './handler';
import { createRateLimiter } from './rate-limit';
import { HONEYPOT_FIELD, MESSAGES, STARTED_FIELD } from './rules';
import { TURNSTILE_FIELD, verifyTurnstile } from './turnstile';

const ORIGIN = 'https://example.com';
const NOW = 1_000_000;

const validFields = {
  nombre: 'Carolina Muñoz',
  correo: 'carolina@empresa.cl',
  proceso: 'Juntamos los pedidos de WhatsApp en un Excel todos los días.',
  [STARTED_FIELD]: String(NOW - 10_000),
  [TURNSTILE_FIELD]: 'token-ok',
};

function makeDeps(overrides: Partial<ContactDeps> = {}) {
  const sendEmail = vi.fn(async () => {});
  const verifyTurnstile = vi.fn(async (token: string) => token === 'token-ok');
  const log = vi.fn();
  const deps: ContactDeps = {
    allowedOrigins: [ORIGIN],
    now: () => NOW,
    rateLimiter: createRateLimiter({ limit: 5, windowMs: 60_000 }),
    verifyTurnstile,
    sendEmail,
    log,
    ...overrides,
  };
  return { deps, sendEmail, verifyTurnstile, log };
}

function post(
  fields: Record<string, string>,
  { origin = ORIGIN, json = false }: { origin?: string | null; json?: boolean } = {},
) {
  const headers = new Headers({
    'Content-Type': json ? 'application/json' : 'application/x-www-form-urlencoded',
  });
  if (origin) headers.set('Origin', origin);
  return new Request(`${ORIGIN}/api/contacto`, {
    method: 'POST',
    headers,
    body: json ? JSON.stringify(fields) : new URLSearchParams(fields).toString(),
  });
}

async function body(response: Response) {
  return (await response.json()) as {
    ok: boolean;
    error?: string;
    errors?: Record<string, string>;
  };
}

describe('handleContact', () => {
  it('sends a valid form-encoded submission', async () => {
    const { deps, sendEmail } = makeDeps();
    const response = await handleContact(post(validFields), '1.2.3.4', deps);
    expect(response.status).toBe(200);
    expect(await body(response)).toEqual({ ok: true });
    expect(sendEmail).toHaveBeenCalledWith({
      nombre: 'Carolina Muñoz',
      correo: 'carolina@empresa.cl',
      proceso: validFields.proceso,
    });
  });

  it('accepts JSON too', async () => {
    const { deps, sendEmail } = makeDeps();
    const response = await handleContact(post(validFields, { json: true }), '1.2.3.4', deps);
    expect(response.status).toBe(200);
    expect(sendEmail).toHaveBeenCalledOnce();
  });

  it('trims and strips control characters before sending', async () => {
    const { deps, sendEmail } = makeDeps();
    await handleContact(
      post({ ...validFields, nombre: '  Carolina\u0000\nMuñoz ', correo: ' carolina@empresa.cl ' }),
      '1.2.3.4',
      deps,
    );
    expect(sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({ nombre: 'Carolina Muñoz', correo: 'carolina@empresa.cl' }),
    );
  });

  it.each([
    ['nombre', '', MESSAGES.nombre.required],
    ['nombre', 'a'.repeat(81), MESSAGES.nombre.tooLong],
    ['correo', 'no-es-correo', MESSAGES.correo.invalid],
    ['correo', `${'a'.repeat(120)}@empresa.cl`, MESSAGES.correo.tooLong],
    ['proceso', '', MESSAGES.proceso.required],
    ['proceso', 'corto', MESSAGES.proceso.tooShort],
    ['proceso', 'a'.repeat(2001), MESSAGES.proceso.tooLong],
  ])('rejects an invalid %s (%j)', async (field, value, message) => {
    const { deps, sendEmail } = makeDeps();
    const response = await handleContact(post({ ...validFields, [field]: value }), '1.2.3.4', deps);
    expect(response.status).toBe(400);
    const data = await body(response);
    expect(data.ok).toBe(false);
    expect(data.errors).toEqual({ [field]: message });
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('never echoes the input back', async () => {
    const { deps } = makeDeps();
    const evil = '<script>alert(1)</script>';
    const response = await handleContact(
      post({ ...validFields, correo: evil, nombre: evil.repeat(10) }),
      '1.2.3.4',
      deps,
    );
    expect(await response.text()).not.toContain('<script>');
  });

  it('silently drops a filled honeypot', async () => {
    const { deps, sendEmail, log } = makeDeps();
    const response = await handleContact(
      post({ ...validFields, [HONEYPOT_FIELD]: 'https://spam.example' }),
      '1.2.3.4',
      deps,
    );
    expect(response.status).toBe(200);
    expect(sendEmail).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalledWith('contact.spam', 'honeypot');
  });

  it('rejects submissions faster than 3 seconds or without a start time', async () => {
    const { deps, sendEmail } = makeDeps();
    for (const started of [String(NOW - 1_000), '', 'abc']) {
      const response = await handleContact(
        post({ ...validFields, [STARTED_FIELD]: started }),
        '1.2.3.4',
        deps,
      );
      expect(response.status).toBe(400);
      expect((await body(response)).error).toBe(ERROR.rejected);
    }
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('rejects methods other than POST with 405', async () => {
    const { deps } = makeDeps();
    for (const method of ['GET', 'PUT', 'DELETE']) {
      const response = await handleContact(
        new Request(`${ORIGIN}/api/contacto`, { method }),
        '1.2.3.4',
        deps,
      );
      expect(response.status).toBe(405);
      expect(response.headers.get('Allow')).toBe('POST');
    }
  });

  it('rejects a wrong or missing Origin', async () => {
    const { deps, sendEmail } = makeDeps();
    for (const origin of ['https://evil.example', null]) {
      const response = await handleContact(post(validFields, { origin }), '1.2.3.4', deps);
      expect(response.status).toBe(403);
    }
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('rejects unsupported content types and oversized bodies', async () => {
    const { deps } = makeDeps();
    const text = new Request(`${ORIGIN}/api/contacto`, {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'text/plain' },
      body: 'hola',
    });
    expect((await handleContact(text, '1.2.3.4', deps)).status).toBe(415);

    const big = post({ ...validFields, proceso: 'a'.repeat(MAX_BODY_BYTES) });
    expect((await handleContact(big, '1.2.3.5', deps)).status).toBe(413);
  });

  it('rejects a failed Turnstile check', async () => {
    const { deps, sendEmail } = makeDeps();
    const response = await handleContact(
      post({ ...validFields, [TURNSTILE_FIELD]: 'token-bad' }),
      '1.2.3.4',
      deps,
    );
    expect(response.status).toBe(400);
    expect((await body(response)).error).toBe(ERROR.rejected);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('rate-limits by IP', async () => {
    const { deps } = makeDeps({ rateLimiter: createRateLimiter({ limit: 2, windowMs: 60_000 }) });
    const statuses = [];
    for (let i = 0; i < 3; i += 1) {
      statuses.push((await handleContact(post(validFields), '9.9.9.9', deps)).status);
    }
    expect(statuses).toEqual([200, 200, 429]);
    expect((await handleContact(post(validFields), '8.8.8.8', deps)).status).toBe(200);
  });

  it('fails closed when email is not configured or sending fails', async () => {
    const notConfigured = makeDeps({ sendEmail: null });
    expect((await handleContact(post(validFields), '1.2.3.4', notConfigured.deps)).status).toBe(
      503,
    );

    const failing = makeDeps({
      sendEmail: async () => {
        throw new Error('down');
      },
    });
    const response = await handleContact(post(validFields), '1.2.3.4', failing.deps);
    expect(response.status).toBe(502);
    expect((await body(response)).error).toBe(ERROR.unavailable);
  });

  it('logs no personal data', async () => {
    const { deps, log } = makeDeps();
    await handleContact(post(validFields), '1.2.3.4', deps);
    await handleContact(post({ ...validFields, correo: 'x' }), '1.2.3.4', deps);
    const logged = JSON.stringify(log.mock.calls);
    expect(logged).not.toContain('Carolina');
    expect(logged).not.toContain('empresa.cl');
    expect(logged).not.toContain('1.2.3.4');
  });
});

describe('buildEmail', () => {
  it('is plain text with reply-to set to the sender', () => {
    const email = buildEmail({
      nombre: 'Carolina',
      correo: 'carolina@empresa.cl',
      proceso: 'Pedidos por WhatsApp',
    });
    expect(email.replyTo).toBe('carolina@empresa.cl');
    expect(email.text).toContain('Pedidos por WhatsApp');
    expect(email).not.toHaveProperty('html');
  });
});

describe('verifyTurnstile', () => {
  const reply = (data: unknown, ok = true) =>
    vi.fn(async () => new Response(JSON.stringify(data), { status: ok ? 200 : 500 }));

  it('passes only when Cloudflare says success', async () => {
    expect(await verifyTurnstile('s', 'tok', '1.2.3.4', reply({ success: true }))).toBe(true);
    expect(await verifyTurnstile('s', 'tok', undefined, reply({ success: false }))).toBe(false);
    expect(await verifyTurnstile('s', 'tok', undefined, reply({}, false))).toBe(false);
  });

  it('fails without a token or when the request errors', async () => {
    const fetchImpl = reply({ success: true });
    expect(await verifyTurnstile('s', '', undefined, fetchImpl)).toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
    const broken = vi.fn(async () => {
      throw new Error('network');
    });
    expect(await verifyTurnstile('s', 'tok', undefined, broken)).toBe(false);
  });
});
