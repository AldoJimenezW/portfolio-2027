/**
 * Stats shown in "Sobre mí" (the file keeps its old name). Update `casos` when you publish
 * the demos (e.g. { value: 5, label: 'casos y demos' }).
 */
export interface HeroStat {
  value: number;
  suffix?: string;
  label: string;
}

export const HERO_STATS: readonly HeroStat[] = [
  { value: 2, label: 'años de experiencia' },
  { value: 2, label: 'proyectos reales' },
  { value: 100, label: 'de 100 en velocidad (Google Lighthouse)' },
];
