// Asset Gaineshev, 2025502186
// Things that surprise people. Run with `node js/pitfalls.mjs`.

// Pitfall 1 (worked example): destructuring undefined or null throws a TypeError.
try {
  const { a } = undefined
  console.log(a)
} catch (error) {
  console.log('pitfall 1:', error.constructor.name) // pitfall 1: TypeError
}
// My own: a lookup that finds nothing returns undefined, and the pattern blows up.
const library = [{ name: 'Dirt', year: 1992 }]
try {
  const { year } = library.find((a) => a.name === 'Unplugged')
  console.log(year)
} catch (error) {
  console.log('pitfall 1:', error.message)
}
try {
  const [first] = null
  console.log(first)
} catch (error) {
  console.log('pitfall 1 (array, null):', error.message)
}
// Fix: fall back to an empty object.
const { year: safeYear } = library.find((a) => a.name === 'Unplugged') ?? {}
console.log('pitfall 1 (fixed with ?? {}):', safeYear)

// Pitfall 2: a default only applies to undefined, not to null
// Data from a database or JSON often has null for "no value".
const fromJson = JSON.parse('{"title":"Return book","due":null}')
const { due = 'no due date' } = fromJson
console.log('pitfall 2:', due) // null, not 'no due date'
const shown = due ?? 'no due date' // the fix: ?? treats null AND undefined as missing
console.log('pitfall 2 (fixed with ??):', shown)

// Pitfall 3: assigning without const/let needs parentheses, ({ a } = obj)
let artist
let released
// { artist, released } = { artist: 'Layne', released: 1995 }  -> SyntaxError: Unexpected token '='
// (a line that starts with { is a block, so the parser sees a block and then "= ...")
try {
  // eval so this file still runs; the code string is exactly the line above.
  eval("let artist2, released2; { artist2, released2 } = { artist2: 'Layne', released2: 1995 }")
} catch (error) {
  console.log('pitfall 3:', error.constructor.name, '-', error.message)
}
;({ artist, released } = { artist: 'Mad Season', released: 1995 })
console.log('pitfall 3 (fixed with parentheses):', artist, released)

// Pitfall 4: it copies references, not deep copies (nested objects are shared)
const playlist = { name: 'Road trip', owner: { name: 'Asset' }, songs: ['Would?'] }
const { owner, songs, ...rest } = playlist
owner.name = 'Someone else'
songs.push('Rooster')
rest.name = 'Changed'
console.log('pitfall 4:', playlist.owner.name, playlist.songs, playlist.name)
// owner and songs point at the SAME objects; rest.name was a primitive, so it was a copy.
const deep = structuredClone(playlist)
deep.owner.name = 'Clone'
console.log('pitfall 4 (structuredClone is deep):', playlist.owner.name, '|', deep.owner.name)

// Pitfall 5: in objects the order does not matter, in arrays it does
const point = { lat: 43.24, lng: 76.89 } // Almaty
const { lng, lat } = point
console.log('pitfall 5 (object, any order):', lat, lng)
const asArray = [43.24, 76.89]
const [lng2, lat2] = asArray // wrong: the names are swapped, nobody warns me
console.log('pitfall 5 (array, order matters):', 'lat =', lat2, 'lng =', lng2)

// Pitfall 6 (extra): a string is iterable, so an array pattern splits it.
const [firstLetter, ...restLetters] = 'Адай' // Cyrillic, each letter is one code point
console.log('pitfall 6:', firstLetter, restLetters)
// But an object pattern on a number does not throw; it boxes the number.
const { toFixed } = 5
console.log('pitfall 6 (number boxed):', typeof toFixed)
