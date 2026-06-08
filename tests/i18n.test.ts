import { describe, it, expect } from 'vitest'
import { useTranslations, getLocaleForCountry, SPANISH_COUNTRIES } from '../src/i18n/index'

describe('useTranslations', () => {
  it('returns Spanish text for es locale', () => {
    const t = useTranslations('es')
    expect(t('nav.back')).toBe('◀ Sistema Robledo')
  })
  it('returns English text for en locale', () => {
    const t = useTranslations('en')
    expect(t('nav.back')).toBe('◀ Back to System')
  })
  it('falls back to es for unknown locale', () => {
    const t = useTranslations('fr' as 'es' | 'en')
    expect(t('nav.back')).toBe('◀ Sistema Robledo')
  })
  it('all es keys exist in en', () => {
    const es = useTranslations('es')
    const en = useTranslations('en')
    const keys: string[] = ['nav.back','nav.lang','pro.title','pro.tagline',
      'edu.title','edu.tagline','astro.title','astro.tagline','avi.title','avi.tagline']
    keys.forEach(k => {
      expect(es(k), `es missing key ${k}`).toBeTruthy()
      expect(en(k), `en missing key ${k}`).toBeTruthy()
    })
  })
})

describe('getLocaleForCountry', () => {
  it('returns es for CO', () => expect(getLocaleForCountry('CO')).toBe('es'))
  it('returns es for ES', () => expect(getLocaleForCountry('ES')).toBe('es'))
  it('returns en for US', () => expect(getLocaleForCountry('US')).toBe('en'))
  it('returns en for unknown', () => expect(getLocaleForCountry('XX')).toBe('en'))
  it('covers all 21 Spanish-speaking countries', () => expect(SPANISH_COUNTRIES).toHaveLength(21))
})
