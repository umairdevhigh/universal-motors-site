import type { Lang } from './config';
import { extraEn, type Extra } from '@/messages/extra';
import { extraOverrides } from '@/messages/extra-i18n';

function merge<T>(base: T, over: unknown): T {
  if (Array.isArray(base)) return (Array.isArray(over) && over.length === base.length ? over : base) as T;
  if (base && typeof base === 'object') {
    const o = (over && typeof over === 'object' ? over : {}) as Record<string, unknown>;
    return Object.fromEntries(Object.entries(base as object).map(([k, v]) => [k, merge(v, o[k])])) as T;
  }
  return (typeof over === typeof base && over !== '' ? over : base) as T;
}
const cache = new Map<Lang, Extra>();
export function getExtra(lang: Lang): Extra {
  if (lang === 'en') return extraEn;
  if (!cache.has(lang)) cache.set(lang, merge(extraEn, extraOverrides[lang]));
  return cache.get(lang)!;
}
