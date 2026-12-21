// Asset Gaineshev, 2025502186
// Destructuring in parameters and loops (forms 11 and 12). Run with `node js/params.mjs`.

// Form 11 (worked example): an options object in the parameter list, with defaults.
function createTask({ title, status = 'todo' } = {}) {
  return { title, status }
}
console.log('form 11:', createTask({ title: 'Read' })) // form 11: { title: 'Read', status: 'todo' }

// Form 11, my own: options for a playlist. The caller can give any subset, in any order.
function makePlaylist({ name = 'Untitled', shuffle = false, repeat = 'off', songs = [] } = {}) {
  return `${name} | shuffle=${shuffle} | repeat=${repeat} | ${songs.length} songs`
}
console.log('form 11:', makePlaylist({ name: 'Grunge', songs: ['Would?', 'Rooster'] }))
console.log('form 11 (repeat only):', makePlaylist({ repeat: 'one' }))
console.log('form 11 (no argument):', makePlaylist())
// Two different defaults: "= {}" is for the WHOLE argument, "= false" for one field.
function noOuterDefault({ shuffle = false }) {
  return shuffle
}
try {
  noOuterDefault()
} catch (error) {
  console.log('form 11 (no "= {}"):', error.message)
}
// Plain-lines version of makePlaylist's parameter:
function makePlaylistByHand(options) {
  if (options === undefined) options = {}
  const name = options.name === undefined ? 'Untitled' : options.name
  const shuffle = options.shuffle === undefined ? false : options.shuffle
  return `${name} | shuffle=${shuffle}`
}
console.log('form 11 (by hand):', makePlaylistByHand({ shuffle: true }))

// Form 11b: the same idea with an array parameter, ([x, y]) => ...
const ratings = [['Dirt', 5], ['Facelift', 4], ['Jar of Flies', 5]]
const describe = ([albumTitle, stars = 0]) => `${albumTitle}: ${'*'.repeat(stars)}`
console.log('form 11b:', ratings.map(describe))
// Sorting with patterns in both parameters.
const byStarsThenName = ([nameA, sA], [nameB, sB]) => sB - sA || nameA.localeCompare(nameB)
console.log('form 11b (sort):', [...ratings].sort(byStarsThenName).map(([t]) => t))

// Form 12: loops over entries, for (const [key, value] of Object.entries(obj)) and a Map
const minutesPractised = { monday: 25, tuesday: 0, wednesday: 40 }
for (const [day, minutes] of Object.entries(minutesPractised)) {
  console.log('form 12:', day.padEnd(9), minutes ? `${minutes} min` : 'skipped')
}
// A Map gives [key, value] pairs directly when you loop it.
const tuning = new Map([
  ['dombyra', 'D-G'],
  ['guitar', 'E-A-D-G-B-E'],
  ['bass', 'E-A-D-G'],
])
for (const [instrument, notes] of tuning) {
  console.log('form 12 (Map):', instrument, '=', notes)
}
// Objects inside an array: pattern on each item.
const tasks = [
  { id: 't1', title: 'Buy strings', status: 'todo' },
  { id: 't2', title: 'Practice dombyra', status: 'in-progress' },
  { id: 't3', title: 'Assignment 3', status: 'done' },
]
for (const { title, status } of tasks) {
  console.log('form 12 (objects):', `[${status}]`, title)
}
// entries() on an array gives [index, item], so the index comes for free.
for (const [index, { title }] of tasks.entries()) {
  console.log('form 12 (index):', index + 1, title)
}
// Back the other way: Object.fromEntries + map with a pattern.
const doubled = Object.fromEntries(Object.entries(minutesPractised).map(([d, m]) => [d, m * 2]))
console.log('form 12 (fromEntries):', doubled)
