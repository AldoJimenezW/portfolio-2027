/**
 * JSON-LD builders (schema.org). Built only from our own data files, never from
 * visitor input. Rendered by src/components/JsonLd.astro.
 */
import { GITHUB_URL, LINKEDIN_URL } from '../data/contacto';
import { SERVICIOS } from '../data/servicios';
import { PERSON, SITE } from './site';

type Ld = Record<string, unknown>;

const personId = (site: URL) => new URL('/#persona', site).href;
const serviceId = (site: URL) => new URL('/#operacion-digital', site).href;

export function personLd(site: URL, imageUrl: string): Ld {
  return {
    '@type': 'Person',
    '@id': personId(site),
    name: PERSON.name,
    jobTitle: PERSON.jobTitle,
    alumniOf: { '@type': 'CollegeOrUniversity', name: PERSON.alumniOf },
    image: new URL(imageUrl, site).href,
    url: new URL('/', site).href,
    sameAs: [LINKEDIN_URL, GITHUB_URL],
  };
}

export function professionalServiceLd(site: URL, imageUrl: string): Ld {
  return {
    '@type': 'ProfessionalService',
    '@id': serviceId(site),
    name: SITE.name,
    description: SITE.description,
    url: new URL('/', site).href,
    image: new URL(imageUrl, site).href,
    areaServed: { '@type': 'Country', name: 'Chile' },
    serviceType: 'Desarrollo de aplicaciones web a medida y automatización de procesos',
    founder: { '@id': personId(site) },
    makesOffer: SERVICIOS.map((servicio) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: servicio.name,
        description: servicio.description,
      },
      priceSpecification: {
        '@type': servicio.per ? 'UnitPriceSpecification' : 'PriceSpecification',
        // CLF is the ISO 4217 code for the UF (Unidad de Fomento).
        priceCurrency: 'CLF',
        minPrice: servicio.priceFrom,
        ...(servicio.per && { unitText: 'MONTH' }),
      },
    })),
  };
}

export function homeLd(site: URL, imageUrl: string): Ld {
  return {
    '@context': 'https://schema.org',
    '@graph': [personLd(site, imageUrl), professionalServiceLd(site, imageUrl)],
  };
}

export interface ArticleInput {
  title: string;
  description: string;
  url: string;
  image: string;
  datePublished?: Date | undefined;
  dateModified?: Date | undefined;
}

export function articleLd(site: URL, article: ArticleInput): Ld {
  const day = (date: Date) => date.toISOString().slice(0, 10);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    image: new URL(article.image, site).href,
    url: article.url,
    mainEntityOfPage: article.url,
    inLanguage: 'es-CL',
    author: { '@type': 'Person', name: PERSON.name, url: new URL('/', site).href },
    publisher: { '@type': 'Organization', name: SITE.name, url: new URL('/', site).href },
    // Only when known (set in the case's frontmatter): never guessed.
    ...(article.datePublished && { datePublished: day(article.datePublished) }),
    ...(article.dateModified && { dateModified: day(article.dateModified) }),
  };
}
