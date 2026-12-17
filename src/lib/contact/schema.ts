import { z } from 'astro/zod';
import { clean, EMAIL_PATTERN, LIMITS, MESSAGES } from './rules';

/** Single-line fields: also collapse line breaks and runs of spaces. */
const singleLine = (value: unknown) =>
  typeof value === 'string' ? clean(value).replace(/\s+/g, ' ') : '';
const multiLine = (value: unknown) => (typeof value === 'string' ? clean(value) : '');

/** Server-side validation of the contact form. Same rules and messages as the browser. */
export const contactSchema = z.object({
  nombre: z.preprocess(
    singleLine,
    z.string().min(1, MESSAGES.nombre.required).max(LIMITS.nombre.max, MESSAGES.nombre.tooLong),
  ),
  correo: z.preprocess(
    singleLine,
    z
      .string()
      .max(LIMITS.correo.max, MESSAGES.correo.tooLong)
      .regex(EMAIL_PATTERN, MESSAGES.correo.invalid),
  ),
  proceso: z.preprocess(
    multiLine,
    z
      .string()
      .min(1, MESSAGES.proceso.required)
      .min(LIMITS.proceso.min, MESSAGES.proceso.tooShort)
      .max(LIMITS.proceso.max, MESSAGES.proceso.tooLong),
  ),
});

export type ContactMessage = z.infer<typeof contactSchema>;
