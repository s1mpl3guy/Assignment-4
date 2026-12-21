// Asset Gaineshev, 2025502186
// Props and children in plain JavaScript (JSX). Run with `npx tsx js/props.jsx`.
import { Children, createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { format } from 'node:util'

// Helper: render, and also catch what React prints to console.error (warnings go to stderr,
// and I want them in output.txt too), or the error it throws.
function show(label, element) {
  const original = console.error
  const warnings = []
  console.error = (...args) => warnings.push(format(...args).split('\n')[0])
  try {
    console.log(label, renderToStaticMarkup(element))
  } catch (error) {
    console.log(label, 'THROWS', error.constructor.name + ':', error.message.split('\n')[0])
  } finally {
    console.error = original
  }
  for (const w of warnings) console.log('   React warning:', w.length > 110 ? w.slice(0, 110) + '...' : w)
}

// Worked example: props is ONE object; the parameter pattern takes it apart.
// These two components are the same thing written two ways.
function CardA(props) {
  return <section><h2>{props.title}</h2>{props.children}</section>
}
function CardB({ title, children }) {
  return <section><h2>{title}</h2>{children}</section>
}
console.log('A:', renderToStaticMarkup(<CardA title="Hi">text</CardA>))
console.log('B:', renderToStaticMarkup(<CardB title="Hi">text</CardB>))
// A: <section><h2>Hi</h2>text</section>
// B: <section><h2>Hi</h2>text</section>

// ---------------------------------------------------------------------------------------
// P1: props is one object. JSX attributes become the fields of that object.
console.log('\n--- P1')
function AlbumCardRaw(props) {
  console.log('P1 props object:', props) // what React really passes in
  return <article><h3>{props.name}</h3><p>{props.band}, {props.year}</p></article>
}
function AlbumCard({ name, band, year }) {
  // form 11 (pattern in a parameter) using form 5 (properties by name)
  return <article><h3>{name}</h3><p>{band}, {year}</p></article>
}
show('P1 raw:    ', <AlbumCardRaw name="Dirt" band="Alice In Chains" year={1992} />)
show('P1 pattern:', <AlbumCard name="Dirt" band="Alice In Chains" year={1992} />)
// JSX is only a function call. This is the same element without JSX:
show('P1 createElement:', createElement(AlbumCard, { name: 'Dirt', band: 'Alice In Chains', year: 1992 }))
// The string "1992" and the number {1992} are different props:
function TypeOfYear({ year }) {
  return <span>{typeof year}</span>
}
show('P1 year="1992" vs {1992}:', <>{<TypeOfYear year="1992" />}{<TypeOfYear year={1992} />}</>)

// ---------------------------------------------------------------------------------------
// P2: children is only a prop.
console.log('\n--- P2')
function Note({ children }) {
  return <p className="note">{children}</p>
}
show('P2 between tags:  ', <Note>Buy new dombyra strings</Note>)
show('P2 children prop: ', <Note children="Buy new dombyra strings" />)
show('P2 createElement: ', createElement(Note, null, 'Buy new dombyra strings'))
// Both at the same time: the content between the tags wins over the attribute.
show('P2 both (tags win):', <Note children="from the attribute">from between the tags</Note>)
// Several children between tags become an ARRAY in props.children.
function CountChildren({ children }) {
  return <span>{Array.isArray(children) ? `array of ${children.length}` : typeof children}</span>
}
show('P2 one child:      ', <CountChildren>only</CountChildren>)
show('P2 three children: ', <CountChildren><b>a</b><b>b</b><b>c</b></CountChildren>)
show('P2 text + {var}:   ', <CountChildren>Hello {'Asset'}!</CountChildren>)

// ---------------------------------------------------------------------------------------
// P3: what children can be.
console.log('\n--- P3')
function Box({ children }) {
  return <div>[{children}]</div>
}
show('P3 string:          ', <Box>Would?</Box>)
show('P3 number:          ', <Box>{207}</Box>)
show('P3 zero:            ', <Box>{0}</Box>)
show('P3 NaN:             ', <Box>{NaN}</Box>)
show('P3 one element:     ', <Box><em>Rooster</em></Box>)
show('P3 several elements:', <Box><em>Nutshell</em><em>Brother</em></Box>)
show('P3 array with keys: ', <Box>{['Adai', 'Sary-Arka'].map((k) => <i key={k}>{k}</i>)}</Box>)
show('P3 array no keys:   ', <Box>{['Adai', 'Sary-Arka'].map((k) => <i>{k}</i>)}</Box>)
show('P3 undefined:       ', <Box>{undefined}</Box>)
show('P3 null:            ', <Box>{null}</Box>)
show('P3 false:           ', <Box>{false}</Box>)
show('P3 true:            ', <Box>{true}</Box>)
show('P3 empty string:    ', <Box>{''}</Box>)
show('P3 nothing at all:  ', <Box />)
show('P3 a function:      ', <Box>{() => 'hello'}</Box>)
show('P3 an object:       ', <Box>{{ name: 'Dirt' }}</Box>)
show('P3 a Date:          ', <Box>{new Date(0)}</Box>)
// The common bug with &&: a count of 0 is rendered, false is not.
const unread = 0
show('P3 {unread && ...}: ', <Box>{unread && <b>{unread} new</b>}</Box>)
show('P3 {unread > 0 && }:', <Box>{unread > 0 && <b>{unread} new</b>}</Box>)
// A function IS fine when the component calls it (a "render prop" through children).
function Repeat({ times, children }) {
  return <ol>{Array.from({ length: times }, (_, i) => children(i))}</ol>
}
show('P3 function, called:', <Repeat times={3}>{(i) => <li key={i}>take {i + 1}</li>}</Repeat>)
// React.Children treats the shapes evenly (counts, ignores null/false/undefined in toArray):
console.log('P3 Children.count of [a, null, false, b]:', Children.count(['a', null, false, 'b']))
console.log('P3 Children.toArray length of [a, null, false, b]:', Children.toArray(['a', null, false, 'b']).length)

// ---------------------------------------------------------------------------------------
// P4: separating children from the other props, and spreading the rest onto a DOM element.
console.log('\n--- P4')
function Panel({ title, children, ...rest }) {
  console.log('P4 rest is:', rest)
  return (
    <section {...rest}>
      <h3>{title}</h3>
      {children}
    </section>
  )
}
show('P4 rest onto section:', <Panel title="Queue" id="queue" className="panel" aria-label="Song queue">Nutshell</Panel>)
// Order decides who wins. Explicit AFTER the spread wins; explicit BEFORE the spread loses.
function ExplicitLast(props) {
  return <section {...props} className="fixed" />
}
function ExplicitFirst(props) {
  return <section className="fixed" {...props} />
}
show('P4 explicit after spread: ', <ExplicitLast className="from-parent" />)
show('P4 explicit before spread:', <ExplicitFirst className="from-parent" />)
show('P4 before, parent silent: ', <ExplicitFirst />)
// Merging instead of overwriting: take className out with the pattern and combine it.
function MergedPanel({ className = '', ...rest }) {
  return <section {...rest} className={`panel ${className}`.trim()} />
}
show('P4 merged className:      ', <MergedPanel className="wide" id="m" />)
// If I forget to take children out, rest.children goes into the spread. With JSX content
// between the tags, that content REPLACES rest.children, so the parent's text silently disappears:
function ForgotChildren({ title, ...rest }) {
  return <section {...rest}><h3>{title}</h3></section>
}
show('P4 forgot children:       ', <ForgotChildren title="Lost?">I am still here?</ForgotChildren>)
// With a self-closing tag there is no JSX content, so the spread children are rendered:
function ForgotChildrenSelfClosing({ title, ...rest }) {
  return <section title={title} {...rest} />
}
show('P4 forgot, self-closing:  ', <ForgotChildrenSelfClosing title="Kept">I am still here</ForgotChildrenSelfClosing>)
// A non-DOM prop leaking through rest reaches the DOM element:
show('P4 unknown prop leaks:    ', <Panel title="Leak" isOpen={true} songCount={3}>x</Panel>)
// key is not a prop: React takes it out before the component sees props.
function ShowKey(props) {
  return <span>{`key=${String(props.key)} keys=${Object.keys(props).join(',')}`}</span>
}
show('P4 key as a prop:         ', <ShowKey key="k1" label="a" />)
// A component that changes its props: the props object is frozen in development.
function Mutator(props) {
  props.title = props.title.toUpperCase()
  return <h3>{props.title}</h3>
}
show('P4 mutating props:        ', <Mutator title="quiet" />)
// Changing my own destructured variable is fine: it is a local copy of the value.
function LocalCopy({ title }) {
  title = title.toUpperCase()
  return <h3>{title}</h3>
}
show('P4 changing the variable: ', <LocalCopy title="quiet" />)

// ---------------------------------------------------------------------------------------
// P5: props or children? The same "song card" built twice.
console.log('\n--- P5')
// Version A: named slots as props. The component decides WHERE each part goes.
function SongCardSlots({ header, footer, children }) {
  return (
    <div className="card">
      <header>{header}</header>
      <main>{children}</main>
      <footer>{footer}</footer>
    </div>
  )
}
// Version B: children only. The parent decides everything inside.
function SongCardOpen({ children }) {
  return <div className="card">{children}</div>
}
show('P5 slots:   ', <SongCardSlots header={<b>Would?</b>} footer={<small>3:27</small>}>Dirt, 1992</SongCardSlots>)
show('P5 children:', <SongCardOpen><header><b>Would?</b></header><main>Dirt, 1992</main><footer><small>3:27</small></footer></SongCardOpen>)
// Slots keep the layout fixed even if the parent passes them in another order or leaves one out:
show('P5 slots, no footer:', <SongCardSlots header={<b>Rooster</b>}>no footer given</SongCardSlots>)
show('P5 children, forgot the wrapper:', <SongCardOpen><b>Rooster</b>no footer, no header tags</SongCardOpen>)

// ---------------------------------------------------------------------------------------
// P6: defaults with form 7. undefined triggers the default, null does not.
console.log('\n--- P6')
function Badge({ tone = 'info', label = 'New' }) {
  return <span className={`badge badge-${tone}`}>{label}</span>
}
show('P6 nothing passed:   ', <Badge />)
show('P6 tone={undefined}: ', <Badge tone={undefined} />)
show('P6 tone={null}:      ', <Badge tone={null} />)
show('P6 label={null}:     ', <Badge label={null} />)
show('P6 label="" :        ', <Badge label="" />)
// A spread object with an undefined field also triggers the default:
const fromForm = { tone: undefined, label: 'Saved' }
show('P6 {...fromForm}:    ', <Badge {...fromForm} />)
// Fixing null at the source with ??:
function SafeBadge({ tone, label }) {
  return <Badge tone={tone ?? undefined} label={label ?? undefined} />
}
show('P6 null, fixed with ?? undefined:', <SafeBadge tone={null} label={null} />)
// The default is evaluated on EVERY render, so an object default is a NEW object each time.
const seen = new Set()
function Defaulted({ options = { volume: 50 } }) {
  seen.add(options)
  return <span>{options.volume}</span>
}
renderToStaticMarkup(<><Defaulted /><Defaulted /></>)
console.log('P6 distinct default objects after two renders:', seen.size)

// ---------------------------------------------------------------------------------------
// P7 (JavaScript side): with no types, nothing stops a wrong prop before the code runs.
// The mistakes below are only found at runtime (or never). ts/props.tsx shows the compiler
// rejecting the same three calls.
console.log('\n--- P7 (JS, no types)')
function SubmitButton({ label, onPress, children }) {
  return <button type="submit" onClick={onPress}>{label}{children}</button>
}
show('P7 label is a number:  ', <SubmitButton label={42} />)
show('P7 object as children: ', <SubmitButton label="Save">{{ text: 'oops' }}</SubmitButton>)
show('P7 misspelled prop:    ', <SubmitButton lable="Save" />)
