// Asset Gaineshev, 2025502186
// Props and children in TypeScript. Run with `npx tsx ts/props.tsx`.
import type { ComponentProps, PropsWithChildren, ReactElement, ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

type CardProps = { title: string; children?: ReactNode }

// Worked example: the type goes after the whole pattern, and children is in the type too.
function Card({ title, children }: CardProps) {
  return <section><h2>{title}</h2>{children}</section>
}
console.log(renderToStaticMarkup(<Card title="Hi">text</Card>))
// <section><h2>Hi</h2>text</section>

const show = (label: string, el: ReactElement) => console.log(label, renderToStaticMarkup(el))

// P1: one object. The type describes the WHOLE object; the pattern takes it apart.
type AlbumCardProps = { name: string; band: string; year: number }
function AlbumCardRaw(props: AlbumCardProps) {
  return <article><h3>{props.name}</h3><p>{props.band}, {props.year}</p></article>
}
function AlbumCard({ name, band, year }: AlbumCardProps) {
  return <article><h3>{name}</h3><p>{band}, {year}</p></article>
}
show('P1 raw:    ', <AlbumCardRaw name="Dirt" band="Alice In Chains" year={1992} />)
show('P1 pattern:', <AlbumCard name="Dirt" band="Alice In Chains" year={1992} />)
// <AlbumCard year="1992" ... /> is now a compile error (string is not number), see experiments.

// P2: children is only a prop, so it is typed like any other prop.
function Note({ children }: { children: string }) {
  return <p className="note">{children}</p>
}
show('P2 between tags: ', <Note>Buy new dombyra strings</Note>)
show('P2 children prop:', <Note children="Buy new dombyra strings" />)

// P3: what children can be. ReactNode is the type of "anything React can render".
function Box({ children }: { children?: ReactNode }) {
  return <div>[{children}]</div>
}
const shapes: Array<[string, ReactNode]> = [
  ['string', 'Would?'],
  ['number', 207],
  ['element', <em key="e">Rooster</em>],
  ['array', [<em key="a">Nutshell</em>, <em key="b">Brother</em>]],
  ['undefined', undefined],
  ['null', null],
  ['false', false],
]
for (const [label, node] of shapes) show(`P3 ${label.padEnd(9)}:`, <Box>{node}</Box>)
// A function is NOT a ReactNode, so the type has to say that children is a function.
function Repeat({ times, children }: { times: number; children: (i: number) => ReactNode }) {
  return <ol>{Array.from({ length: times }, (_, i) => children(i))}</ol>
}
show('P3 function child:', <Repeat times={2}>{(i) => <li key={i}>take {i + 1}</li>}</Repeat>)

// P4: children and rest. ComponentProps<'section'> gives every attribute a <section> accepts.
type PanelProps = { title: string } & ComponentProps<'section'>
function Panel({ title, children, ...rest }: PanelProps) {
  // rest: everything from ComponentProps<'section'> except title (mine) and children
  return <section {...rest}><h3>{title}</h3>{children}</section>
}
show('P4 rest onto section:', <Panel title="Queue" id="queue" aria-label="Song queue">Nutshell</Panel>)
function ExplicitLast(props: ComponentProps<'section'>) {
  return <section {...props} className="fixed" />
}
function ExplicitFirst(props: ComponentProps<'section'>) {
  return <section className="fixed" {...props} />
}
show('P4 explicit after spread: ', <ExplicitLast className="from-parent" />)
show('P4 explicit before spread:', <ExplicitFirst className="from-parent" />)
// <Panel title="x" isOpen /> is a compile error in TS (isOpen is not a section attribute),
// while the JS version only warned at runtime.

// P5: slots vs children, typed. Slots are ReactNode props with names.
type SlotCardProps = { header: ReactNode; footer?: ReactNode; children: ReactNode }
function SongCardSlots({ header, footer, children }: SlotCardProps) {
  return <div className="card"><header>{header}</header><main>{children}</main><footer>{footer}</footer></div>
}
function SongCardOpen({ children }: PropsWithChildren) {
  return <div className="card">{children}</div>
}
show('P5 slots:   ', <SongCardSlots header={<b>Would?</b>} footer={<small>3:27</small>}>Dirt, 1992</SongCardSlots>)
show('P5 children:', <SongCardOpen><header><b>Would?</b></header><main>Dirt, 1992</main></SongCardOpen>)

// P6: defaults. An optional prop with a default is never undefined inside.
type BadgeProps = { tone?: 'info' | 'warn' | null; label?: ReactNode }
function Badge({ tone = 'info', label = 'New' }: BadgeProps) {
  // tone: 'info' | 'warn' | null  (the default removed undefined, but null stays: T4)
  return <span className={`badge badge-${tone ?? 'info'}`}>{label}</span>
}
show('P6 nothing:  ', <Badge />)
show('P6 undefined:', <Badge tone={undefined} />)
show('P6 null:     ', <Badge tone={null} />)

// P7: the three ways to type children.
// (a) children?: ReactNode   - written by hand, I choose optional or required.
type NoteProps = { children?: ReactNode }
function Optional({ children }: NoteProps) {
  return <p>{children ?? '(empty)'}</p>
}
show('P7a children?: ReactNode, given:  ', <Optional>Return the book</Optional>)
show('P7a children?: ReactNode, missing:', <Optional />)
// (b) PropsWithChildren<P> = P & { children?: ReactNode | undefined }
type TrackProps = PropsWithChildren<{ no: number }>
function TrackRow({ no, children }: TrackProps) {
  return <li value={no}>{children}</li>
}
show('P7b PropsWithChildren:', <ol><TrackRow no={4}>Would?</TrackRow></ol>)
// (c) ComponentProps<'button'>: every real <button> attribute, typed, including children.
type ButtonProps = ComponentProps<'button'> & { tone?: 'primary' | 'ghost' }
function Button({ tone = 'primary', type = 'button', children, ...rest }: ButtonProps) {
  return <button type={type} className={`btn btn-${tone}`} {...rest}>{children}</button>
}
show('P7c ComponentProps<"button">:', <Button type="submit" disabled aria-label="save">Save</Button>)
// What each one REJECTS is in experiments/ts-errors-props.tsx and its real output
// in experiments/ts-errors.txt (npm run errors).
