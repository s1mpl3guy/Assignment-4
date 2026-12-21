// Asset Gaineshev, 2025502186
// Bonus 2, direction 1: what does an array pattern really call on the value?
// Run with `node bonus/iterables.mjs`.

// D1.1 An array pattern does NOT use [0], [1]. It asks for value[Symbol.iterator]() and calls next().
// A logging iterable shows every call.
function loggingIterable(items, log) {
  return {
    [Symbol.iterator]() {
      log.push('[Symbol.iterator]()')
      let i = 0
      return {
        next() {
          const done = i >= items.length
          log.push(`next() -> ${done ? 'done' : items[i]}`)
          return done ? { done: true, value: undefined } : { done: false, value: items[i++] }
        },
        return() {
          log.push('return()')
          return { done: true, value: undefined }
        },
      }
    },
  }
}
let log = []
const [a, b] = loggingIterable(['Them Bones', 'Dam That River', 'Rain When I Die'], log)
console.log('D1.1 [a, b]:', a, '|', b)
console.log('     calls:', log.join(', '))

log = []
const [, , third] = loggingIterable(['x', 'y', 'z', 'w'], log)
console.log('D1.1 [, , third]:', third, '| calls:', log.join(', '))

log = []
const [first, ...rest] = loggingIterable(['Adai', 'Sary-Arka', 'Balbyrauyn'], log)
console.log('D1.1 [first, ...rest]:', first, rest, '| calls:', log.join(', '))

log = []
const [p, q, r] = loggingIterable(['only one'], log)
console.log('D1.1 more names than items:', p, q, r, '| calls:', log.join(', '))

// D1.2 An infinite generator is fine: the pattern pulls only what it needs, then closes it.
function* trackNumbers() {
  let n = 1
  try {
    while (true) yield n++
  } finally {
    console.log('     (generator finally block ran: it was closed after', n - 1, 'values)')
  }
}
const [t1, t2, t3] = trackNumbers()
console.log('D1.2 three from an infinite generator:', t1, t2, t3)

// D1.3 Strings iterate by CODE POINT, not by UTF-16 unit. str[0] and [x] = str can differ.
const thumbs = '👍🏽ok'
const [firstChar] = thumbs
console.log('D1.3 [firstChar] of "👍🏽ok":', firstChar, '| thumbs[0]:', JSON.stringify(thumbs[0]), '| length:', thumbs.length, '| [...thumbs].length:', [...thumbs].length)
// The skin-tone modifier is a SEPARATE code point, so the emoji splits in two.
const [hand, tone] = thumbs
console.log('D1.3 hand + tone are two items:', hand, tone, '(', hand.codePointAt(0).toString(16), tone.codePointAt(0).toString(16), ')')

// D1.4 Set and Map. A Set gives values in insertion order; a Map gives [key, value] pairs.
const genres = new Set(['grunge', 'kui', 'grunge', 'metal'])
const [g1, g2, ...gRest] = genres
console.log('D1.4 Set (duplicate removed):', g1, g2, gRest)
const plays = new Map([['Would?', 41], ['Rooster', 29]])
const [[topSong, topPlays], second] = plays
console.log('D1.4 Map:', topSong, topPlays, '| second entry:', second)
// An OBJECT pattern on a Map does not see the entries, only the Map's own properties/prototype.
const { size, get } = plays
console.log('D1.4 object pattern on a Map:', size, typeof get)

// D1.5 A plain object is NOT iterable, even with 0 and 1 keys and a length. An array-like fails.
const arrayLike = { 0: 'Dirt', 1: 'Facelift', length: 2 }
try {
  const [x] = arrayLike
  console.log(x)
} catch (error) {
  console.log('D1.5 array pattern on array-like:', error.message)
}
const [x2] = Array.from(arrayLike)
console.log('D1.5 after Array.from:', x2)
// And the reverse: an OBJECT pattern on an array works, because indexes are property names.
const { 0: firstAlbum, length, [length - 1]: lastAlbum } = ['Facelift', 'Dirt', 'Jar of Flies']
console.log('D1.5 object pattern on an array:', firstAlbum, length, lastAlbum)

// D1.6 Overriding Array.prototype[Symbol.iterator] changes destructuring of EVERY array.
const saved = Array.prototype[Symbol.iterator]
Array.prototype[Symbol.iterator] = function* () {
  yield 'hijacked'
}
const [h] = ['Would?']
Array.prototype[Symbol.iterator] = saved
const [h2] = ['Would?']
console.log('D1.6 with a patched iterator:', h, '| restored:', h2)

// D1.7 An object pattern does [[Get]] for each name, in the order written. A Proxy shows it.
const accessLog = []
const watched = new Proxy(
  { name: 'Dirt', band: 'Alice In Chains', year: 1992 },
  {
    get(target, key) {
      accessLog.push(`get ${String(key)}`)
      return target[key]
    },
    ownKeys(target) {
      accessLog.push('ownKeys')
      return Reflect.ownKeys(target)
    },
  },
)
const { year, name, ...others } = watched
console.log('D1.7 object pattern:', year, name, others)
console.log('     traps:', accessLog.join(', '))
