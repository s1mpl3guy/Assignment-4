// Asset Gaineshev, 2025502186
// Forms 11 and 12 in TypeScript, and the typing rules for patterns in parameters.

type TaskInput = { title: string; status?: 'todo' | 'done' }

// Form 11 (worked example): the type goes after the whole pattern.
function createTask({ title, status = 'todo' }: TaskInput) {
  return { title, status }
}
console.log('form 11:', createTask({ title: 'Read' })) // form 11: { title: 'Read', status: 'todo' }

// Form 11, my own: every option optional, so the whole argument can be optional too.
type PlaylistOptions = {
  name?: string
  shuffle?: boolean
  repeat?: 'off' | 'one' | 'all'
  songs?: readonly string[]
}
function makePlaylist({ name = 'Untitled', shuffle = false, repeat = 'off', songs = [] }: PlaylistOptions = {}): string {
  // Inside: name is string, shuffle is boolean, repeat is 'off' | 'one' | 'all'. No undefined.
  return `${name} | shuffle=${shuffle} | repeat=${repeat} | ${songs.length} songs`
}
console.log('form 11:', makePlaylist({ name: 'Grunge', songs: ['Would?', 'Rooster'] }))
console.log('form 11 (no argument):', makePlaylist())
// makePlaylist({ repeat: 'twice' }) is a compile error: '"twice"' is not assignable.

// Form 11b: tuple parameter.
type Rating = [album: string, stars: number]
const describe = ([albumTitle, stars]: Rating): string => `${albumTitle}: ${'*'.repeat(stars)}`
const ratings: Rating[] = [['Dirt', 5], ['Facelift', 4]]
console.log('form 11b:', ratings.map(describe))

// Form 12: loops. Object.entries gives [string, V][]; a Map keeps its key type.
const minutesPractised: Record<string, number> = { monday: 25, tuesday: 0, wednesday: 40 }
for (const [day, minutes] of Object.entries(minutesPractised)) {
  console.log('form 12:', day, minutes) // day: string, minutes: number
}
type Instrument = 'dombyra' | 'guitar'
const tuning = new Map<Instrument, string>([
  ['dombyra', 'D-G'],
  ['guitar', 'E-A-D-G-B-E'],
])
for (const [instrument, notes] of tuning) {
  console.log('form 12 (Map):', instrument, notes) // instrument: Instrument, not string
}
// Object.entries forgets the exact keys: on a typed object the key is still string.
const counts = { todo: 2, done: 1 }
for (const [statusName, n] of Object.entries(counts)) {
  // statusName: string, not 'todo' | 'done' (an object may have extra keys at runtime)
  console.log('form 12 (entries key is string):', statusName.length, n)
}
