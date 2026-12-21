// Asset Gaineshev, 2025502186
// Object destructuring (forms 5 to 10). Run with `node js/objects.mjs`.
// My data: one album record and my Task Manager tasks from Assignment 3.

// Form 5 (worked example): take properties out of an object by name.
const task = { id: 't1', title: 'Buy milk', status: 'todo' }
const { title, status } = task
console.log('form 5:', title, status) // form 5: Buy milk todo

// Form 5, my own. `let`, so the variables can change later.
const album = {
  name: 'Dirt',
  band: 'Alice In Chains',
  year: 1992,
  label: 'Columbia',
  tracks: ['Them Bones', 'Dam That River', 'Rain When I Die', 'Would?'],
  producer: { name: 'Dave Jerden', city: 'Los Angeles' },
}
let { band, year } = album
console.log('form 5:', band, year)
year = year + 1 // changes my variable only
console.log('form 5 (variable is a copy):', year, album.year)
// A name that is not a property just gives undefined.
const { genre } = album
console.log('form 5 (missing):', genre)
// Order of names does not matter in an object pattern.
const { year: y1, band: b1 } = album
console.log('form 5 (any order):', b1, y1)

// Form 6: rename while you take it, { title: heading }
// The source property is on the LEFT of the colon, the new variable on the RIGHT.
const { name: albumName, label: recordLabel } = album
console.log('form 6:', albumName, recordLabel)
// Useful when two objects have the same property name.
const song = { name: 'Would?', seconds: 207 }
const { name: songName } = song
console.log('form 6 (no clash):', albumName, '/', songName)
// `name` was never declared by these lines:
try {
  console.log(name)
} catch (error) {
  console.log('form 6 (old name):', error.constructor.name, error.message)
}

// Form 7: default values, { priority = 'normal' }
const myTask = { id: 't2', title: 'Practice dombyra', status: 'in-progress' }
const { priority = 'normal', status: taskStatus = 'todo' } = myTask
console.log('form 7:', priority, taskStatus)
// Rename AND default together: source : newName = default
const { rating: stars = 3 } = album
console.log('form 7 (rename + default):', stars)
// null is a value, so it does NOT get the default.
const { note = 'no note' } = { note: null }
const { note: note2 = 'no note' } = { note: undefined }
console.log('form 7 (null vs undefined):', note, '|', note2)

// Form 8: rest, { id, ...others }
const { tracks, producer, ...albumInfo } = album
console.log('form 8:', albumInfo)
console.log('form 8 (taken out):', tracks.length, producer.name)
// A common use: drop one field without mutating the original.
const { id: _droppedId, ...taskWithoutId } = myTask
console.log('form 8 (without id):', taskWithoutId, '| original still has id:', myTask.id)
// Rest only collects OWN, ENUMERABLE properties; methods from a class prototype are left out.
class Track {
  constructor(n, s) { this.n = n; this.s = s }
  minutes() { return (this.s / 60).toFixed(1) }
}
const { ...plainTrack } = new Track('Rooster', 375)
console.log('form 8 (prototype is lost):', plainTrack, typeof plainTrack.minutes)

// Form 9: nested patterns, { owner: { name } } and arrays inside objects
const {
  producer: { name: producerName, city },
  tracks: [opener, , thirdTrack],
} = album
console.log('form 9:', producerName, city, opener, thirdTrack)
// `producer` and `tracks` above are only a path, NOT variables in this pattern.
// A nested default keeps a missing branch from throwing:
const { mastering: { engineer = 'unknown' } = {} } = album
console.log('form 9 (missing branch with default):', engineer)
// Without "= {}" the same line throws, see pitfall in js/pitfalls.mjs.
try {
  const { mastering: { engineer: e2 } } = album
  console.log(e2)
} catch (error) {
  console.log('form 9 (missing branch):', error.message)
}

// Form 10: computed key, { [key]: value }
const tasksByStatus = {
  todo: ['Buy strings', 'Return book'],
  'in-progress': ['Practice dombyra'],
  done: ['Assignment 3'],
}
for (const wanted of ['todo', 'done']) {
  const { [wanted]: list } = tasksByStatus
  console.log('form 10:', wanted, '->', list)
}
// A key that is not a valid identifier ('in-progress') can only be taken with [] or quotes.
const { ['in-progress']: active, 'done': finished } = tasksByStatus
console.log('form 10 (dash in key):', active, finished)
// Computed key + default + rest: take one status out and keep the rest.
const pick = 'archived'
const { [pick]: archived = [], ...others } = tasksByStatus
console.log('form 10 (default, rest):', archived, Object.keys(others))
