// FACIT — X av motståndarnas konstgjorda svar på sang (ägaren 2026-12-08: "Laga
// förklaringen av dubblingen efter 1NT också"). Förr "upplysningsdubbling, kort i
// hjärter" — tvärtom mot vad dubblingen visar. Systembok §7.6.
import { describe, expect, it } from 'vitest'
import type { Seat } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { meaningOf } from './auction-meaning'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const x = (a: string) => {
  const h = `${a} X`.split(' ').map((bid, i) => ({ seat: ORDER[i % 4], bid }) as ResolvedCall)
  return meaningOf(h, h.length - 1)
}

describe('X av ett konstgjort sangsvar visar färgen', () => {
  it.each([
    ['1NT P 2C', 'klöver'], ['1NT P 2D', 'ruter'], ['1NT P 2H', 'hjärter'], ['1NT P 2S', 'spader'], ['P 1NT P 2H', 'hjärter'],
    ['1NT P 4H', 'hjärter'], ['2NT P 3C', 'klöver'], ['2NT P 3H', 'hjärter'], ['1NT P 2C P 2D', 'ruter'],
    ['1D 1NT P 2H', 'hjärter'], ['1D P P 1NT P 2H', 'hjärter'], ['2H 2NT P 3D', 'ruter'],
  ])('%s–X', (a, färg) => {
    const m = x(a)
    expect(m.text).toContain(`längd och honnörer i ${färg}`)
    expect(m.forcing).toBe('ej-krav')
  })
  it('den fullföljda överföringen är äkta: upplysning, kort i spader — inte i hjärter', () => {
    expect(x('1NT P 2H P 2S').text).toMatch(/^Upplysningsdubbling.*kort i spader/)
    expect(x('1NT P 2H P 2S').text).not.toContain('hjärter')
  })
  it('äkta färger är orörda', () => {
    for (const a of ['1NT P 3H', '1H', '1H P 2D', '1NT 2H', '1NT P P 2C', '1H 2NT P 3C']) expect(x(a).text).not.toContain('konstgjorda')
  })
})
