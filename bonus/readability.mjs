// Asset Gaineshev, 2025502186
// Bonus 2, direction 5: when destructuring makes code worse, and what it costs.
// Run with `node bonus/readability.mjs`.

const response = {
  data: {
    user: { profile: { name: 'Asset', city: 'Almaty' }, library: { albums: [{ name: 'Dirt', tracks: ['Them Bones'] }] } },
  },
  meta: { page: 1 },
}

// D5.1 Too deep: one statement, five levels, and one missing level throws.
const {
  data: {
    user: {
      profile: { name: userName },
      library: {
        albums: [{ name: firstAlbum, tracks: [openingTrack] }],
      },
    },
  },
} = response
console.log('D5.1 deep pattern:', userName, firstAlbum, openingTrack)
const emptyLibrary = { data: { user: { profile: { name: 'New user' }, library: { albums: [] } } } }
try {
  const { data: { user: { library: { albums: [{ name }] } } } } = emptyLibrary
  console.log(name)
} catch (error) {
  console.log('D5.1 same pattern, empty library:', error.message)
}

// D5.2 Refactor: destructure one level per step, at the place where each value is used,
// and use ?. for parts that may be missing.
function describeUser(res) {
  const { user } = res.data
  const { name } = user.profile
  const firstAlbum = user.library.albums[0]
  return `${name}: ${firstAlbum?.name ?? 'no albums'} / ${firstAlbum?.tracks[0] ?? '-'}`
}
console.log('D5.2 refactored:', describeUser(response), '|', describeUser(emptyLibrary))

// D5.3 Too many renames: the reader has to map every left name to a right name.
const apiTrack = { track_title: 'Would?', track_len_sec: 207, album_ref: 'Dirt', is_explicit: false }
const { track_title: title, track_len_sec: seconds, album_ref: album, is_explicit: explicit } = apiTrack
console.log('D5.3 four renames:', title, seconds, album, explicit)
// Refactor: convert once at the edge of the program, in ONE function, then use normal names everywhere.
const fromApi = ({ track_title, track_len_sec, album_ref, is_explicit }) => ({
  title: track_title,
  seconds: track_len_sec,
  album: album_ref,
  explicit: is_explicit,
})
console.log('D5.3 converted once:', fromApi(apiTrack))

// D5.4 Performance: a quick (and rough) benchmark. Array patterns go through the iterator
// protocol in the spec, object patterns are plain property reads.
function bench(label, fn) {
  const N = 5_000_000
  let sink = 0
  fn(10) // warm up
  const start = process.hrtime.bigint()
  for (let i = 0; i < N; i++) sink += fn(i)
  const ms = Number(process.hrtime.bigint() - start) / 1e6
  console.log(`D5.4 ${label.padEnd(26)} ${ms.toFixed(0).padStart(5)} ms  (sink ${sink % 7})`)
}
const pair = [3, 4]
const obj = { x: 3, y: 4 }
bench('index access p[0] + p[1]', (i) => pair[0] + pair[1] + i)
bench('array pattern [a, b] = p', (i) => { const [a, b] = pair; return a + b + i })
bench('property access o.x + o.y', (i) => obj.x + obj.y + i)
bench('object pattern {x, y} = o', (i) => { const { x, y } = obj; return x + y + i })
bench('array rest [a, ...r] = p', (i) => { const [a, ...r] = pair; return a + r.length + i })
bench('object rest {x, ...r} = o', (i) => { const { x, ...r } = obj; return x + r.y + i })
