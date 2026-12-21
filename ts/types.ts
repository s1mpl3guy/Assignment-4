// Asset Gaineshev, 2025502186
// What only TypeScript adds (topics T1 to T5). See the handout.

// T1 (worked example): `{ a: string }` inside a pattern is a RENAME, not a type.
const point = { x: 1, y: 2 }
const { x: horizontal } = point // x is renamed to horizontal; there is no variable x
console.log('T1:', horizontal) // T1: 1

// T1, my own. The wrong idea: "title: string" to type the parameter.
// function showSong({ title: string, seconds: number }) { ... }
// That declares two variables named `string` and `number` (renames!), and under strict
// the parameter has an implicit any. The real error is in experiments/ts-errors.txt.
// The right way: the type goes AFTER the whole pattern.
function showSong({ title, seconds }: { title: string; seconds: number }): string {
  return `${title} (${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')})`
}
console.log('T1:', showSong({ title: 'Would?', seconds: 207 }))
// Rename AND type: rename inside the pattern, type after it.
function showSongRenamed({ title: songTitle }: { title: string }): string {
  return songTitle.toUpperCase()
}
console.log('T1 (rename + type):', showSongRenamed({ title: 'Rooster' }))

// T2: a tuple return type, and what `as const` does.
function splitDuration(seconds: number): [minutes: number, rest: string] {
  return [Math.floor(seconds / 60), String(seconds % 60).padStart(2, '0')]
}
const [mins, secs] = splitDuration(375) // mins: number, secs: string, each position its own type
console.log('T2:', mins, secs)
// Without a return type, [a, b] is inferred as (string | number)[]: positions are lost.
function splitLoose(seconds: number) {
  return [Math.floor(seconds / 60), String(seconds % 60)]
}
const [looseMins] = splitLoose(375) // string | number | undefined
console.log('T2 (no tuple type):', typeof looseMins)
// `as const` turns an array literal into a readonly tuple of literal types.
const strings = ['D', 'G'] as const // readonly ['D', 'G']
const [low, high] = strings // low: 'D', high: 'G' (literal types, never undefined)
const tuningName: `${typeof low}-${typeof high}` = `${low}-${high}`
console.log('T2 (as const):', tuningName)
// The same function with `as const` on the return value also gives a tuple.
function splitConst(seconds: number) {
  return [Math.floor(seconds / 60), String(seconds % 60)] as const
}
const [cMins, cSecs] = splitConst(150) // cMins: number, cSecs: string
console.log('T2 (as const return):', cMins + 1, cSecs.length)

// T3: noUncheckedIndexedAccess. On a plain array type every position may be missing.
const queue: string[] = ['Nutshell', 'Brother']
const [firstInQueue] = queue // string | undefined
// firstInQueue.toUpperCase()  -> error TS18048: 'firstInQueue' is possibly 'undefined'.
// Way 1: check it (narrowing).
if (firstInQueue !== undefined) console.log('T3 (checked):', firstInQueue.toUpperCase())
// Way 2: a default in the pattern.
const [nextUp = 'nothing queued'] = [] as string[]
console.log('T3 (default):', nextUp.toUpperCase())
// Way 3: a tuple type or a non-empty type, so the compiler KNOWS the item exists.
type NonEmpty<T> = [T, ...T[]]
const favourites: NonEmpty<string> = ['Would?']
const [top] = favourites // string, no undefined
console.log('T3 (non-empty tuple):', top.length)

// T4: optional fields and defaults change the type of the variable.
type Profile = { name: string; city?: string; plays?: number | null }
const me: Profile = { name: 'Asset', plays: null }
const { city } = me // string | undefined (optional field, no default)
const { city: town = 'Almaty' } = me // string (default removes undefined)
const { plays = 0 } = me // number | null: the default removes undefined but NOT null
console.log('T4:', city, town, plays)
function playsText(p: Profile): string {
  const { plays = 0 } = p
  // return plays.toFixed(0)  -> error TS18047: 'plays' is possibly 'null'.
  return (plays ?? 0).toFixed(0)
}
console.log('T4 (null survives the default):', playsText(me))

// T5: one compile error that destructuring causes.
type Kui = { title: string; composer: string }
const adai: Kui = { title: 'Adai', composer: 'Kurmangazy' }
// @ts-expect-error  Property 'tempo' does not exist on type 'Kui'.
const { tempo } = adai
console.log('T5 (the error line still runs, tempo is):', tempo)
// The fix: add the field to the type (optional) and give it a default when it is missing.
type KuiFixed = Kui & { tempo?: 'slow' | 'fast' }
const { tempo: speed = 'fast' } = adai as KuiFixed
console.log('T5 (fixed):', speed)
