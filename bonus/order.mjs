// Asset Gaineshev, 2025502186
// Bonus 2, direction 2: the order of evaluation. Run with `node bonus/order.mjs`.

// D2.1 A default is LAZY: it is computed only when the value is undefined.
let calls = 0
function expensiveDefault(label) {
  calls++
  console.log(`     computing default for ${label}`)
  return `default-${label}`
}
const [v1 = expensiveDefault('v1'), v2 = expensiveDefault('v2')] = ['given', undefined]
console.log('D2.1', v1, v2, '| default function called', calls, 'time(s)')

// D2.2 A default can use an EARLIER variable of the same pattern...
const [bpm, beatMs = 60000 / bpm] = [120]
console.log('D2.2 earlier variable in a default:', bpm, beatMs)
const { title, slug = title.toLowerCase().replaceAll(' ', '-') } = { title: 'Rain When I Die' }
console.log('D2.2 object version:', slug)
// ...but not a LATER one: it is still in the temporal dead zone.
try {
  eval('const [x = y, y = 1] = []')
} catch (error) {
  console.log('D2.2 later variable in a default:', error.constructor.name, '-', error.message)
}

// D2.3 Left to right, one element at a time: get, then default, then the next element.
// Getters with side effects show the interleaving.
const order = []
const source = {
  get a() { order.push('get a'); return undefined },
  get b() { order.push('get b'); return 'B' },
}
const def = (label) => { order.push(`default ${label}`); return label }
const { a = def('a'), b = def('b') } = source
console.log('D2.3', a, b, '| order:', order.join(' -> '))

// D2.4 A computed key is evaluated before the property is read; keys run left to right too.
const keyOrder = []
const key = (k) => { keyOrder.push(`key ${k}`); return k }
const album = {
  get name() { keyOrder.push('get name'); return 'Dirt' },
  get year() { keyOrder.push('get year'); return 1992 },
}
const { [key('name')]: n, [key('year')]: y } = album
console.log('D2.4', n, y, '| order:', keyOrder.join(' -> '))

// D2.5 Swap and the right side: the right array is built COMPLETELY before any assignment.
// So [a, b] = [b, a] works; doing it as two plain lines does not.
let first = 'Would?'
let second = 'Rooster'
first = second
second = first
console.log('D2.5 two plain lines (broken swap):', first, second)
let p1 = 'Would?'
let p2 = 'Rooster'
;[p1, p2] = [p2, p1]
console.log('D2.5 pattern swap:', p1, p2)
// But targets are assigned left to right, so a target that depends on an earlier one sees the NEW value:
const arr = [10, 20, 30]
let i = 0
;[i, arr[i]] = [2, 99] // i becomes 2 first, THEN arr[i] means arr[2]
console.log('D2.5 [i, arr[i]] = [2, 99]:', i, arr)

// D2.6 Parameter defaults: evaluated on every call, in order, and can see earlier parameters.
let created = 0
function addTrack(title, { position = ++created, slug = `${position}-${title}` } = {}) {
  return slug
}
console.log('D2.6 each call evaluates the default again:', addTrack('Nutshell'), addTrack('Brother'), addTrack('Angry Chair', { position: 9 }))

// D2.7 A throwing default only throws when it is needed (a "required" check).
const required = (name) => { throw new Error(`${name} is required`) }
function makeKui({ title = required('title'), composer = 'unknown' } = {}) {
  return `${title} by ${composer}`
}
console.log('D2.7', makeKui({ title: 'Adai', composer: 'Kurmangazy' }))
try {
  makeKui({ composer: 'Dina Nurpeisova' })
} catch (error) {
  console.log('D2.7 missing title:', error.message)
}
