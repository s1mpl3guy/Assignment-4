# Destructuring Field Guide

Name: Asset Gaineshev  
Student number: 2025502186

Bonuses claimed: **Bonus 1: LaTeX**, **Bonus 2: Depth**, **Bonus 3: Real code**, **Bonus 4: Git repository**.

## Run

```
npm install
npm run all      # runs the JS and TS examples, then the Bonus 2 experiments
npm run check    # type-checks everything in strict mode (also checks bonus/type-level.tsx)
npm run errors   # compiles the files in experiments/ that are MEANT to fail and writes
                 # the real compiler messages to experiments/ts-errors.txt
```

Tested with Node v24.21.0, npm 11.19.0, TypeScript 5.8.3, tsx 4.23.15, React 19.

`output.txt` is the real output of `npm run all > output.txt`. Every output quoted in this guide is
copied from that file (or from `experiments/ts-errors.txt` for compile errors).

### What is where

| Folder / file | What it holds |
|---|---|
| `js/arrays.mjs`, `js/objects.mjs`, `js/params.mjs` | forms 1 to 12 in plain JavaScript |
| `js/pitfalls.mjs` | six pitfalls |
| `js/props.jsx` | props and children P1 to P7, rendered with `renderToStaticMarkup` |
| `ts/arrays.ts`, `ts/objects.ts`, `ts/params.ts` | the same forms, typed |
| `ts/types.ts` | TypeScript topics T1 to T5 (the only `@ts-expect-error` is in T5) |
| `ts/props.tsx` | P1 to P7 in TypeScript |
| `experiments/` | code that is supposed to fail to compile, and the real error messages |
| `bonus/` | Bonus 2 experiments (part of `npm run all` and `npm run check`) |
| `latex/` | Bonus 1: `guide.tex` and `guide.pdf` |

My data: albums and songs I listen to (Alice In Chains), dombyra kuis, and the tasks from my
Assignment 3 Task Manager.

---

## Field guide

A way to read every pattern: **the left side has the same shape as the value, and every name you
write in that shape becomes a variable.** For each form I also write the "plain lines" version,
one line per variable, because that is exactly what the pattern does.

### Form 1: values by position, `const [x, y] = f()`

**Syntax:** `const [shortest, longest] = shortestAndLongest(dirt)`

**Example** (from `js/arrays.mjs`):

```js
const dirt = [['Them Bones', 150], ['Dam That River', 189], ['Rain When I Die', 361], /* ... */]
function shortestAndLongest(tracks) {
  const sorted = [...tracks].sort((a, b) => a[1] - b[1]) // spread: copy, so dirt is not sorted
  return [sorted[0], sorted[sorted.length - 1]]
}
const [shortest, longest] = shortestAndLongest(dirt)
console.log('form 1:', shortest, longest)

const [[shortName, shortSec], [longName]] = shortestAndLongest(dirt) // pairs inside the pair
console.log('form 1 (nested):', shortName, shortSec, longName)

const [p, q, r] = minMax([5, 1])
console.log('form 1 (too many names):', p, q, r)
```

**Output:**

```
form 1: [ 'Them Bones', 150 ] [ 'Rain When I Die', 361 ]
form 1 (nested): Them Bones 150 Rain When I Die
form 1 (too many names): 1 5 undefined
```

**Plain lines:** `const pair = shortestAndLongest(dirt); const shortest = pair[0]; const longest = pair[1]`
(this version is also in the file and prints the same names). That is *almost* true: Bonus 2 shows
that the pattern really calls the iterator, not `[0]` and `[1]`.

**Use it when:** a function gives back a small, fixed group of values whose meaning comes from the
position, like `useState` / `useReducer` (`[state, dispatch]`) or a `[min, max]` pair. The caller
picks the names, which is why React hooks return arrays and not objects.

**Watch out:** the names have no connection to the values except the position. Ask for more names than
there are items and you silently get `undefined` (the `r` above). If the order of the function's
return value changes, every caller is wrong and nothing warns you.

### Form 2: skip an item and collect the rest, `const [, second, ...others] = list`

**Syntax:** `const [, secondKui, ...remainingKuis] = kuis`

**Example** (from `js/arrays.mjs`):

```js
const kuis = ['Adai', 'Sary-Arka', 'Balbyrauyn', 'Kishkentai', 'Akzhelen']
const [, secondKui, ...remainingKuis] = kuis
console.log('form 2:', secondKui, remainingKuis)

const [, , third] = kuis
const [onlyOne, ...nothingLeft] = ['Adai']
console.log('form 2 (two holes):', third, '| rest of a 1-item list:', nothingLeft, onlyOne)

remainingKuis.push('Ken Tolgau')
console.log('form 2 (rest is a copy):', kuis.length, remainingKuis.length)
```

**Output:**

```
form 2: Sary-Arka [ 'Balbyrauyn', 'Kishkentai', 'Akzhelen' ]
form 2 (two holes): Balbyrauyn | rest of a 1-item list: [] Adai
form 2 (rest is a copy): 5 4
```

**Plain lines:** `const secondKui = kuis[1]; const remainingKuis = kuis.slice(2)`.

**Use it when:** you want the head of a list separately from the tail (`[first, ...rest]`), or you
want to ignore a leading item such as the full match of a regular expression
(`const [, year, month] = /(\d+)-(\d+)/.exec(s)`; TypeScript's own compiler does this, see Bonus 3).

**Watch out:**
- Each comma is one position. `[, , third]` is easy to miscount; for more than one hole an index
  (`kuis[2]`) is clearer.
- The rest element must be **last** (`[...rest, last]` is a SyntaxError) and is always a **new
  array**, `[]` when nothing is left, never `undefined`.
- **Rest vs spread.** Same three dots, opposite jobs. In a *pattern* (left side) `...rest`
  **collects** many items into one array. In an *expression* (right side) `[...kuis]` **expands**
  one array into many items. `const [firstKui, ...tail] = [...kuis]` uses both on one line.

### Form 3: swap two variables, `[a, b] = [b, a]`

**Syntax:** `[nowPlaying, upNext] = [upNext, nowPlaying]`

**Example** (from `js/arrays.mjs`):

```js
let nowPlaying = 'Would?'
let upNext = 'Rooster'
;[nowPlaying, upNext] = [upNext, nowPlaying]
console.log('form 3:', nowPlaying, '|', upNext)

const queue = ['Nutshell', 'Rotten Apple', 'Brother']
;[queue[0], queue[2]] = [queue[2], queue[0]]
console.log('form 3 (array items):', queue)
```

**Output:**

```
form 3: Rooster | Would?
form 3 (array items): [ 'Brother', 'Rotten Apple', 'Nutshell' ]
```

**Plain lines:** `const temp = [upNext, nowPlaying]; nowPlaying = temp[0]; upNext = temp[1]`.
The right side is a complete new array **before** anything is assigned; that hidden temporary is
why the swap works. Two plain lines `a = b; b = a` do not swap (Bonus 2, D2.5 shows `Rooster Rooster`).

**Use it when:** swapping two variables or two items of an array (sorting, shuffling, moving a song
up in a queue).

**Watch out:** this is an *assignment*, not a declaration, and the line starts with `[`. Without
the semicolon on the line before, JavaScript joins it to the previous line
(`'Rooster'[nowPlaying, upNext] = ...`). I write a leading `;`. Also, the variables must be `let`.

### Form 4: default values, `const [a = 1, b = 2] = []`

**Syntax:** `const [volume = 50, balance = 0] = []`

**Example** (from `js/arrays.mjs`):

```js
const [volume = 50, balance = 0] = []
console.log('form 4:', volume, balance)
const [bpm = 120, key = 'C'] = [96]
console.log('form 4 (one given):', bpm, key)
const [d1 = 'default', d2 = 'default', d3 = 'default', d4 = 'default'] = [undefined, null, 0, '']
console.log('form 4 (undefined/null/0/empty):', d1, d2, d3, JSON.stringify(d4))
const [h1 = 'filled', h2 = 'filled'] = [, 'given']
console.log('form 4 (hole):', h1, h2)
```

**Output:**

```
form 4: 50 0
form 4 (one given): 96 C
form 4 (undefined/null/0/empty): default null 0 ""
form 4 (hole): filled given
```

**Plain lines:** `const bpm = arr[0] === undefined ? 120 : arr[0]`. Note: `=== undefined`, not `||`.

**Use it when:** a position may be missing, for example optional parts of a version string or of
a parsed command.

**Watch out:** only `undefined` (and a hole, which reads as `undefined`) triggers the default.
`null`, `0`, `''` and `false` are kept. This is the opposite of `x || 'default'`, which would
replace all four. The default expression is evaluated only when it is needed (Bonus 2, D2.1).

### Form 5: properties by name, `let { a, b } = t`

**Syntax:** `let { band, year } = album`

**Example** (from `js/objects.mjs`):

```js
const album = { name: 'Dirt', band: 'Alice In Chains', year: 1992, label: 'Columbia',
  tracks: [/* ... */], producer: { name: 'Dave Jerden', city: 'Los Angeles' } }
let { band, year } = album
console.log('form 5:', band, year)
year = year + 1
console.log('form 5 (variable is a copy):', year, album.year)
const { genre } = album
console.log('form 5 (missing):', genre)
const { year: y1, band: b1 } = album
console.log('form 5 (any order):', b1, y1)
```

**Output:**

```
form 5: Alice In Chains 1992
form 5 (variable is a copy): 1993 1992
form 5 (missing): undefined
form 5 (any order): Alice In Chains 1992
```

**Plain lines:** `let band = album.band; let year = album.year`.

**Use it when:** you need a few fields of an object several times; the code below gets shorter
and the reader sees at the top which fields are used. It is how React components read props (P1).

**Watch out:** the variable is a new binding holding the *value*. Changing `year` does not change
`album.year` (but if the value is an object, both point to the same object, see pitfall 4).
A misspelled name is not an error in JavaScript, it is just `undefined`.

### Form 6: rename while you take it, `const { a: alpha } = t`

**Syntax:** `const { name: albumName, label: recordLabel } = album`

**Example** (from `js/objects.mjs`):

```js
const { name: albumName, label: recordLabel } = album
console.log('form 6:', albumName, recordLabel)
const song = { name: 'Would?', seconds: 207 }
const { name: songName } = song
console.log('form 6 (no clash):', albumName, '/', songName)
try { console.log(name) } catch (error) {
  console.log('form 6 (old name):', error.constructor.name, error.message)
}
```

**Output:**

```
form 6: Dirt Columbia
form 6 (no clash): Dirt / Would?
form 6 (old name): ReferenceError name is not defined
```

**Plain lines:** `const albumName = album.name; const songName = song.name`.

**Use it when:** two objects have the same property name (`album.name` and `song.name`), or the
property name is unclear in this place.

**Watch out:** **source on the left of the colon, new variable on the right.** The left name
(`name`) is *not* declared. In TypeScript this colon is the classic trap, because it looks like a
type annotation (topic T1).

### Form 7: default values, `const { a = 1 } = t`

**Syntax:** `const { priority = 'normal', status: taskStatus = 'todo' } = myTask`

**Example** (from `js/objects.mjs`):

```js
const myTask = { id: 't2', title: 'Practice dombyra', status: 'in-progress' }
const { priority = 'normal', status: taskStatus = 'todo' } = myTask
console.log('form 7:', priority, taskStatus)
const { rating: stars = 3 } = album
console.log('form 7 (rename + default):', stars)
const { note = 'no note' } = { note: null }
const { note: note2 = 'no note' } = { note: undefined }
console.log('form 7 (null vs undefined):', note, '|', note2)
```

**Output:**

```
form 7: normal in-progress
form 7 (rename + default): 3
form 7 (null vs undefined): null | no note
```

**Plain lines:** `const priority = myTask.priority === undefined ? 'normal' : myTask.priority`.

**Use it when:** an option is usually not given (task priority, page size, volume).

**Watch out:** order when you combine rename and default is `source: newName = default`. And again,
`null` is a value: data from JSON or a database often uses `null` for "nothing", and then the default
does not apply (pitfall 2, P6).

### Form 8: rest in an object, `const { a, ...others } = t`

**Syntax:** `const { tracks, producer, ...albumInfo } = album`

**Example** (from `js/objects.mjs`):

```js
const { tracks, producer, ...albumInfo } = album
console.log('form 8:', albumInfo)
const { id: _droppedId, ...taskWithoutId } = myTask
console.log('form 8 (without id):', taskWithoutId, '| original still has id:', myTask.id)
class Track {
  constructor(n, s) { this.n = n; this.s = s }
  minutes() { return (this.s / 60).toFixed(1) }
}
const { ...plainTrack } = new Track('Rooster', 375)
console.log('form 8 (prototype is lost):', plainTrack, typeof plainTrack.minutes)
```

**Output:**

```
form 8: {
  name: 'Dirt',
  band: 'Alice In Chains',
  year: 1992,
  label: 'Columbia'
}
form 8 (without id): { title: 'Practice dombyra', status: 'in-progress' } | original still has id: t2
form 8 (prototype is lost): { n: 'Rooster', s: 375 } undefined
```

**Plain lines:** `const albumInfo = { ...album }; delete albumInfo.tracks; delete albumInfo.producer`.

**Use it when:** you want "everything except these": removing a field without mutating the original
(immutable updates in a reducer), or separating your own props from the ones you pass on (P4).

**Watch out:** the rest object is a **shallow** copy of the **own, enumerable** properties only.
Methods from a class prototype are lost (`minutes` is `undefined` above), and nested objects are
shared, not copied (pitfall 4). The name you take out first is excluded even if you never use it,
which is why I named it `_droppedId`.

### Form 9: nested patterns, `const { p: { x }, list: [first] } = t`

**Syntax:** `const { producer: { name: producerName, city }, tracks: [opener, , thirdTrack] } = album`

**Example** (from `js/objects.mjs`):

```js
const {
  producer: { name: producerName, city },
  tracks: [opener, , thirdTrack],
} = album
console.log('form 9:', producerName, city, opener, thirdTrack)
const { mastering: { engineer = 'unknown' } = {} } = album
console.log('form 9 (missing branch with default):', engineer)
try {
  const { mastering: { engineer: e2 } } = album
} catch (error) {
  console.log('form 9 (missing branch):', error.message)
}
```

**Output:**

```
form 9: Dave Jerden Los Angeles Them Bones Rain When I Die
form 9 (missing branch with default): unknown
form 9 (missing branch): Cannot read properties of undefined (reading 'engineer')
```

**Plain lines:** `const producerName = album.producer.name; const city = album.producer.city;
const opener = album.tracks[0]; const thirdTrack = album.tracks[2]`.

**Use it when:** the data has a known shape and you need values from inside it, e.g. the first item
of a list inside an object.

**Watch out:** `producer` and `tracks` are only the **path**, they do not become variables. If any
level on the path is missing, the line throws. The fix is a default for the branch (`= {}`), but
deep patterns become hard to read quickly; Bonus 2 (D5.1) shows a refactoring.

### Form 10: a computed key, `const { [key]: value } = t`

**Syntax:** `const { [wanted]: list } = tasksByStatus`

**Example** (from `js/objects.mjs`):

```js
const tasksByStatus = {
  todo: ['Buy strings', 'Return book'],
  'in-progress': ['Practice dombyra'],
  done: ['Assignment 3'],
}
for (const wanted of ['todo', 'done']) {
  const { [wanted]: list } = tasksByStatus
  console.log('form 10:', wanted, '->', list)
}
const { ['in-progress']: active, 'done': finished } = tasksByStatus
console.log('form 10 (dash in key):', active, finished)
const pick = 'archived'
const { [pick]: archived = [], ...others } = tasksByStatus
console.log('form 10 (default, rest):', archived, Object.keys(others))
```

**Output:**

```
form 10: todo -> [ 'Buy strings', 'Return book' ]
form 10: done -> [ 'Assignment 3' ]
form 10 (dash in key): [ 'Practice dombyra' ] [ 'Assignment 3' ]
form 10 (default, rest): [] [ 'todo', 'in-progress', 'done' ]
```

**Plain lines:** `const list = tasksByStatus[wanted]`.

**Use it when:** the key is only known at runtime, *combined* with a default or a rest ("take this
key out, keep the others"). For a plain read `obj[key]` is shorter.

**Watch out:** a computed key **must** be renamed (`{ [wanted] }` alone is a SyntaxError, there would
be no variable name). Keys that are not valid identifiers, like `'in-progress'`, can only be taken
with brackets or quotes.

### Form 11: patterns in parameters, with defaults, `function f({ a = 1, b }: Options = {})`

**Syntax:** `function makePlaylist({ name = 'Untitled', shuffle = false, repeat = 'off', songs = [] } = {})`

**Example** (from `js/params.mjs`):

```js
function makePlaylist({ name = 'Untitled', shuffle = false, repeat = 'off', songs = [] } = {}) {
  return `${name} | shuffle=${shuffle} | repeat=${repeat} | ${songs.length} songs`
}
console.log('form 11:', makePlaylist({ name: 'Grunge', songs: ['Would?', 'Rooster'] }))
console.log('form 11 (repeat only):', makePlaylist({ repeat: 'one' }))
console.log('form 11 (no argument):', makePlaylist())
function noOuterDefault({ shuffle = false }) { return shuffle }
try { noOuterDefault() } catch (error) { console.log('form 11 (no "= {}"):', error.message) }

const describe = ([albumTitle, stars = 0]) => `${albumTitle}: ${'*'.repeat(stars)}`
console.log('form 11b:', ratings.map(describe))
```

**Output:**

```
form 11: Grunge | shuffle=false | repeat=off | 2 songs
form 11 (repeat only): Untitled | shuffle=false | repeat=one | 0 songs
form 11 (no argument): Untitled | shuffle=false | repeat=off | 0 songs
form 11 (no "= {}"): Cannot read properties of undefined (reading 'shuffle')
form 11b: [ 'Dirt: *****', 'Facelift: ****', 'Jar of Flies: *****' ]
```

**Plain lines** (also in the file as `makePlaylistByHand`):
`function f(options) { if (options === undefined) options = {}; const name = options.name === undefined ? 'Untitled' : options.name; ... }`

**Use it when:** a function has more than two or three options, or options that are often left out.
Named options can be given in any order and the call reads like a sentence. In TypeScript the type
goes after the **whole** pattern: `({ name = 'Untitled' }: PlaylistOptions = {})`.

**Watch out:** there are two different defaults. `shuffle = false` is for one field when the object
exists; `= {}` at the end is for the **whole argument**. Without `= {}`, calling with no argument
throws (shown above). In TypeScript the outer default also makes the parameter optional.

### Form 12: patterns in loops, `for (const [k, v] of Object.entries(o))` and Map entries

**Syntax:** `for (const [day, minutes] of Object.entries(minutesPractised))`

**Example** (from `js/params.mjs`):

```js
const minutesPractised = { monday: 25, tuesday: 0, wednesday: 40 }
for (const [day, minutes] of Object.entries(minutesPractised)) {
  console.log('form 12:', day.padEnd(9), minutes ? `${minutes} min` : 'skipped')
}
const tuning = new Map([['dombyra', 'D-G'], ['guitar', 'E-A-D-G-B-E'], ['bass', 'E-A-D-G']])
for (const [instrument, notes] of tuning) {
  console.log('form 12 (Map):', instrument, '=', notes)
}
for (const [index, { title }] of tasks.entries()) {
  console.log('form 12 (index):', index + 1, title)
}
const doubled = Object.fromEntries(Object.entries(minutesPractised).map(([d, m]) => [d, m * 2]))
console.log('form 12 (fromEntries):', doubled)
```

**Output:**

```
form 12: monday    25 min
form 12: tuesday   skipped
form 12: wednesday 40 min
form 12 (Map): dombyra = D-G
form 12 (Map): guitar = E-A-D-G-B-E
form 12 (Map): bass = E-A-D-G
form 12 (index): 1 Buy strings
form 12 (index): 2 Practice dombyra
form 12 (index): 3 Assignment 3
form 12 (fromEntries): { monday: 50, tuesday: 0, wednesday: 80 }
```

**Plain lines:** `for (const entry of Object.entries(o)) { const day = entry[0]; const minutes = entry[1] }`.

**Use it when:** looping over key/value pairs (objects, Maps) or over a list of objects where you
need two fields of each (`for (const { title, status } of tasks)`). `array.entries()` gives the index
for free.

**Watch out:** `Object.entries` turns every key into a **string** (TypeScript types it as `string`,
not your union of keys). A Map keeps the real key type. `for...in` gives keys only, and an array
pattern there takes the key **string** apart letter by letter (Bonus 2, D3.3).

---

## Pitfalls

All from `js/pitfalls.mjs`.

### Pitfall 1: destructuring `undefined` or `null` throws

```js
const library = [{ name: 'Dirt', year: 1992 }]
const { year } = library.find((a) => a.name === 'Unplugged')   // find returns undefined
const [first] = null
const { year: safeYear } = library.find((a) => a.name === 'Unplugged') ?? {}
```

```
pitfall 1: TypeError
pitfall 1: Cannot destructure property 'year' of 'library.find(...)' as it is undefined.
pitfall 1 (array, null): null is not iterable
pitfall 1 (fixed with ?? {}): undefined
```

**Why:** an object pattern reads properties of the value, and `undefined` and `null` are the only two
values in JavaScript that have no properties at all (even `5` can be read from, see pitfall 6). An
array pattern asks for an iterator, and `null` has none. Fix: `?? {}` (or `?? []`), or a parameter
default `= {}`.

### Pitfall 2: a default applies to `undefined`, not to `null`

```js
const fromJson = JSON.parse('{"title":"Return book","due":null}')
const { due = 'no due date' } = fromJson
const shown = due ?? 'no due date'
```

```
pitfall 2: null
pitfall 2 (fixed with ??): no due date
```

**Why:** the specification checks `value === undefined` to decide whether to use the default. `null`
means "there is a value and it is empty", so it is kept. JSON has no `undefined`, so data from an API
uses `null`, and the default silently never fires. Fix: `??`, which treats both as missing.

### Pitfall 3: assignment without `const`/`let` needs parentheses

```js
let artist, released
// { artist, released } = { artist: 'Layne', released: 1995 }   -> SyntaxError
;({ artist, released } = { artist: 'Mad Season', released: 1995 })
```

```
pitfall 3: SyntaxError - Unexpected token '='
pitfall 3 (fixed with parentheses): Mad Season 1995
```

**Why:** at the start of a statement `{` opens a **block**, not an object. The parser reads
`{ artist, released }` as a block containing an expression, and then finds `=` with nothing to assign
to. Parentheses force it to be an expression. (I had to use `eval` to keep the file running with a
syntax error in it.)

### Pitfall 4: it copies references, not deep copies

```js
const playlist = { name: 'Road trip', owner: { name: 'Asset' }, songs: ['Would?'] }
const { owner, songs, ...rest } = playlist
owner.name = 'Someone else'
songs.push('Rooster')
rest.name = 'Changed'
console.log('pitfall 4:', playlist.owner.name, playlist.songs, playlist.name)
```

```
pitfall 4: Someone else [ 'Would?', 'Rooster' ] Road trip
pitfall 4 (structuredClone is deep): Someone else | Clone
```

**Why:** destructuring is just assignment, and assigning an object copies the reference. `owner`
and `playlist.owner` are the same object, so changing one changes "both". `rest.name` was a string
(primitive), so the rest object got its own copy. In React this is how you accidentally mutate state.
`structuredClone` makes a real deep copy.

### Pitfall 5: object order does not matter, array order does

```js
const point = { lat: 43.24, lng: 76.89 } // Almaty
const { lng, lat } = point
const asArray = [43.24, 76.89]
const [lng2, lat2] = asArray // names in the wrong order
```

```
pitfall 5 (object, any order): 43.24 76.89
pitfall 5 (array, order matters): lat = 76.89 lng = 43.24
```

**Why:** an object pattern matches by **name**, an array pattern by **position**. Coordinates are
the classic case, because some APIs use `[lat, lng]` and others (GeoJSON) `[lng, lat]`. Nothing
warns you; Almaty ends up in the Indian Ocean.

### Pitfall 6 (extra): strings and numbers are not "nothing"

```js
const [firstLetter, ...restLetters] = 'Адай'
const { toFixed } = 5
```

```
pitfall 6: А [ 'д', 'а', 'й' ]
pitfall 6 (number boxed): function
```

**Why:** a string is iterable, so an array pattern splits it into characters (by code point, Bonus 2
D1.3). An object pattern on a number does not throw: the number is temporarily wrapped in a `Number`
object, so prototype methods can be read. Only `undefined` and `null` throw.

---

## Props and children

A React component is a function that receives **one** object, `props`. The attributes you write in
JSX become its fields, and whatever is written **between** the tags becomes one more field, called
`children`. That is the whole idea; everything below is consequences of it. All outputs are from
`js/props.jsx` and `ts/props.tsx`, rendered with `renderToStaticMarkup`. React's warnings go to
`console.error`; my `show()` helper catches them and prints them as `React warning:` lines, so they
are in `output.txt` too.

### P1: props is one object

```jsx
function AlbumCardRaw(props) {
  console.log('P1 props object:', props)
  return <article><h3>{props.name}</h3><p>{props.band}, {props.year}</p></article>
}
function AlbumCard({ name, band, year }) {
  return <article><h3>{name}</h3><p>{band}, {year}</p></article>
}
show('P1 raw:    ', <AlbumCardRaw name="Dirt" band="Alice In Chains" year={1992} />)
show('P1 pattern:', <AlbumCard name="Dirt" band="Alice In Chains" year={1992} />)
show('P1 createElement:', createElement(AlbumCard, { name: 'Dirt', band: 'Alice In Chains', year: 1992 }))
show('P1 year="1992" vs {1992}:', <>{<TypeOfYear year="1992" />}{<TypeOfYear year={1992} />}</>)
```

```
P1 props object: { name: 'Dirt', band: 'Alice In Chains', year: 1992 }
P1 raw:     <article><h3>Dirt</h3><p>Alice In Chains, 1992</p></article>
P1 pattern: <article><h3>Dirt</h3><p>Alice In Chains, 1992</p></article>
P1 createElement: <article><h3>Dirt</h3><p>Alice In Chains, 1992</p></article>
P1 year="1992" vs {1992}: <span>string</span><span>number</span>
```

The log line shows what React really passes: one plain object. `function AlbumCard({ name, band, year })`
is **form 11** (a pattern in the parameter list) containing **form 5** (properties by name). It is
exactly `function AlbumCard(props) { const { name, band, year } = props; ... }`. JSX is only a function
call: `<AlbumCard name="Dirt" />` becomes `createElement(AlbumCard, { name: 'Dirt' })` (with the new JSX
transform, `jsx(AlbumCard, {...})`), and the second argument *is* `props`. A quoted attribute is always
a string; `{1992}` passes a number.

In TypeScript (`ts/props.tsx`) the type describes the whole object and goes after the pattern:
`function AlbumCard({ name, band, year }: AlbumCardProps)`. Writing `year="1992"` is then a compile
error: `error TS2322: Type 'string' is not assignable to type 'number'.`

### P2: children is only a prop

```jsx
function Note({ children }) { return <p className="note">{children}</p> }
show('P2 between tags:  ', <Note>Buy new dombyra strings</Note>)
show('P2 children prop: ', <Note children="Buy new dombyra strings" />)
show('P2 createElement: ', createElement(Note, null, 'Buy new dombyra strings'))
show('P2 both (tags win):', <Note children="from the attribute">from between the tags</Note>)
show('P2 one child:      ', <CountChildren>only</CountChildren>)
show('P2 three children: ', <CountChildren><b>a</b><b>b</b><b>c</b></CountChildren>)
show('P2 text + {var}:   ', <CountChildren>Hello {'Asset'}!</CountChildren>)
```

```
P2 between tags:   <p class="note">Buy new dombyra strings</p>
P2 children prop:  <p class="note">Buy new dombyra strings</p>
P2 createElement:  <p class="note">Buy new dombyra strings</p>
P2 both (tags win): <p class="note">from between the tags</p>
P2 one child:       <span>string</span>
P2 three children:  <span>array of 3</span>
P2 text + {var}:    <span>array of 3</span>
```

The first three give the same HTML, so `children` is not special for the component: it is a field of
`props` like `title`. The only special thing is the **syntax** that fills it. When both are used, the
content between the tags wins, because JSX puts the tag content in *after* the attributes (the same
"last one wins" rule as in P4). The shape of `children` depends on what you write: one child is the
value itself, several children are an **array**. `Hello {'Asset'}!` is three children (`"Hello "`,
`"Asset"`, `"!"`), which surprised me.

### P3: what children can be

```jsx
function Box({ children }) { return <div>[{children}]</div> }
```

| What I passed | Output (`js/props.jsx`) | What appears |
|---|---|---|
| `'Would?'` | `<div>[Would?]</div>` | the text |
| `{207}` | `<div>[207]</div>` | the number as text |
| `{0}` | `<div>[0]</div>` | **"0"**: zero is rendered |
| `{NaN}` | `<div>[NaN]</div>` | "NaN" |
| `<em>Rooster</em>` | `<div>[<em>Rooster</em>]</div>` | the element |
| two elements | `<div>[<em>Nutshell</em><em>Brother</em>]</div>` | both, in order |
| array with `key`s | `<div>[<i>Adai</i><i>Sary-Arka</i>]</div>` | all items |
| array without keys | same HTML, plus `React warning: Each child in a list should have a unique "key" prop.` | items, but a warning |
| `{undefined}`, `{null}`, `{false}`, `{true}`, `{''}`, nothing | `<div>[]</div>` | nothing |
| `{() => 'hello'}` | `<div>[]</div>` plus `React warning: Functions are not valid as a React child. ...` | nothing, warning |
| `{{ name: 'Dirt' }}` | `THROWS Error: Objects are not valid as a React child (found: object with keys {name}). ...` | crash |
| `{new Date(0)}` | `THROWS Error: Objects are not valid as a React child (found: [object Date]). ...` | crash |
| `{unread && <b>...</b>}` with `unread = 0` | `<div>[0]</div>` | **a stray 0** |
| `{unread > 0 && <b>...</b>}` | `<div>[]</div>` | nothing (correct) |
| function, called by the component | `<ol><li>take 1</li><li>take 2</li><li>take 3</li></ol>` | works |

Rules I take from this: strings and numbers are rendered as text; `null`, `undefined` and booleans are
rendered as **nothing**, which is what makes `{cond && <X/>}` work; but `0` and `NaN` are numbers, not
booleans, so `{count && ...}` prints `0`. Plain objects (including `Date`) **throw**, they are not
"nothing". A function is not rendered, but it is a perfectly good value for `children` if the
component **calls** it (`children(i)` in `Repeat`), the "render prop" pattern. Also:

```
P3 Children.count of [a, null, false, b]: 4
P3 Children.toArray length of [a, null, false, b]: 2
```

`Children.count` counts `null`/`false` slots, `Children.toArray` drops them.

### P4: separating children from the other props, and spreading the rest

```jsx
function Panel({ title, children, ...rest }) {
  console.log('P4 rest is:', rest)
  return <section {...rest}><h3>{title}</h3>{children}</section>
}
show('P4 rest onto section:', <Panel title="Queue" id="queue" className="panel" aria-label="Song queue">Nutshell</Panel>)
```

```
P4 rest is: { id: 'queue', className: 'panel', 'aria-label': 'Song queue' }
P4 rest onto section: <section id="queue" class="panel" aria-label="Song queue"><h3>Queue</h3>Nutshell</section>
```

`{ title, children, ...rest }` is form 5 + form 8: I take out the two props *I* use, and `rest` is
everything else, which I pass on to the real DOM element with **spread** (`{...rest}` in JSX is
spread, the opposite job of the rest in the pattern). Now the parent can set `id`, `className`,
`aria-*` without `Panel` knowing about them.

**Order decides who wins.** JSX attributes are applied left to right, later ones overwrite earlier ones:

```jsx
function ExplicitLast(props)  { return <section {...props} className="fixed" /> }
function ExplicitFirst(props) { return <section className="fixed" {...props} /> }
function MergedPanel({ className = '', ...rest }) {
  return <section {...rest} className={`panel ${className}`.trim()} />
}
```

```
P4 explicit after spread:  <section class="fixed"></section>
P4 explicit before spread: <section class="from-parent"></section>
P4 before, parent silent:  <section class="fixed"></section>
P4 merged className:       <section id="m" class="panel wide"></section>
```

Explicit **after** the spread = the component forces the value (parent cannot change it). Explicit
**before** the spread = a default the parent can override. If you want both values, take the prop out
with the pattern and merge it yourself.

**What I tried that did not work as I expected:**

```
P4 forgot children:        <section><h3>Lost?</h3></section>
P4 forgot, self-closing:   <section title="Kept">I am still here</section>
P4 rest is: { isOpen: true, songCount: 3 }
P4 unknown prop leaks:     <section songCount="3"><h3>Leak</h3>x</section>
   React warning: React does not recognize the `isOpen` prop on a DOM element. If you intentionally want it to appear in the DOM...
   React warning: React does not recognize the `songCount` prop on a DOM element. If you intentionally want it to appear in the ...
P4 key as a prop:          <span>key=undefined keys=label</span>
   React warning: ShowKey: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to ac...
P4 mutating props:         THROWS TypeError: Cannot assign to read only property 'title' of object '#<Object>'
P4 changing the variable:  <h3>QUIET</h3>
```

- **Forgot to take `children` out** (`({ title, ...rest })` then `<section {...rest}><h3>..</h3></section>`):
  `rest.children` is spread, but the `<h3>` written between the tags is *also* children and comes
  later, so it replaces it. The parent's text "I am still here?" just disappears, no warning. With a
  self-closing `<section {...rest} />` there is nothing to replace it, so it is rendered.
- **Unknown props leak through rest** onto the DOM: `songCount="3"` really appears in the HTML, the
  boolean `isOpen` is dropped, and React warns for both. This is why you take your own props out
  *before* spreading.
- **`key` is not a prop**: React removes it before the component runs; `props.key` is `undefined` and
  React 19 warns. If the component needs the id, pass it again under another name (`id={...}`).
- **Mutating props throws**: in development React freezes the props object, so `props.title = ...` is a
  `TypeError`. Reassigning my own destructured *variable* is fine, because it is a local copy (form 5).

### P5: props or children? The same component twice

```jsx
function SongCardSlots({ header, footer, children }) {
  return <div className="card"><header>{header}</header><main>{children}</main><footer>{footer}</footer></div>
}
function SongCardOpen({ children }) {
  return <div className="card">{children}</div>
}
```

```
P5 slots:    <div class="card"><header><b>Would?</b></header><main>Dirt, 1992</main><footer><small>3:27</small></footer></div>
P5 children: <div class="card"><header><b>Would?</b></header><main>Dirt, 1992</main><footer><small>3:27</small></footer></div>
P5 slots, no footer: <div class="card"><header><b>Rooster</b></header><main>no footer given</main><footer></footer></div>
P5 children, forgot the wrapper: <div class="card"><b>Rooster</b>no footer, no header tags</div>
```

Both can produce the same HTML. The difference is **who decides the structure**:

- **Named props (slots)**: the component owns the layout; the parent only fills holes. A missing slot
  still leaves a correct, empty `<footer>`. I would choose this when the component has a fixed design
  with several distinct areas (a card, a dialog with title/body/actions, a page layout) and I want every
  use to look the same. Props can also be passed in any order and are visible at the call site
  (`header=`).
- **Children only**: the parent owns everything inside; the component only adds the frame. Flexible,
  but every caller must repeat the inner structure, and a caller that forgets it gets broken markup
  (last line). I would choose this for wrappers that should not care what is inside: a `Card` border,
  a `Modal` overlay, a context provider, `<Panel>` from P4.

A rule I would use: one "main" content area → `children`; several *named* areas → props for the extra
areas, `children` for the main one (as `SongCardSlots` does).

### P6: defaults, `undefined` vs `null`

```jsx
function Badge({ tone = 'info', label = 'New' }) {
  return <span className={`badge badge-${tone}`}>{label}</span>
}
```

```
P6 nothing passed:    <span class="badge badge-info">New</span>
P6 tone={undefined}:  <span class="badge badge-info">New</span>
P6 tone={null}:       <span class="badge badge-null">New</span>
P6 label={null}:      <span class="badge badge-info"></span>
P6 label="" :         <span class="badge badge-info"></span>
P6 {...fromForm}:     <span class="badge badge-info">Saved</span>
P6 null, fixed with ?? undefined: <span class="badge badge-info">New</span>
P6 distinct default objects after two renders: 2
```

This is form 7 in a parameter. Not passing a prop and passing `undefined` are the same: the field is
`undefined`, the default fires. `null` is kept: on the screen that means a CSS class **`badge-null`**
(styling silently gone) and, for `label`, an **empty badge** (null renders nothing, P3). A spread
object with `tone: undefined` also triggers the default. Fix for data that uses `null`:
`tone ?? undefined` before passing it on. The last line shows that a default like
`options = { volume: 50 }` creates a **new object on every render**, which matters if it is used as a
`useEffect` dependency or passed to a memoized child.

In TypeScript (`ts/props.tsx`), `tone?: 'info' | 'warn' | null` with default `'info'` gives `tone` the
type `'info' | 'warn' | null`: the default removes `undefined` from the type, but not `null` (T4), so
the compiler made me write `tone ?? 'info'`:

```
P6 null:      <span class="badge badge-info">New</span>
```

### P7: types for children

From `ts/props.tsx`:

```tsx
// (a) by hand
type NoteProps = { children?: ReactNode }
// (b) helper: PropsWithChildren<P> = P & { children?: ReactNode | undefined }
type TrackProps = PropsWithChildren<{ no: number }>
// (c) every attribute of a real <button>, children included
type ButtonProps = ComponentProps<'button'> & { tone?: 'primary' | 'ghost' }
function Button({ tone = 'primary', type = 'button', children, ...rest }: ButtonProps) {
  return <button type={type} className={`btn btn-${tone}`} {...rest}>{children}</button>
}
```

```
P7a children?: ReactNode, given:   <p>Return the book</p>
P7a children?: ReactNode, missing: <p>(empty)</p>
P7b PropsWithChildren: <ol><li value="4">Would?</li></ol>
P7c ComponentProps<"button">: <button type="submit" class="btn btn-primary" disabled="" aria-label="save">Save</button>
```

What each **allows** and what the compiler **rejects** (real messages from `npm run errors`,
`experiments/ts-errors-props.tsx`):

| Code | Result |
|---|---|
| `<Title text="Dirt">extra content</Title>`, props type has no `children` | `error TS2322: Type '{ children: string; text: string; }' is not assignable to type 'IntrinsicAttributes & { text: string; }'.` |
| `<Box>{{ name: 'Dirt' }}</Box>` with `children?: ReactNode` | `error TS2353: Object literal may only specify known properties, and 'name' does not exist in type 'ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<...>'.` |
| `<Box>{() => 'hello'}</Box>` | `error TS2322: Type '() => string' is not assignable to type 'ReactNode'.` |
| `<Required />` with `children: ReactNode` (no `?`) | `error TS2741: Property 'children' is missing in type '{}' but required in type '{ children: ReactNode; }'.` |
| `<TrackRow>Would?</TrackRow>` with `PropsWithChildren<{ no: number }>` | `error TS2741: Property 'no' is missing in type '{ children: string; }' but required in type '{ no: number; }'.` |
| `<Button type="banana">` with `ComponentProps<'button'>` | `error TS2322: Type '"banana"' is not assignable to type '"button" \| "submit" \| "reset" \| undefined'.` |
| `<Button onClick="save()">` | `error TS2322: Type 'string' is not assignable to type 'MouseEventHandler<HTMLButtonElement>'.` |
| `<Panel title="Queue" isOpen />` with `ComponentProps<'section'>` | `error TS2322: Type '{ title: string; isOpen: true; }' is not assignable to type 'IntrinsicAttributes & { title: string; } & ClassAttributes<HTMLElement> & HTMLAttributes<HTMLElement>'.` |
| `<Repeat>not a function</Repeat>` with `children: (i: number) => ReactNode` | `error TS2747: 'Repeat' components don't accept text as child elements. Text in JSX has the type 'string', but the expected type of 'children' is '(i: number) => ReactNode'.` |

Summary:

- **`children?: ReactNode`**: I write it myself, so I decide optional (`?`) or required. `ReactNode` is
  everything React can render (P3's "works" rows): strings, numbers, elements, arrays, `null`,
  `undefined`, booleans. It rejects plain objects and functions, exactly the two things that crashed or
  rendered nothing in P3, so the type matches the runtime.
- **`PropsWithChildren<P>`**: shorter, but children is always **optional**; the other props are still
  checked.
- **`ComponentProps<'button'>`**: all real attributes of the element, with their real types (`type` is a
  union of three strings, `onClick` must be a handler). Combined with `...rest` and spread it gives a
  fully typed wrapper. It also catches the leaking `isOpen` that JS only warned about at runtime (P4).
- If children is a function (render prop), none of these fit; you type it as the function.

The JS side of P7 (`js/props.jsx`) shows the same mistakes *without* types: a number label renders,
a misspelled `lable` renders an empty button, and only the object child crashes, at runtime:

```
P7 label is a number:   <button type="submit">42</button>
P7 object as children:  THROWS Error: Objects are not valid as a React child (found: object with keys {text}). ...
P7 misspelled prop:     <button type="submit"></button>
```

---

## TypeScript topics (T1 to T5)

From `ts/types.ts`. Compile errors are from `experiments/ts-errors.txt`.

**T1: in a pattern, `{ a: string }` is a rename, not a type.** I wrote the wrong version in
`experiments/ts-errors.ts`:

```ts
function showSong({ title: string, seconds: number }) { return string + number }
```

```
error TS7031: Binding element 'string' implicitly has an 'any' type.
error TS7031: Binding element 'number' implicitly has an 'any' type.
```

The message does not say "rename", it says there is a *variable* called `string`. That is the proof:
the colon renamed `title` to a variable named `string`. The right way puts the type after the whole
pattern: `function showSong({ title, seconds }: { title: string; seconds: number })` → `T1: Would? (3:27)`.
Rename and type together: `({ title: songTitle }: { title: string })` → `T1 (rename + type): ROOSTER`.

**T2: tuple return types and `as const`.**

```ts
function splitDuration(seconds: number): [minutes: number, rest: string] { ... }
const [mins, secs] = splitDuration(375)          // number, string
function splitLoose(seconds: number) { return [Math.floor(seconds / 60), String(seconds % 60)] }
const [looseMins] = splitLoose(375)              // string | number | undefined
const strings = ['D', 'G'] as const              // readonly ['D', 'G']
const [low, high] = strings                      // 'D' and 'G', literal types
```

```
T2: 6 15
T2 (no tuple type): number
T2 (as const): D-G
T2 (as const return): 3 2
```

Without the return type, TypeScript infers an *array* `(string | number)[]`, so every destructured
position is `string | number | undefined`. A tuple type keeps one type per position. `as const` makes an
array literal a readonly tuple of **literal** types, which is why I could use `typeof low` in a template
literal type (`` `${typeof low}-${typeof high}` `` is the type `'D-G'`).

**T3: `noUncheckedIndexedAccess`.** With it on, `const [firstInQueue] = queue` for `queue: string[]`
has type `string | undefined`. Using it directly:

```
error TS18048: 'firstInQueue' is possibly 'undefined'.
```

Three fixes, all in the file: check it (`if (firstInQueue !== undefined)`), give it a default in the
pattern (`const [nextUp = 'nothing queued'] = ...` makes it `string`), or use a type that guarantees the
item (`type NonEmpty<T> = [T, ...T[]]`, then `const [top] = favourites` is `string`).

```
T3 (checked): NUTSHELL
T3 (default): NOTHING QUEUED
T3 (non-empty tuple): 6
```

**T4: optional fields and defaults.** With `type Profile = { name: string; city?: string; plays?: number | null }`:

| Pattern | Type of the variable |
|---|---|
| `const { city } = me` | `string \| undefined` |
| `const { city: town = 'Almaty' } = me` | `string` (default removes `undefined`) |
| `const { plays = 0 } = me` | `number \| null` (default does **not** remove `null`) |

```
T4: undefined Almaty null
error TS18047: 'plays' is possibly 'null'.
```

TypeScript models exactly the runtime rule from pitfall 2.

**T5: one compile error caused by destructuring.**

```ts
type Kui = { title: string; composer: string }
const adai: Kui = { title: 'Adai', composer: 'Kurmangazy' }
// @ts-expect-error  Property 'tempo' does not exist on type 'Kui'.
const { tempo } = adai
```

Without the comment the error is `error TS2339: Property 'tempo' does not exist on type 'Kui'.` (the same
error, for `band`, is E4 in `experiments/ts-errors.txt`). In JavaScript this line would quietly give
`undefined`; TypeScript refuses a pattern that asks for a field the type does not have. The line still
runs (`T5 (the error line still runs, tempo is): undefined`). The fix: put the field in the type as
optional and give it a default: `type KuiFixed = Kui & { tempo?: 'slow' | 'fast' }` and
`const { tempo: speed = 'fast' } = adai as KuiFixed` → `T5 (fixed): fast`. `@ts-expect-error` is
better than `@ts-ignore` because if the error ever goes away, the comment itself becomes an error.

---

## JavaScript vs TypeScript

Errors are the real messages from `experiments/ts-errors.txt` (E1–E11 are in `experiments/ts-errors.ts`).

| Form | Stays the same in TS | What you must add | Error when you get it wrong |
|---|---|---|---|
| 1 `[x, y] = f()` | the pattern | a tuple return type `: [number, number]` (otherwise you get a union array) | without it no error, but every item is `string \| number \| undefined` (T2) |
| 2 `[, second, ...rest]` | holes and rest | nothing for arrays; with a fixed tuple the compiler checks the length | `error TS2493: Tuple type '[string, number]' of length '2' has no element at index '2'.` |
| 3 `[a, b] = [b, a]` | the swap | `let` variables with compatible types | `error TS2322: Type 'number' is not assignable to type 'string'.` and `Type 'string' is not assignable to type 'number'.` |
| 4 `[a = 1] = []` | the default | nothing; the default removes `undefined` from the type | without a default (T3): `error TS18048: 'firstInQueue' is possibly 'undefined'.` |
| 5 `{ a, b } = t` | the pattern | a type on the object (usually inferred) | `error TS2339: Property 'band' does not exist on type 'Album'.` |
| 6 `{ a: alpha }` | the rename | the type goes **after** the pattern, never inside | `error TS7031: Binding element 'string' implicitly has an 'any' type.` |
| 7 `{ a = 1 }` | the default | the field must be optional (`a?:`) for the default to matter | no error at the pattern: the type widens to include the default; later: `error TS2322: Type '"todo" \| "done" \| "archived"' is not assignable to type '"todo" \| "done"'.` |
| 8 `{ a, ...rest }` | rest | nothing: rest is typed as the object minus the taken names (`Omit<T, 'a'>`) | `error TS2462: A rest element must be last in a destructuring pattern.` |
| 9 nested | the nested shape | the nested type | `error TS2339: Property 'city' does not exist on type '{ name: string; }'.` |
| 10 `{ [key]: v }` | the syntax | the key typed as `keyof T` | `error TS2537: Type '{ todo: string[]; done: string[]; }' has no matching index signature for type 'string'.` |
| 11 parameters | pattern + defaults | `: Options` after the pattern; `= {}` makes the argument optional | `error TS2322: Type '"twice"' is not assignable to type '"off" \| "one" \| undefined'.` / `error TS2554: Expected 1 arguments, but got 0.` |
| 12 loops | the loop | nothing for Maps; for `Object.entries` the key is always `string` | `error TS2322: Type 'string' is not assignable to type '"todo" \| "done"'.` |
| props (P1) | the pattern | a props type after the pattern | `error TS2322: Type 'string' is not assignable to type 'number'.` |
| children (P7) | `{children}` | `children?: ReactNode` or `PropsWithChildren` | `error TS2322: Type '{ children: string; text: string; }' is not assignable to type 'IntrinsicAttributes & { text: string; }'.` |

---

## Bonus 1: LaTeX

Bonus 1: LaTeX. The whole guide (forms, pitfalls, props and children, the TS topics and the table,
and the bonus sections) is in `latex/guide.tex`, and the compiled PDF is `latex/guide.pdf`.

- `guide.tex` is generated from this README by `latex/md2tex.py` so the two never disagree, then the
  `.tex` is compiled. The preamble (fonts, `listings` style, `longtable`/`booktabs` tables, `hyperref`
  contents) is hand-written in the script.
- Code uses the `listings` package with one style for JS/TS/JSX and a separate plain style for output;
  tables are `longtable` with `booktabs` rules; the contents page links to every section (`hyperref`).
- Commands I used (from the `latex/` folder):

```
python latex/md2tex.py README.md latex/guide.tex
cd latex
xelatex guide.tex
xelatex guide.tex     # second run for the table of contents and links
```

XeLaTeX (not pdfLaTeX) because the guide has Cyrillic (`'Адай'`) and other non-ASCII text; the fonts are
Cambria, Calibri and Consolas, which come with Windows. I used MiKTeX 25.12 (installed with
`winget install MiKTeX.MiKTeX`, packages installed on demand). The last run has **0 overfull boxes**
(`grep -c Overfull latex/guide.log` prints `0`); getting there needed three fixes in the converter:
table column widths that subtract the column padding, extra break points inside long inline code, and
inline-code spaces that may stretch a little. The two emoji from Bonus 2 (D1.3) are written as
`<thumbs-up>` and `<skin-tone>` in the PDF, because none of the fonts has them.

---

## Bonus 2: Depth

Bonus 2: Depth. Code in `bonus/`, all of it runs in `npm run all` (output at the end of `output.txt`),
and `bonus/type-level.tsx` is type-checked by `npm run check`.

### D1: what does an array pattern really call? (`bonus/iterables.mjs`)

I built an iterable that logs every call the engine makes:

```
D1.1 [a, b]: Them Bones | Dam That River
     calls: [Symbol.iterator](), next() -> Them Bones, next() -> Dam That River, return()
D1.1 [, , third]: z | calls: [Symbol.iterator](), next() -> x, next() -> y, next() -> z, return()
D1.1 [first, ...rest]: Adai [ 'Sary-Arka', 'Balbyrauyn' ] | calls: [Symbol.iterator](), next() -> Adai, next() -> Sary-Arka, next() -> Balbyrauyn, next() -> done
D1.1 more names than items: only one undefined undefined | calls: [Symbol.iterator](), next() -> only one, next() -> done
```

So an array pattern never reads `[0]` or `[1]`. It calls `value[Symbol.iterator]()`, then `next()` once
per element **including holes** (the `[, , third]` line calls `next()` three times), and when it is done
early it calls `return()` to close the iterator. With rest, or when the iterator runs out, it reads
until `done` and does **not** call `return()` (nothing to close). This is the spec's
`IteratorBindingInitialization` plus `IteratorClose`.

Consequences I tested:

```
     (generator finally block ran: it was closed after 3 values)
D1.2 three from an infinite generator: 1 2 3
D1.6 with a patched iterator: hijacked | restored: Would?
D1.5 array pattern on array-like: arrayLike is not iterable
D1.5 after Array.from: Dirt
D1.5 object pattern on an array: Facelift 3 Jar of Flies
```

- `const [t1, t2, t3] = trackNumbers()` on an **infinite** generator works: it pulls 3 values and the
  `return()` call runs the generator's `finally` block (printed *before* the console.log, because it
  happens during the destructuring).
- Replacing `Array.prototype[Symbol.iterator]` changes the result of `const [h] = ['Would?']` for
  **every** array. Proof that even real arrays go through the iterator.
- An "array-like" `{ 0: 'Dirt', 1: 'Facelift', length: 2 }` cannot be array-destructured (not iterable).
  The reverse works: an **object** pattern on an array, `{ 0: firstAlbum, length, [length - 1]: lastAlbum }`,
  because indexes are just property names; it even uses `length` from earlier in the same pattern.

Strings, Sets and Maps:

```
D1.3 [firstChar] of "👍🏽ok": 👍 | thumbs[0]: "\ud83d" | length: 6 | [...thumbs].length: 4
D1.3 hand + tone are two items: 👍 🏽 ( 1f44d 1f3fd )
D1.4 Set (duplicate removed): grunge kui [ 'metal' ]
D1.4 Map: Would? 41 | second entry: [ 'Rooster', 29 ]
D1.4 object pattern on a Map: 2 function
```

A string iterator works by **code point**: `[firstChar]` gives the whole thumbs-up, while `thumbs[0]`
gives half of a surrogate pair (`\ud83d`). But "one character" on screen can be **two** code points (the
emoji plus the skin-tone modifier `1f3fd`), so destructuring a string is still not "by visible letter".
A Set destructures its values in insertion order (duplicate `grunge` gone); a Map gives `[key, value]`
pairs, which nest with form 1. An *object* pattern on a Map sees only `size` and the methods, not the
entries.

Object patterns, through a Proxy that logs traps:

```
D1.7 object pattern: 1992 Dirt { band: 'Alice In Chains' }
     traps: get year, get name, ownKeys, get band
```

Named properties are read with `[[Get]]` in the order *written in the pattern* (year before name,
not object order). The rest element then calls `ownKeys` once to list the remaining keys and reads only
those not already taken. I expected rest to read all three again.

### D2: order of evaluation (`bonus/order.mjs`)

```
     computing default for v2
D2.1 given default-v2 | default function called 1 time(s)
D2.2 earlier variable in a default: 120 500
D2.2 object version: rain-when-i-die
D2.2 later variable in a default: ReferenceError - Cannot access 'y' before initialization
D2.3 a B | order: get a -> default a -> get b
D2.4 Dirt 1992 | order: key name -> get name -> key year -> get year
D2.5 two plain lines (broken swap): Rooster Rooster
D2.5 pattern swap: Rooster Would?
D2.5 [i, arr[i]] = [2, 99]: 2 [ 10, 20, 99 ]
D2.6 each call evaluates the default again: 1-Nutshell 2-Brother 9-Angry Chair
D2.7 Adai by Kurmangazy
D2.7 missing title: title is required
```

- Defaults are **lazy** (D2.1): the default function for `v1` was never called, because `v1` had a value.
- A default can use an **earlier** variable of the same pattern (`[bpm, beatMs = 60000 / bpm]`), but not a
  later one: `[x = y, y = 1]` is a ReferenceError because `y` is in its temporal dead zone. Patterns are
  processed strictly left to right, one element completely (get → default → bind) before the next (D2.3).
- Computed keys are evaluated just before their own property read, not all at the start (D2.4).
- D2.5 is my favourite: in `[i, arr[i]] = [2, 99]` the right side is built first, but the **targets**
  are evaluated left to right *during* assignment, so `arr[i]` already sees `i = 2`, and `arr[2]`
  changed, not `arr[0]`.
- Parameter defaults run on every call (D2.6), so `position = ++created` counts calls; a default can be a
  function that **throws**, which makes a "required" option (D2.7) without any `if`.

### D3: destructuring in other places (`bonus/places.mjs`)

```
D3.1 catch pattern: ENOENT open | ENOENT: no such file or directory
D3.1 throw undefined into a catch pattern: TypeError - Cannot destructure property 'message' of '.catch' as it is undefined.
D3.2 import { readFile as read }: function
D3.2 destructuring a namespace: would.mp3 .mp3
D3.2 const { platform } = await import(...): function
D3.3 for...in with [k1, k2]: o p (the first two letters of the key!)
D3.3 for...in with [k1, k2]: c l (the first two letters of the key!)
D3.3 for...of entries: opener Them Bones
D3.3 for...of entries: closer Would?
D3.4 [obj.a, obj.b] = [...]: { now: 'Nutshell', next: 'Brother' }
D3.4 object pattern into properties, with default: { Dirt: 5, Facelift: 3 }
D3.4 into array items: [ 1, 0, 7 ]
D3.4 setter called with 80
D3.5 [head, ...{ length }]: Adai 2
D3.6 array vs object return: 29 29
```

- `catch ({ code, syscall, message })` works because Node's errors are objects. But JavaScript can
  `throw` anything; `throw undefined` into a catch pattern throws a **new** TypeError from inside the
  catch clause. V8 names the source `'.catch'`, an internal name that leaks into the message.
- `import { readFile as read }` **looks** like destructuring but is not: it renames with `as`, has no
  defaults or nesting, and creates live bindings. A namespace object (`import * as path`) or a dynamic
  `await import()` *is* a normal object, and normal patterns work on it (with colon renames).
- `for...in` gives key **strings**, so `for (const [k1, k2] in setlist)` destructures the string
  `'opener'` into `'o'`, `'p'`. Legal and useless. `for...of Object.entries` is what you want.
- Targets do not have to be new variables: object properties, array items, even setters (the setter ran
  with 80), and a pattern can be nested inside a rest: `[head, ...{ length: len }]`.

### D4: TypeScript at the type level (`bonus/type-level.tsx`)

The same idea, taking types apart with `infer` in conditional types:

```ts
type First<T extends readonly unknown[]>  = T extends readonly [infer F, ...unknown[]] ? F : undefined
type Rest<T extends readonly unknown[]>   = T extends readonly [unknown, ...infer R] ? R : []
type Last<T extends readonly unknown[]>   = T extends readonly [...unknown[], infer L] ? L : undefined
type Second<T extends readonly unknown[]> = T extends readonly [unknown, infer S, ...unknown[]] ? S : undefined
type PropOf<T, K extends PropertyKey> = T extends { [P in K]: infer V } ? V : never
type PropsOf<C> = C extends (props: infer P) => unknown ? P : never
```

`[infer F, ...unknown[]]` is literally the pattern `[first, ...rest]` written in the type language,
`Second` is `[, second]`, `PropOf` is `{ a }`, and `Omit<T, K>` is `{ a, ...rest }`. Each claim is
checked by lines like `Expect<Equal<First<Track>, string>>`; if one is wrong, `npm run check` fails.
Something I learned: `First<string[]>` is `undefined`, because a plain array type has no fixed first
position for `infer` to match; only tuples do. `Parameters<typeof makePlaylist>` is a labelled tuple,
so I can destructure a real argument list typed by it. `PropsOf<typeof SongRow>` reads the props type
out of a component (React's `ComponentProps` does the same). A generic `List<T>` component infers `T`
from `items`, so the render callback's own pattern `({ name, year })` is typed without annotations:

```
D4.1 WOULD? 208 false
D4.3 Grunge [ true, [ 'Would?', 'Rooster' ] ] { name: 'Grunge', shuffle: true, count: 2 }
D4.4 <li>Rooster (375s)</li>
D4.5 <ul><li>Dirt (1992)</li><li>Facelift (1990)</li></ul>
D4.5 <p><em>nothing here</em></p>
```

### D5: readability and performance (`bonus/readability.mjs`)

**Too deep.** A five-level pattern that takes `name`, the first album and its first track in one
statement works on full data but throws on a user with an empty library:

```
D5.1 deep pattern: Asset Dirt Them Bones
D5.1 same pattern, empty library: Cannot read properties of undefined (reading 'name')
D5.2 refactored: Asset: Dirt / Them Bones | New user: no albums / -
```

The error does not even say which level was missing. The refactoring destructures **one level per
statement** where the value is used and uses `?.`/`??` for parts that may be missing. More lines, but
each one is readable and it handles the empty case.

**Too many renames.** `const { track_title: title, track_len_sec: seconds, album_ref: album, is_explicit: explicit } = apiTrack`
makes the reader map four left names to four right names. Better: convert once, at the edge of the
program, in a single `fromApi` function, and use normal names everywhere else.

**Performance**, a rough benchmark (5 million iterations each, Node 24, my laptop; numbers change a bit
between runs):

```
D5.4 index access p[0] + p[1]      16 ms  (sink 3)
D5.4 array pattern [a, b] = p      61 ms  (sink 3)
D5.4 property access o.x + o.y     46 ms  (sink 3)
D5.4 object pattern {x, y} = o     43 ms  (sink 3)
D5.4 array rest [a, ...r] = p     377 ms  (sink 2)
D5.4 object rest {x, ...r} = o    467 ms  (sink 3)
```

An object pattern costs the same as property reads (it *is* property reads). An array pattern was
about 4× slower than indexing, which fits D1: in principle it creates an iterator; V8 optimizes it a
lot, but not to zero. Rest is the expensive part (~20×), because it **allocates a new array or object**
every time. In normal UI code none of this matters (61 ms for 5 million is ~12 ns each), but I would not
put `{ x, ...r }` in a hot loop.

---

## Bonus 3: Real code

Bonus 3: Real code. Ten real cases from three sources: my Assignment 3 Task Manager, two libraries
installed in this project's `node_modules` (TypeScript 5.8.3 and esbuild 0.28.2), and the open-source
project shadcn/ui.

**1. `Assignment 3/src/App.tsx`, line 70** (Task Manager):

```tsx
const [state, dispatch] = useReducer(taskReducer, initialState)
```

Form 1. Without destructuring: `const reducer = useReducer(taskReducer, initialState); const state = reducer[0]; const dispatch = reducer[1]`.
This is why hooks return a tuple: I chose the names `state` and `dispatch`; with an object return I
would have to rename (form 6) every time I used two reducers in one component.

**2. `Assignment 3/src/App.tsx`, line 35:**

```tsx
function FilterBar({ filter, counts, dispatch }: FilterBarProps) {
```

React props: forms 11 + 5. `filter`, `counts`, `dispatch` are props, there is **no children** (the
buttons are generated inside from `FILTERS.map`). Without destructuring:
`function FilterBar(props: FilterBarProps) { const filter = props.filter; ... }`, or `props.counts[f]`
on every use.

**3. `Assignment 3/src/TaskRow.tsx`, line 5:**

```tsx
export default function TaskRow({ task, onNext, onDelete }: TaskRowProps) {
```

React props again: `task`, `onNext`, `onDelete` are props and there are **no children**; the parent
calls it self-closing (`<TaskRow key={t.id} task={t} ... />`, App.tsx 58–63). Note `key` there: it is
not in `TaskRowProps` and `TaskRow` never sees it (P4). Here I think destructuring only went half-way:
the body still writes `task.title` and `task.status`; `({ task: { title, status }, onNext, onDelete })`
would be shorter, but then the type would have to be written separately and the nested pattern makes
the signature long, so I would keep it as it is.

**4. `Assignment 3/src/taskReducer.ts`, line 36** (spread, not destructuring, for contrast):

```ts
return { ...state, tasks, past: [...state.past, state.tasks] }
```

Spread in an expression, the opposite of form 8: it builds a new object from the old one. `tasks` is
shorthand for `tasks: tasks`. The reducer never destructures `action` (`action.id`, `action.title`);
inside `switch (action.type)` that is the safer choice, because TypeScript narrows `action` itself in
each `case`.

**5. `node_modules/typescript/lib/typescript.js`, line 4872** (TypeScript 5.8.3, parsing a version string):

```js
const match = versionRegExp.exec(text);
if (!match) return void 0;
const [, major, minor = "0", patch = "0", prerelease = "", build2 = ""] = match;
```

Forms 2 and 4 together. The hole skips `match[0]`, the full matched text; the defaults handle optional
regex groups, which are `undefined` when they did not match (so the default fires, as in pitfall 2's
rule). Without destructuring:
`const major = match[1]; const minor = match[2] === undefined ? "0" : match[2]; ...` five times. This is
the best case for destructuring I found: short, and the defaults document the format.

**6. `node_modules/esbuild/lib/main.js`, line 2093** (esbuild 0.28.2):

```js
let [major, minor] = process.versions.node.split(".");
if (+major < 12 || +major === 12 && +minor < 17 || +major === 13 && +minor < 13) {
```

Form 1 on the array from `split`. Without: `const parts = ...split("."); const major = parts[0]; const minor = parts[1]`.
The values are strings, so the code converts them with `+major` at every use. It is `let` although
never reassigned (generated code).

**7. `node_modules/esbuild/lib/main.js`, line 2394:**

```js
let { port1: mainPort, port2: workerPort } = new worker_threads2.MessageChannel();
```

Form 6. `port1`/`port2` are Node's names; the renames say which end is which in this program. Without:
`const channel = new MessageChannel(); const mainPort = channel.port1; const workerPort = channel.port2`.
Good use of renaming: the new names carry information the old ones did not.

**8. `node_modules/typescript/lib/typescript.js`, lines 17639–17640** (a case I think is worse):

```js
const { line: startLine } = getLineAndCharacterOfPosition(sourceFile, node.body.pos);
const { line: endLine } = getLineAndCharacterOfPosition(sourceFile, node.body.end);
```

Form 6, taking **one** property and renaming it. Without destructuring:

```js
const startLine = getLineAndCharacterOfPosition(sourceFile, node.body.pos).line;
const endLine = getLineAndCharacterOfPosition(sourceFile, node.body.end).line;
```

Same length, but the variable name comes first and the source property is at the end where you read
it naturally; with the pattern you have to read `line: startLine` "backwards" (form 6's trap). For a
single property I find `.line` clearer.

**9. shadcn/ui, `apps/v4/registry/new-york-v4/ui/button.tsx`, lines 40–49 and 53–59**
(https://github.com/shadcn-ui/ui, React props):

```tsx
function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"
  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}
```

Almost every topic of P4, P6 and P7 in one function. Props it takes out: `className` (to merge, like my
`MergedPanel`), `variant`, `size`, `asChild` (all with form 7 defaults). **Children** is never named: it
is inside `...props` (because `ComponentProps<"button">` includes `children`) and reaches the element
through `{...props}`, which works only because the tag is self-closing (my P4 "forgot, self-closing"
case). The spread is **last**, so a caller can override `data-slot`, but not `className`, because
`className` was taken out of `props`. Without destructuring the body would be `props.variant ?? "default"`
etc., and a `delete` or `Omit` to avoid passing `asChild` to the DOM.

**10. `node_modules/esbuild/install.js`, line 141:**

```js
const { npm_config_user_agent } = process.env;
```

Form 5 on `process.env`. Without: `const npm_config_user_agent = process.env.npm_config_user_agent`. The
only gain is not writing the long name twice; the variable keeps the environment-variable spelling.

---

## Bonus 4: Git repository

Bonus 4: Git repository, https://github.com/s1mpl3guy/Assignment-4

The repository has a `.gitignore` (from the starter) that leaves out `node_modules`, and the project
runs after `git clone`, `npm install`, `npm run all`. The history shows the work in steps (`git log`).

---

## My own log

Real things that went wrong or surprised me while doing this, in the order they happened.

1. **`npm install` printed a warning I had never seen:**
   `npm warn install-scripts   esbuild@0.28.2 (postinstall: node install.js)` and
   `Run 'npm install-scripts ls' to review, or 'npm install-scripts approve <pkg>' to allow.`
   npm 11 no longer runs install scripts of dependencies by default. I expected `tsx` (which uses esbuild)
   to be broken, but `npm run all` worked anyway, because esbuild finds its platform binary in the
   `@esbuild/win32-x64` package without the postinstall step. (Funny detail: that `install.js` is where
   I found real case 10.)

2. **The error messages are not always "Cannot destructure".** The handout's troubleshooting table says
   `Cannot destructure property 'a' of 'undefined'`, and pitfall 1 gave exactly that kind of message:
   `Cannot destructure property 'year' of 'library.find(...)' as it is undefined.` But the **nested**
   case in form 9 and a missing `= {}` in form 11 gave
   `Cannot read properties of undefined (reading 'engineer')` and
   `Cannot read properties of undefined (reading 'shuffle')`. Same mistake, different message, so I can't
   search for one text to find all of them. And in a `catch` pattern V8 even calls the value `'.catch'`.

3. **Wrong guess: a default outside a union type.** I wrote a comment in `ts/objects.ts` saying "the
   default must fit the type of status". Then I tested `const { status = 'archived' } = t` where status
   is `'todo' | 'done'`. **No error.** The variable's type simply widened to
   `"todo" | "done" | "archived"`, and the error only came one line later when I assigned it:
   `error TS2322: Type '"todo" | "done" | "archived"' is not assignable to type '"todo" | "done"'.`
   I fixed the comment.

4. **Wrong guess: the computed-key error.** I expected `const { [key]: list } = obj` with `key: string` to
   give "implicitly has an 'any' type". The real error was
   `error TS2537: Type '{ todo: string[]; done: string[]; }' has no matching index signature for type 'string'.`
   The fix (typing the key as `keyof`) was the same, but my comment was wrong and I changed it.

5. **T1's error does not say "rename".** I expected TypeScript to say something like "did you mean a
   type?" for `({ title: string, seconds: number })`. It said
   `Binding element 'string' implicitly has an 'any' type.` It took me a moment to see that this *is*
   the explanation: `string` is now a variable name.

6. **P4: the forgotten children disappeared instead of appearing.** I wrote a component that forgot to
   take `children` out of `rest`, and my comment said "the spread still puts children on `<section>`".
   The output was `<section><h3>Lost?</h3></section>`: the text was gone, with no warning. The `<h3>`
   written between the tags is also `children` and comes after the spread, so it wins. With a self-closing
   tag the children did appear. I changed the comment and added the second case.

7. **My own helper printed a wrong prop name.** To get React's warnings into `output.txt` I replaced
   `console.error` and filled the `%s` placeholders myself. The first version printed
   ``React does not recognize the `songcount` prop`` (lowercase), and I almost wrote in the guide that
   React lowercases the name. It was a bug in my placeholder counting (it used the wrong argument).
   With Node's `util.format` the real message is ``the `songCount` prop``. Lesson: check the tool before
   believing its output.

8. **`Hello {'Asset'}!` is three children, not one.** I expected text with an expression inside to be
   one string; `CountChildren` printed `array of 3`.

9. **`{0 && ...}` printed `0`.** I knew this bug from a tutorial, but seeing `<div>[0]</div>` in my own
   output was clearer than any explanation: `&&` returns its left side when it is falsy, and `0` is a
   number, which React renders.

10. **The Proxy experiment (D1.7) showed `ownKeys` in the middle.** I expected rest to read every
    property again. The trap log was `get year, get name, ownKeys, get band`: rest lists the keys once
    and only reads the ones not already taken.

11. **The benchmark changed between runs** (index access 12 ms in one run, 16 ms in the next), so I only
    trust the big differences: object patterns ≈ property access, array patterns a few times slower,
    rest much slower because it allocates.
