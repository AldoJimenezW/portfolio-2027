import type { ContactMessage } from './schema';

/** The notification email: plain text only, never HTML built from visitor input. */
export function buildEmail(message: ContactMessage) {
  return {
    subject: `Nuevo contacto desde el sitio: ${message.nombre}`,
    text: [
      'Nuevo mensaje desde el formulario de contacto.',
      '',
      `Nombre: ${message.nombre}`,
      `Correo: ${message.correo}`,
      '',
      'Proceso:',
      message.proceso,
      '',
      '—',
      'Responde a este correo para contestarle directamente.',
    ].join('\n'),
    replyTo: message.correo,
  };
}
