// Asset Gaineshev, 2025502186
// The same six object forms as js/objects.mjs, now typed.

type Task = { id: string; title: string; status: 'todo' | 'in-progress' | 'done' }

// Form 5 (worked example)
const task: Task = { id: 't1', title: 'Buy milk', status: 'todo' }
const { title, status } = task
console.log('form 5:', title, status) // form 5: Buy milk todo

type Album = {
  name: string
  band: string
  year: number
  label: string
  rating?: number
  tracks: string[]
  producer: { name: string; city: string }
  mastering?: { engineer?: string }
}
const album: Album = {
  name: 'Dirt',
  band: 'Alice In Chains',
  year: 1992,
  label: 'Columbia',
  tracks: ['Them Bones', 'Dam That River', 'Rain When I Die', 'Would?'],
  producer: { name: 'Dave Jerden', city: 'Los Angeles' },
}

// Form 5, my own: the variable types come from the type of `album`, no annotation needed.
let { band, year } = album
year += 1
console.log('form 5:', band, year)

// Form 6: rename. The colon is a rename here, never a type (topic T1 in types.ts).
const { name: albumName, label: recordLabel } = album
console.log('form 6:', albumName, recordLabel)

// Form 7: default. `rating` is number | undefined in Album; after the default it is number.
const { rating = 3 } = album
console.log('form 7:', rating.toFixed(1))
const { status: taskStatus = 'todo' } = task
// A default that is NOT in the union (= 'archived') is not an error here: the variable's type
// just widens to 'todo' | 'in-progress' | 'done' | 'archived'. See E5 in experiments/ts-errors.txt.
console.log('form 7 (default on a required field, never used):', taskStatus)

// Form 8: rest. The type of the rest is the object type minus the names taken out.
const { tracks, producer, mastering, ...albumInfo } = album
// albumInfo: { name: string; band: string; year: number; label: string; rating?: number }
console.log('form 8:', albumInfo, tracks.length, producer.city, mastering)
function withoutId({ id: _id, ...rest }: Task): Omit<Task, 'id'> {
  return rest // rest has exactly the type Omit<Task, 'id'>
}
console.log('form 8 (Omit):', withoutId(task))

// Form 9: nested. Every level is checked: a typo in `nmae` would be a compile error.
const {
  producer: { name: producerName },
  tracks: [opener],
  mastering: { engineer = 'unknown' } = {},
} = album
// opener: string | undefined because of noUncheckedIndexedAccess
console.log('form 9:', producerName, opener ?? '(no tracks)', engineer)

// Form 10: computed key. The key must be a key of the type, so I type it as keyof.
type TasksByStatus = Record<Task['status'], string[]>
const tasksByStatus: TasksByStatus = {
  todo: ['Buy strings', 'Return book'],
  'in-progress': ['Practice dombyra'],
  done: ['Assignment 3'],
}
function listFor(wanted: keyof TasksByStatus): string[] {
  const { [wanted]: list } = tasksByStatus
  return list // string[]: Record has every key, so it is never undefined here
}
console.log('form 10:', listFor('in-progress'))
// With a plain string key the compiler complains (see experiments/ts-errors.txt):
// const { [someString]: x } = tasksByStatus
// -> TS2537: Type 'TasksByStatus' has no matching index signature for type 'string'.
