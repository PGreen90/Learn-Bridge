// Katalogdelen "Boken" (språkplanen etapp 5): Budsystem-sidans egna texter.
// Själva boken är markdown — docs/budsystem.md (svenska) och docs/budsystem.en.md
// (engelska); sidan väljer bok efter språk. Engelskan följer docs/ordlista-en.md.

export const bookSv = {
  title: 'Budsystem',
  intro:
    'Vårt 2-över-1-system i sin helhet – öppningar, svar, återbud, slam, försvar och markeringar. Klicka på en rubrik för att fälla ut, eller sök.',
  searchLabel: 'Sök i budsystemet',
  searchPlaceholder: 'Sök i systemet, t.ex. Stayman, spärr, 1NT …',
  clearSearch: 'Rensa sökningen',
  noHits: 'Inga träffar – prova ett annat ord.',
  hits: (p: { hits: number; sections: number }) =>
    `${p.hits} träff${p.hits === 1 ? '' : 'ar'} i ${p.sections} sektion${p.sections === 1 ? '' : 'er'}.`,
  collapse: 'Fäll ihop',
  collapseLabel: (p: { label: string }) => `Fäll ihop ${p.label}`,
}

export const bookEn: typeof bookSv = {
  title: 'Bidding System',
  intro:
    'Our 2-over-1 system in full – openings, responses, rebids, slam, competitive bidding and signals. Click a heading to expand it, or search.',
  searchLabel: 'Search the bidding system',
  searchPlaceholder: 'Search the system, e.g. Stayman, preempt, 1NT …',
  clearSearch: 'Clear the search',
  noHits: 'No matches – try another word.',
  hits: (p: { hits: number; sections: number }) =>
    `${p.hits} match${p.hits === 1 ? '' : 'es'} in ${p.sections} section${p.sections === 1 ? '' : 's'}.`,
  collapse: 'Collapse',
  collapseLabel: (p: { label: string }) => `Collapse ${p.label}`,
}
