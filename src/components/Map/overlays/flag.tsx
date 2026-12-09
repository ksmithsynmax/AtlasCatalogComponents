import 'flag-icons/css/flag-icons.min.css';
import classes from './flag.module.css';
import type { MapFeature } from '../types';

/** Country name to ISO 3166-1 alpha-2 for the flag-icons set. Flags of convenience, so recognizability only. */
const FLAG_CODE: Record<string, string> = {
  Cameroon: 'cm',
  'Cook Islands': 'ck',
  Comoros: 'km',
  Gabon: 'ga',
  India: 'in',
  Iran: 'ir',
  Liberia: 'lr',
  Malta: 'mt',
  'Marshall Islands': 'mh',
  Palau: 'pw',
  Panama: 'pa',
  'Sierra Leone': 'sl',
  Singapore: 'sg',
  Tanzania: 'tz',
  Togo: 'tg',
  UAE: 'ae',
};

export function flagsOf(feature: MapFeature): string[] {
  const raw = feature.properties.Flags ?? feature.properties.Flag ?? feature.properties.Country;
  if (raw == null) return [];
  return String(raw)
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part && part !== 'Unknown');
}

export function Flag({ flag }: { flag: string }) {
  const code = FLAG_CODE[flag];
  if (!code) return <span className={classes.unknown} aria-hidden />;
  return <span className={`fi fi-${code} ${classes.flag}`} role="img" aria-label={flag} />;
}
