import { derived, writable } from 'svelte/store';
import { en } from './locales/en';
import { pt } from './locales/pt';
import { zhTW } from './locales/zh-TW';

export type Locale = 'en' | 'pt' | 'zh-TW';
export type TranslationKey = keyof typeof en;
const dictionaries: Record<Locale, Record<TranslationKey, string>> = { en, pt, 'zh-TW': zhTW };
const preference = writable<Locale>('zh-TW');
const isLocale = (value: unknown): value is Locale => value === 'en' || value === 'pt' || value === 'zh-TW';

export function translate(language: Locale, key: TranslationKey, variables: Record<string, string | number> = {}): string {
  // Single-pass substitution preserves literal braces in user-provided values.
  return dictionaries[language][key].replace(/\{(\w+)\}/g, (token, name) =>
    Object.hasOwn(variables, name) ? String(variables[name]) : token);
}

export const locale = {
  subscribe: preference.subscribe,
  set(value: Locale) {
    if (!isLocale(value)) return;
    preference.set(value);
    if (typeof document !== 'undefined') document.documentElement.lang = value;
    try { localStorage.setItem('o3d_locale', value); } catch { /* In-memory choice still works. */ }
  },
};

/** Run after hydration; restore the saved language with Taiwan Chinese as the default. */
export function initializeLocale() {
  let saved: unknown;
  try { saved = localStorage.getItem('o3d_locale'); } catch { /* Storage can be disabled. */ }
  // Untranslated advanced labels use the English dictionary fallback.
  locale.set(isLocale(saved) ? saved : 'zh-TW');
}

/** Svelte's $t subscription updates labels without remounting dialogs or inputs. */
export const t = derived(preference, (language) =>
  (key: TranslationKey, variables?: Record<string, string | number>) => translate(language, key, variables));
