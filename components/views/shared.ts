import type { Lang } from '@/lib/config';
import { countryName, getMessages } from '@/lib/i18n';
import { TARGET_COUNTRIES } from '@/data/countries';

export function formLabels(lang: Lang): Record<string, string> {
  return { ...getMessages(lang).form };
}
export function formCountries(lang: Lang) {
  return TARGET_COUNTRIES.map((c) => ({ slug: c.slug, name: countryName(lang, c.iso), ports: c.ports }))
    .sort((a, b) => a.name.localeCompare(b.name, lang));
}
