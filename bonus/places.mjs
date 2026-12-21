// Asset Gaineshev, 2025502186
// Bonus 2, direction 3: destructuring in other places. Run with `node bonus/places.mjs`.
// import uses its own syntax: `as` renames, not a colon.
import { readFile as read } from 'node:fs/promises'
import * as path from 'node:path'

// D3.1 catch ({ message, code }): the thrown value is destructured.
try {
  await read('does-not-exist.txt')
} catch ({ code, syscall, message }) {
  console.log('D3.1 catch pattern:', code, syscall, '|', message.split(',')[0])
}
// If something that is NOT an object is thrown, the pattern itself can fail:
try {
  try {
    throw undefined
  } catch ({ message }) {
    console.log('never reached', message)
  }
} catch (error) {
  console.log('D3.1 throw undefined into a catch pattern:', error.constructor.name, '-', error.message)
}

// D3.2 import and destructuring are NOT the same thing.
console.log('D3.2 import { readFile as read }:', typeof read)
// A namespace object can be destructured with normal object syntax (colon renames):
const { basename: base, extname: ext } = path
console.log('D3.2 destructuring a namespace:', base('/music/would.mp3'), ext('/music/would.mp3'))
// Dynamic import returns a promise of the namespace, so await + pattern works:
const { platform } = await import('node:os')
console.log('D3.2 const { platform } = await import(...):', typeof platform)

// D3.3 for...in vs for...of. for...in gives KEYS (strings). An array pattern on a key splits the STRING.
const setlist = { opener: 'Them Bones', closer: 'Would?' }
for (const [k1, k2] in setlist) {
  console.log('D3.3 for...in with [k1, k2]:', k1, k2, '(the first two letters of the key!)')
}
for (const [slot, song] of Object.entries(setlist)) {
  console.log('D3.3 for...of entries:', slot, song)
}

// D3.4 Assignment targets: any place you could assign to, not only new variables.
const player = { now: '', next: '' }
;[player.now, player.next] = ['Nutshell', 'Brother']
console.log('D3.4 [obj.a, obj.b] = [...]:', player)
const ratings = {}
;({ dirt: ratings.Dirt, facelift: ratings.Facelift = 3 } = { dirt: 5 })
console.log('D3.4 object pattern into properties, with default:', ratings)
const counts = [0, 0, 0]
;[counts[2], counts[0]] = [7, 1]
console.log('D3.4 into array items:', counts)
// A setter runs when the target is assigned:
const logger = { set volume(v) { console.log('D3.4 setter called with', v) } }
;[logger.volume] = [80]

// D3.5 Rest in an assignment target, and a pattern inside rest:
let head, len
;[head, ...{ length: len }] = ['Adai', 'Sary-Arka', 'Balbyrauyn']
console.log('D3.5 [head, ...{ length }]:', head, len)

// D3.6 Function return of several values: arrays vs objects at the call site.
const statsArray = () => [41, 29, 7]
const statsObject = () => ({ plays: 41, skips: 29, likes: 7 })
const [, skipsA] = statsArray() // hole needed to skip
const { skips: skipsB } = statsObject() // only the name needed
console.log('D3.6 array vs object return:', skipsA, skipsB)
