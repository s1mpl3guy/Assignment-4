// Asset Gaineshev, 2025502186
// The same four array forms as js/arrays.mjs, now typed. Run with `npx tsx ts/arrays.ts`.

// Form 1 (worked example): the return type of the function is a tuple.
function minMax(numbers: number[]): [number, number] {
  return [Math.min(...numbers), Math.max(...numbers)]
}
const [lowest, highest] = minMax([4, 9, 2])
console.log('form 1:', lowest, highest) // form 1: 2 9

// Form 1, my own: a tuple of tuples. Each track is [name, seconds].
type Track = readonly [name: string, seconds: number] // labelled tuple: names are only documentation
const dirt: Track[] = [
  ['Them Bones', 150],
  ['Dam That River', 189],
  ['Rain When I Die', 361],
  ['Would?', 207],
]
function shortestAndLongest(tracks: Track[]): [Track, Track] | undefined {
  const sorted = [...tracks].sort((a, b) => a[1] - b[1])
  const first = sorted[0]
  const last = sorted[sorted.length - 1]
  // noUncheckedIndexedAccess: sorted[0] is Track | undefined, so I must check.
  if (first === undefined || last === undefined) return undefined
  return [first, last]
}
const result = shortestAndLongest(dirt)
if (result) {
  const [[shortName, shortSec], [longName]] = result
  console.log('form 1:', shortName, shortSec, longName) // shortSec: number, no undefined
}

// Form 2: skip an item and collect the rest.
const kuis: string[] = ['Adai', 'Sary-Arka', 'Balbyrauyn', 'Kishkentai']
const [, secondKui, ...remainingKuis] = kuis
// secondKui: string | undefined (array of unknown length), remainingKuis: string[]
console.log('form 2:', secondKui ?? '(none)', remainingKuis)
// With a tuple type the compiler knows every position, and the rest becomes a tuple too.
const setlist: [string, string, string, number] = ['Them Bones', 'Rooster', 'Would?', 3]
const [, secondSong, ...restOfSetlist] = setlist
// secondSong: string, restOfSetlist: [string, number]
console.log('form 2 (tuple):', secondSong.toUpperCase(), restOfSetlist)

// Form 3: swap. The two variables must have compatible types.
let nowPlaying: string = 'Would?'
let upNext: string = 'Rooster'
;[nowPlaying, upNext] = [upNext, nowPlaying]
console.log('form 3:', nowPlaying, '|', upNext)
// Swapping a string and a number variable is a compile error
// (Type 'number' is not assignable to type 'string'), see experiments/ts-errors.txt.

// Form 4: defaults. A default removes undefined from the variable's type.
const settings: number[] = []
const [volume = 50, balance = 0] = settings
// volume: number (not number | undefined) because of the default
console.log('form 4:', volume.toFixed(0), balance)
const [bpm = 120, keyName = 'C'] = [96] as [number?, string?]
console.log('form 4 (optional tuple):', bpm, keyName)
