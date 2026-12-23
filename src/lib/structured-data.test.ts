import { describe, expect, it } from 'vitest';
import { SERVICIOS } from '../data/servicios';
import { articleLd, homeLd, professionalServiceLd } from './structured-data';

const site = new URL('https://example.com');

describe('structured data', () => {
  it('offers every service by name, without publishing a price', () => {
    const ld = professionalServiceLd(site, '/img.jpg');
    const offers = ld.makesOffer as Record<string, unknown>[];
    expect(offers.map((o) => o['@type'])).toEqual(SERVICIOS.map(() => 'Offer'));
    expect(offers.map((o) => o.itemOffered)).toEqual(
      SERVICIOS.map((s) => ({ '@type': 'Service', name: s.name, description: s.description })),
    );
    expect(JSON.stringify(ld)).not.toMatch(/price|CLF|\bUF\b/i);
    expect(ld).not.toHaveProperty('priceRange');
    expect(ld.areaServed).toEqual({ '@type': 'Country', name: 'Chile' });
  });

  it('describes the person with absolute URLs', () => {
    const graph = homeLd(site, '/_astro/aldo.jpg')['@graph'] as Record<string, unknown>[];
    const person = graph.find((node) => node['@type'] === 'Person');
    expect(person).toMatchObject({
      name: 'Aldo Jiménez Wiehoff',
      image: 'https://example.com/_astro/aldo.jpg',
      alumniOf: { name: 'Universidad Adolfo Ibáñez' },
    });
  });

  it('omits article dates unless they are known', () => {
    const base = {
      title: 'Caso',
      description: 'Resumen',
      url: 'https://example.com/casos/x/',
      image: '/og/casos/x.png',
    };
    expect(articleLd(site, base)).not.toHaveProperty('datePublished');
    expect(
      articleLd(site, { ...base, datePublished: new Date('2025-03-01T00:00:00Z') }),
    ).toMatchObject({ datePublished: '2025-03-01' });
  });
});
