/**
 * Contact form rules, shared by the browser (instant feedback) and the server
 * (src/lib/contact/schema.ts, the real check). Messages are shown to visitors.
 */

/** Anti-spam fields: a honeypot humans never fill, and when the form was opened (ms). */
export const HONEYPOT_FIELD = 'sitio_web';
export const STARTED_FIELD = 'iniciado';
/** Submissions faster than this are treated as bots. */
export const MIN_FILL_MS = 3000;

export type ContactField = 'nombre' | 'correo' | 'proceso';

export const LIMITS = {
  nombre: { max: 80 },
  correo: { max: 120 },
  proceso: { min: 10, max: 2000 },
} as const;

export const MESSAGES = {
  nombre: {
    required: 'Escribe tu nombre.',
    tooLong: `El nombre puede tener hasta ${LIMITS.nombre.max} caracteres.`,
  },
  correo: {
    invalid: 'Escribe un correo válido, por ejemplo nombre@empresa.cl.',
    tooLong: `El correo puede tener hasta ${LIMITS.correo.max} caracteres.`,
  },
  proceso: {
    required: 'Cuéntame brevemente el proceso.',
    tooShort: `Cuéntame un poco más (al menos ${LIMITS.proceso.min} caracteres).`,
    tooLong: `El mensaje puede tener hasta ${LIMITS.proceso.max} caracteres.`,
  },
} as const;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

/** Removes control characters (keeps tab and line breaks) and trims. */
export function clean(value: string): string {
  // eslint-disable-next-line no-control-regex -- matching control characters is the point
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

export type ContactInput = Record<ContactField, string>;
export type ContactErrors = Partial<Record<ContactField, string>>;

/** Validates already-cleaned values. Returns one message per invalid field. */
export function validateContact({ nombre, correo, proceso }: ContactInput): ContactErrors {
  const errors: ContactErrors = {};

  if (!nombre) errors.nombre = MESSAGES.nombre.required;
  else if (nombre.length > LIMITS.nombre.max) errors.nombre = MESSAGES.nombre.tooLong;

  if (correo.length > LIMITS.correo.max) errors.correo = MESSAGES.correo.tooLong;
  else if (!EMAIL_PATTERN.test(correo)) errors.correo = MESSAGES.correo.invalid;

  if (!proceso) errors.proceso = MESSAGES.proceso.required;
  else if (proceso.length < LIMITS.proceso.min) errors.proceso = MESSAGES.proceso.tooShort;
  else if (proceso.length > LIMITS.proceso.max) errors.proceso = MESSAGES.proceso.tooLong;

  return errors;
}
