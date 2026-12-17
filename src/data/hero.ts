/**
 * Hero stats. Update `casos` when you publish the demos
 * (e.g. { value: 5, label: 'casos y demos' }).
 */
export interface HeroStat {
  value: number;
  suffix?: string;
  label: string;
}

export const HERO_STATS: readonly HeroStat[] = [
  { value: 2, suffix: '+', label: 'años de experiencia' },
  { value: 2, label: 'casos reales' },
  { value: 100, label: 'en Lighthouse' },
];
