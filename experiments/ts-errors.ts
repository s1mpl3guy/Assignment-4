// Asset Gaineshev, 2025502186
// This file is MEANT to fail. It is not part of `npm run check`.
// Run `npm run errors` to regenerate experiments/ts-errors.txt with the real messages.
export {}

// E1 (T1): writing the type inside the pattern. These are renames, not types.
function showSong({ title: string, seconds: number }) {
  return string + number
}

// E2 (T3): first item of a string[] may be undefined.
const queue: string[] = ['Nutshell']
const [firstInQueue] = queue
firstInQueue.toUpperCase()

// E3 (form 3): swapping two variables of different types.
let songName = 'Would?'
let trackNo = 4
;[songName, trackNo] = [trackNo, songName]

// E4 (form 5/9): a property that is not in the type.
type Album = { name: string; producer: { name: string } }
const album: Album = { name: 'Dirt', producer: { name: 'Dave Jerden' } }
const { band } = album
const { producer: { city } } = album

// E5 (form 7): a default that does not fit the type.
type Task = { status?: 'todo' | 'done' }
const t: Task = {}
const { status = 'archived' } = t
const s: 'todo' | 'done' = status

// E6 (form 10): computed key with a plain string.
const tasksByStatus = { todo: ['Buy strings'], done: ['A3'] }
function listFor(key: string) {
  const { [key]: list } = tasksByStatus
  return list
}

// E7 (form 11): calling with a wrong option, and calling with nothing when "= {}" is missing.
function makePlaylist({ repeat = 'off' }: { repeat?: 'off' | 'one' }) {
  return repeat
}
makePlaylist({ repeat: 'twice' })
makePlaylist()

// E8 (T4): a default removes undefined, not null.
type Profile = { plays?: number | null }
const { plays = 0 }: Profile = { plays: null }
plays.toFixed(0)

// E9 (form 2): destructuring past the end of a fixed tuple.
const pair: [string, number] = ['Rooster', 375]
const [a, b, c] = pair

// E10 (form 12): Object.entries key is string, not the union of keys.
const counts = { todo: 2, done: 1 }
for (const [k] of Object.entries(counts)) {
  const exact: 'todo' | 'done' = k
}

// E11 (form 8): rest must be the last element.
const { ...first, name } = album
