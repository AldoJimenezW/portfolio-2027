import { describe, expect, it } from 'vitest';
import { clean, LIMITS, MESSAGES, validateContact } from './rules';

const valid = {
  nombre: 'Carolina Muñoz',
  correo: 'carolina@empresa.cl',
  proceso: 'Juntamos los pedidos de WhatsApp en un Excel todos los días.',
};

describe('validateContact', () => {
  it('accepts a valid message', () => {
    expect(validateContact(valid)).toEqual({});
  });

  it('requires a name of at most 80 characters', () => {
    expect(validateContact({ ...valid, nombre: '' }).nombre).toBe(MESSAGES.nombre.required);
    expect(validateContact({ ...valid, nombre: 'a'.repeat(LIMITS.nombre.max + 1) }).nombre).toBe(
      MESSAGES.nombre.tooLong,
    );
  });

  it('requires a valid email of at most 120 characters', () => {
    for (const correo of ['', 'carolina', 'carolina@', 'carolina@empresa', 'a b@empresa.cl']) {
      expect(validateContact({ ...valid, correo }).correo).toBe(MESSAGES.correo.invalid);
    }
    const long = `${'a'.repeat(LIMITS.correo.max)}@empresa.cl`;
    expect(validateContact({ ...valid, correo: long }).correo).toBe(MESSAGES.correo.tooLong);
  });

  it('requires a process description between 10 and 2000 characters', () => {
    expect(validateContact({ ...valid, proceso: '' }).proceso).toBe(MESSAGES.proceso.required);
    expect(validateContact({ ...valid, proceso: 'Excel' }).proceso).toBe(MESSAGES.proceso.tooShort);
    expect(validateContact({ ...valid, proceso: 'a'.repeat(2001) }).proceso).toBe(
      MESSAGES.proceso.tooLong,
    );
    expect(validateContact({ ...valid, proceso: 'a'.repeat(2000) })).toEqual({});
  });
});

describe('clean', () => {
  it('trims and strips control characters but keeps line breaks', () => {
    expect(clean('  Hola\u0000 mundo\u0007  ')).toBe('Hola mundo');
    expect(clean('línea 1\nlínea 2')).toBe('línea 1\nlínea 2');
  });
});
