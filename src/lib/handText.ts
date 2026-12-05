import type { Hand, Suit } from '../types/bridge'

const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs']
const SYMBOL: Record<Suit, string> = { spades: '♠', hearts: '♥', diamonds: '♦', clubs: '♣' }
const VALORER = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2']

/** En hand som en textrad: "♠AK4 ♥Q1032 ♦— ♣J9" (träningssidornas "Visa hela given"). */
export function handText(hand: Hand): string {
  return SUITS.map((s) => {
    const kort = VALORER.filter((v) => hand.some((c) => c.suit === s && c.rank === v))
    return `${SYMBOL[s]}${kort.join('') || '—'}`
  }).join(' ')
}
