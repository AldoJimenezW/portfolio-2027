import { describe, expect, it } from 'vitest';
import { isExternal, linkRel } from './links';

describe('linkRel', () => {
  it('adds noopener noreferrer to external links', () => {
    expect(linkRel('https://github.com/AldoJimenezW')).toBe('noopener noreferrer');
    expect(linkRel('HTTP://example.com')).toBe('noopener noreferrer');
  });

  it('leaves internal, mailto and anchor links alone', () => {
    for (const href of ['/', '/#contacto', '#contenido', 'mailto:a@b.cl', 'casos/x']) {
      expect(isExternal(href)).toBe(false);
      expect(linkRel(href)).toBeUndefined();
    }
  });
});
