export type DeskQuote = readonly [string, string]

const QUOTES: readonly DeskQuote[] = [
  ['The tests passed.', 'That’s a separate issue.'],
  ['Temporary fix.', 'Permanent documentation.'],
  ['The cache is invalid.', 'At least it’s honest.'],
  ['It worked locally.', 'A beautiful place, apparently.'],
  ['The build is green.', 'Nobody move.'],
  ['The bug was intermittent.', 'So was my confidence.'],
]

function selectQuote() {
  const key = 'setup:desk-quote'
  let index = Math.floor(Math.random() * QUOTES.length)
  try {
    const saved = sessionStorage.getItem(key)
    const previous = saved === null ? -1 : Number(saved)
    if (Number.isInteger(previous) && previous >= 0 && previous < QUOTES.length) {
      index = (previous + 1) % QUOTES.length
    }
    sessionStorage.setItem(key, String(index))
  } catch {
    // The poster is still available when browser storage is disabled.
  }
  return QUOTES[index]
}

export const DESK_QUOTE = selectQuote()
