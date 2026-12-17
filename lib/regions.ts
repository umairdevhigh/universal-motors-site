import type { Region } from '@/data/countries';
import type { Lang } from '@/lib/config';

export const REGION_LABEL: Record<Region, Record<Lang, string>> = {
  'east-africa': { en: 'East Africa', fr: 'Afrique de l’Est', es: 'África Oriental', pt: 'África Oriental', sw: 'Afrika Mashariki', de: 'Ostafrika', nl: 'Oost-Afrika', pl: 'Afryka Wschodnia' },
  'southern-africa': { en: 'Southern Africa', fr: 'Afrique australe', es: 'África austral', pt: 'África Austral', sw: 'Kusini mwa Afrika', de: 'Südliches Afrika', nl: 'Zuidelijk Afrika', pl: 'Afryka Południowa' },
  'west-africa': { en: 'West Africa', fr: 'Afrique de l’Ouest', es: 'África Occidental', pt: 'África Ocidental', sw: 'Afrika Magharibi', de: 'Westafrika', nl: 'West-Afrika', pl: 'Afryka Zachodnia' },
  'central-africa': { en: 'Central Africa', fr: 'Afrique centrale', es: 'África Central', pt: 'África Central', sw: 'Afrika ya Kati', de: 'Zentralafrika', nl: 'Centraal-Afrika', pl: 'Afryka Środkowa' },
  'north-africa': { en: 'North Africa', fr: 'Afrique du Nord', es: 'África del Norte', pt: 'Norte de África', sw: 'Afrika Kaskazini', de: 'Nordafrika', nl: 'Noord-Afrika', pl: 'Afryka Północna' },
  caribbean: { en: 'Caribbean', fr: 'Caraïbes', es: 'Caribe', pt: 'Caraíbas', sw: 'Karibiani', de: 'Karibik', nl: 'Caribisch gebied', pl: 'Karaiby' },
  'central-america': { en: 'Central America', fr: 'Amérique centrale', es: 'Centroamérica', pt: 'América Central', sw: 'Amerika ya Kati', de: 'Mittelamerika', nl: 'Midden-Amerika', pl: 'Ameryka Środkowa' },
  'south-america': { en: 'South America', fr: 'Amérique du Sud', es: 'Sudamérica', pt: 'América do Sul', sw: 'Amerika Kusini', de: 'Südamerika', nl: 'Zuid-Amerika', pl: 'Ameryka Południowa' },
  'north-america': { en: 'North America', fr: 'Amérique du Nord', es: 'Norteamérica', pt: 'América do Norte', sw: 'Amerika Kaskazini', de: 'Nordamerika', nl: 'Noord-Amerika', pl: 'Ameryka Północna' },
  europe: { en: 'Europe', fr: 'Europe', es: 'Europa', pt: 'Europa', sw: 'Ulaya', de: 'Europa', nl: 'Europa', pl: 'Europa' }
};
