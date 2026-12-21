// Asset Gaineshev, 2025502186
// Bonus 2, direction 4: destructuring at the TYPE level, with infer. Run with `npx tsx bonus/type-level.tsx`.
// Every `Expect<Equal<...>>` line is checked by `npm run check`: if my type is wrong, check fails.
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false
type Expect<T extends true> = T

// D4.1 First<T>, Rest<T>, Last<T>: the same shape as [first, ...rest], but for types.
type First<T extends readonly unknown[]> = T extends readonly [infer F, ...unknown[]] ? F : undefined
type Rest<T extends readonly unknown[]> = T extends readonly [unknown, ...infer R] ? R : []
type Last<T extends readonly unknown[]> = T extends readonly [...unknown[], infer L] ? L : undefined
type Second<T extends readonly unknown[]> = T extends readonly [unknown, infer S, ...unknown[]] ? S : undefined // like [, second]

type Track = [title: string, seconds: number, explicit: boolean]
export type Checks1 = [
  Expect<Equal<First<Track>, string>>,
  Expect<Equal<Rest<Track>, [seconds: number, explicit: boolean]>>,
  Expect<Equal<Last<Track>, boolean>>,
  Expect<Equal<Second<Track>, number>>,
  Expect<Equal<First<[]>, undefined>>,
  // On a normal array (not a tuple) there is no "first position", so the pattern does not match:
  Expect<Equal<First<string[]>, undefined>>,
]
// The value-level twin, typed by the type-level helpers:
function splitTrack<T extends readonly unknown[]>(t: T): [First<T>, Rest<T>] {
  const [first, ...rest] = t
  return [first as First<T>, rest as unknown as Rest<T>]
}
const [title, more] = splitTrack<Track>(['Would?', 207, false])
console.log('D4.1', title.toUpperCase(), more[0] + 1, more[1])

// D4.2 Object "destructuring" of a type: infer a property type, like { a } = obj.
type PropOf<T, K extends PropertyKey> = T extends { [P in K]: infer V } ? V : never
type Album = { name: string; year: number; producer: { name: string } }
export type Checks2 = [
  Expect<Equal<PropOf<Album, 'year'>, number>>,
  Expect<Equal<PropOf<PropOf<Album, 'producer'>, 'name'>, string>>, // nested, like { producer: { name } }
  Expect<Equal<Omit<Album, 'producer'>, { name: string; year: number }>>, // like { producer, ...rest }
]

// D4.3 Parameters<F> and ReturnType<F>, destructured with a tuple pattern.
function makePlaylist(name: string, shuffle: boolean, songs: readonly string[]) {
  return { name, shuffle, count: songs.length }
}
type MakeArgs = Parameters<typeof makePlaylist>
type FirstArg = First<MakeArgs>
export type Checks3 = [
  Expect<Equal<MakeArgs, [name: string, shuffle: boolean, songs: readonly string[]]>>,
  Expect<Equal<FirstArg, string>>,
  Expect<Equal<ReturnType<typeof makePlaylist>, { name: string; shuffle: boolean; count: number }>>,
]
const args: MakeArgs = ['Grunge', true, ['Would?', 'Rooster']]
const [playlistName, ...restArgs] = args
console.log('D4.3', playlistName, restArgs, makePlaylist(...args))

// D4.4 infer on a function's first parameter = the props type of a component.
type PropsOf<C> = C extends (props: infer P) => unknown ? P : never
function SongRow({ title, seconds }: { title: string; seconds: number }) {
  return <li>{title} ({seconds}s)</li>
}
export type Checks4 = [Expect<Equal<PropsOf<typeof SongRow>, { title: string; seconds: number }>>]
const rowProps: PropsOf<typeof SongRow> = { title: 'Rooster', seconds: 375 }
console.log('D4.4', renderToStaticMarkup(<SongRow {...rowProps} />))

// D4.5 A generic component: the pattern { items, render } and the type parameter T work together.
// T is inferred from `items`, so `render` gets the right item type without annotations.
type ListProps<T> = { items: readonly T[]; render: (item: T, index: number) => ReactNode; empty?: ReactNode }
function List<T>({ items, render, empty = <em>nothing here</em> }: ListProps<T>) {
  return items.length ? <ul>{items.map((item, i) => <li key={i}>{render(item, i)}</li>)}</ul> : <p>{empty}</p>
}
const albums = [{ name: 'Dirt', year: 1992 }, { name: 'Facelift', year: 1990 }]
console.log('D4.5', renderToStaticMarkup(<List items={albums} render={({ name, year }) => `${name} (${year})`} />))
console.log('D4.5', renderToStaticMarkup(<List items={[] as string[]} render={(s) => s} />))
// Here `name` and `year` in the render callback are typed string and number, inferred through T.
