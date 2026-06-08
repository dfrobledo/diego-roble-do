import { describe, it, expect } from 'vitest'
import { getLocaleForCountry, SPANISH_COUNTRIES } from '../src/i18n/index'

describe('geo-detection', () => {
  it('returns es for CO (Colombia)', () => expect(getLocaleForCountry('CO')).toBe('es'))
  it('returns es for ES (Spain)',    () => expect(getLocaleForCountry('ES')).toBe('es'))
  it('returns es for MX (Mexico)',   () => expect(getLocaleForCountry('MX')).toBe('es'))
  it('returns en for US',            () => expect(getLocaleForCountry('US')).toBe('en'))
  it('returns en for BR (Brazil)',   () => expect(getLocaleForCountry('BR')).toBe('en'))
  it('returns en for unknown code',  () => expect(getLocaleForCountry('XX')).toBe('en'))
  it('covers exactly 21 countries',  () => expect(SPANISH_COUNTRIES).toHaveLength(21))
})
