import es from './es.json'
import en from './en.json'

export const SPANISH_COUNTRIES = [
  'AR','BO','CL','CO','CR','CU','DO','EC','SV','GQ',
  'GT','HN','MX','NI','PA','PY','PE','PR','ES','UY','VE'
] as const

export type Lang = 'es' | 'en'
const translations = { es, en } as const

export function useTranslations(lang: Lang) {
  return function t(key: string): string {
    const dict = translations[lang] ?? translations['es']
    return (dict as Record<string, string>)[key] ?? key
  }
}

export function getLocaleForCountry(countryCode: string): Lang {
  return (SPANISH_COUNTRIES as readonly string[]).includes(countryCode) ? 'es' : 'en'
}
