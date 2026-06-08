import { describe, it, expect } from 'vitest'
import { PLANETS, planetPosition, keplerPeriod } from '../src/components/StarMap'

describe('planetary orbital math', () => {
  it('places each planet on its ellipse at angle0', () => {
    PLANETS.forEach(p => {
      const { x, y } = planetPosition(p, p.angle0, 400, 200)
      const onEllipse =
        Math.pow((x - 400) / p.orbitRx, 2) +
        Math.pow((y - 200) / p.orbitRy, 2)
      expect(onEllipse).toBeCloseTo(1, 1)
    })
  })

  it('inner planets orbit faster (shorter period)', () => {
    const sorted = [...PLANETS].sort((a, b) => a.orbitRx - b.orbitRx)
    for (let i = 0; i < sorted.length - 1; i++) {
      expect(sorted[i].period).toBeLessThan(sorted[i + 1].period)
    }
  })

  it('BASE_PERIOD planet (academia, rx=75) has period ~28s', () => {
    const academia = PLANETS.find(p => p.id === 'academia')!
    expect(academia.period).toBeCloseTo(28, 0)
  })

  it('keplerPeriod scales correctly', () => {
    expect(keplerPeriod(75)).toBeCloseTo(28, 0)
    expect(keplerPeriod(130)).toBeGreaterThan(keplerPeriod(75))
  })
})
