/**
 * Contact form: instant validation in the browser (same rules as the server) and
 * submission to /api/contacto with fetch. Errors are shown inline, linked to each
 * field with aria-describedby; general messages go to the aria-live status area.
 */
import {
  clean,
  STARTED_FIELD,
  validateContact,
  type ContactErrors,
  type ContactField,
} from '../lib/contact/rules';

const FIELDS: readonly ContactField[] = ['nombre', 'correo', 'proceso'];

export const STATUS = {
  fixErrors: 'Revisa los campos marcados.',
  sending: 'Enviando…',
  failed:
    'No pude enviar el mensaje. Inténtalo de nuevo en unos minutos o escríbeme directo por correo o WhatsApp.',
} as const;

interface ApiResponse {
  ok: boolean;
  errors?: ContactErrors;
}

function isApiResponse(value: unknown): value is ApiResponse {
  return typeof value === 'object' && value !== null && 'ok' in value;
}

export function initContactForm(root: HTMLElement): void {
  const form = root.querySelector('form');
  const status = root.querySelector<HTMLElement>('[data-status]');
  const sent = root.querySelector<HTMLElement>('[data-sent]');
  const started = root.querySelector<HTMLInputElement>('[data-started]');
  if (!form || !status || !sent) return;

  if (started) started.value = String(Date.now());

  const control = (name: ContactField) =>
    form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;

  const showErrors = (errors: ContactErrors) => {
    for (const name of FIELDS) {
      const input = control(name);
      const slot = form.querySelector<HTMLElement>(`[data-error-for="${name}"]`);
      const message = errors[name] ?? '';
      if (slot) slot.textContent = message;
      if (input) {
        if (message) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
      }
    }
  };

  const values = () =>
    Object.fromEntries(FIELDS.map((name) => [name, clean(control(name)?.value ?? '')])) as Record<
      ContactField,
      string
    >;

  const currentErrors = (): ContactErrors =>
    Object.fromEntries(
      FIELDS.map((name) => [
        name,
        form.querySelector(`[data-error-for="${name}"]`)?.textContent || undefined,
      ]),
    );

  // Once a field has an error, re-check it as the visitor types.
  for (const name of FIELDS) {
    control(name)?.addEventListener('input', (event) => {
      const input = event.currentTarget as HTMLInputElement;
      if (input.getAttribute('aria-invalid') !== 'true') return;
      const errors = validateContact(values());
      showErrors({ ...currentErrors(), [name]: errors[name] });
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const errors = validateContact(values());
    showErrors(errors);

    const firstInvalid = FIELDS.find((name) => errors[name]);
    if (firstInvalid) {
      status.textContent = STATUS.fixErrors;
      control(firstInvalid)?.focus();
      return;
    }

    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (button) button.disabled = true;
    status.textContent = STATUS.sending;

    try {
      const body = new URLSearchParams();
      for (const [key, value] of new FormData(form)) {
        if (typeof value === 'string') body.append(key, value);
      }
      if (!body.get(STARTED_FIELD) && started) body.set(STARTED_FIELD, started.value);

      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body,
      });
      const data: unknown = await response.json().catch(() => null);

      if (response.ok && isApiResponse(data) && data.ok) {
        form.hidden = true;
        sent.hidden = false;
        sent.focus();
        return;
      }
      if (isApiResponse(data) && data.errors && Object.keys(data.errors).length > 0) {
        showErrors(data.errors);
        status.textContent = STATUS.fixErrors;
        return;
      }
      status.textContent = STATUS.failed;
    } catch {
      status.textContent = STATUS.failed;
    } finally {
      if (button) button.disabled = false;
    }
  });
}
