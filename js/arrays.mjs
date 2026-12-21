// Asset Gaineshev, 2025502186
// Array destructuring (forms 1 to 4). Plain JavaScript: run with `node js/arrays.mjs`.
// My data: a small music library (albums I listen to, plus dombyra kuis).

// Form 1 (worked example): take values out of an array by position.
function minMax(numbers) {
  return [Math.min(...numbers), Math.max(...numbers)]
}
const [lowest, highest] = minMax([4, 9, 2])
console.log('form 1:', lowest, highest) // form 1: 2 9

// Form 1, my own: a function that returns two things, the shortest and longest track.
// The function packs [name, seconds] pairs; the caller unpacks them by position.
const dirt = [
  ['Them Bones', 150],
  ['Dam That River', 189],
  ['Rain When I Die', 361],
  ['Down in a Hole', 338],
  ['Would?', 207],
]
function shortestAndLongest(tracks) {
  const sorted = [...tracks].sort((a, b) => a[1] - b[1]) // spread: copy, so dirt is not sorted
  return [sorted[0], sorted[sorted.length - 1]]
}
const [shortest, longest] = shortestAndLongest(dirt)
console.log('form 1:', shortest, longest)
// Same thing without destructuring:
const pair = shortestAndLongest(dirt)
const shortest2 = pair[0]
const longest2 = pair[1]
console.log('form 1 (no pattern):', shortest2[0], longest2[0])
// One level deeper: the pair is itself made of pairs.
const [[shortName, shortSec], [longName]] = shortestAndLongest(dirt)
console.log('form 1 (nested):', shortName, shortSec, longName)
// Asking for more items than there are: the extra one is undefined, no error.
const [p, q, r] = minMax([5, 1])
console.log('form 1 (too many names):', p, q, r)

// Form 2: skip an item and collect the rest, [, second, ...others]
const kuis = ['Adai', 'Sary-Arka', 'Balbyrauyn', 'Kishkentai', 'Akzhelen']
const [, secondKui, ...remainingKuis] = kuis
console.log('form 2:', secondKui, remainingKuis)
// Two holes skip two items; rest on an array that is too short is [] (never undefined).
const [, , third] = kuis
const [onlyOne, ...nothingLeft] = ['Adai']
console.log('form 2 (two holes):', third, '| rest of a 1-item list:', nothingLeft, onlyOne)
// Rest is a NEW array; changing it does not touch kuis.
remainingKuis.push('Ken Tolgau')
console.log('form 2 (rest is a copy):', kuis.length, remainingKuis.length)
// Rest vs spread: the same three dots, opposite jobs.
const collected = [...kuis] // spread: in an expression, expands kuis into items
const [firstKui, ...tail] = collected // rest: in a pattern, collects items into one array
console.log('form 2 (rest vs spread):', firstKui, tail.length)

// Form 3: swap two variables without a temporary, [a, b] = [b, a]
let nowPlaying = 'Would?'
let upNext = 'Rooster'
;[nowPlaying, upNext] = [upNext, nowPlaying] // leading ; on purpose, see my log
console.log('form 3:', nowPlaying, '|', upNext)
// Swap inside an array, two positions of the same list.
const queue = ['Nutshell', 'Rotten Apple', 'Brother']
;[queue[0], queue[2]] = [queue[2], queue[0]]
console.log('form 3 (array items):', queue)
// What it means as plain lines: the right side is built FIRST as a temporary array.
let left = 1
let right = 2
const temp = [right, left]
left = temp[0]
right = temp[1]
console.log('form 3 (by hand):', left, right)

// Form 4: default values, const [a = 1] = []
const [volume = 50, balance = 0] = []
console.log('form 4:', volume, balance)
const [bpm = 120, key = 'C'] = [96]
console.log('form 4 (one given):', bpm, key)
// Only undefined triggers the default. null, 0 and '' are real values.
const [d1 = 'default', d2 = 'default', d3 = 'default', d4 = 'default'] = [undefined, null, 0, '']
console.log('form 4 (undefined/null/0/empty):', d1, d2, d3, JSON.stringify(d4))
// A hole in the right-hand array is also undefined, so it gets the default too.
// eslint-disable-next-line no-sparse-arrays
const [h1 = 'filled', h2 = 'filled'] = [, 'given']
console.log('form 4 (hole):', h1, h2)
