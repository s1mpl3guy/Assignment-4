// Asset Gaineshev, 2025502186
// MEANT to fail: what the compiler rejects for props and children (P1, P4, P7).
// Not part of `npm run check`; `npm run errors` writes the messages to experiments/ts-errors.txt.
import type { ComponentProps, PropsWithChildren, ReactNode } from 'react'

// X1 (P1): a string where the type says number.
function AlbumCard({ name, year }: { name: string; year: number }) {
  return <h3>{name} {year}</h3>
}
export const x1 = <AlbumCard name="Dirt" year="1992" />

// X2 (P7): children given to a component whose props type does not list children.
function Title({ text }: { text: string }) {
  return <h1>{text}</h1>
}
export const x2 = <Title text="Dirt">extra content</Title>

// X3 (P7, a): an object is not a ReactNode.
function Box({ children }: { children?: ReactNode }) {
  return <div>{children}</div>
}
export const x3 = <Box>{{ name: 'Dirt' }}</Box>

// X4 (P7, a): a function is not a ReactNode either.
export const x4 = <Box>{() => 'hello'}</Box>

// X5 (P7, required children): children: ReactNode without "?" must be given.
function Required({ children }: { children: ReactNode }) {
  return <p>{children}</p>
}
export const x5 = <Required />

// X6 (P7, b): PropsWithChildren still checks the other props.
function TrackRow({ no, children }: PropsWithChildren<{ no: number }>) {
  return <li value={no}>{children}</li>
}
export const x6 = <TrackRow>Would?</TrackRow>

// X7 (P7, c): ComponentProps<'button'> knows the allowed values of real attributes.
function Button(props: ComponentProps<'button'>) {
  return <button {...props} />
}
export const x7 = <Button type="banana">Save</Button>
export const x8 = <Button onClick="save()">Save</Button>

// X9 (P4): a prop that is not an attribute of <section> cannot be spread through.
function Panel({ title, ...rest }: { title: string } & ComponentProps<'section'>) {
  return <section {...rest}>{title}</section>
}
export const x9 = <Panel title="Queue" isOpen />

// X10 (T1 in JSX): the type written inside the pattern again.
export function Wrong({ title: string }) {
  return <h2>{string}</h2>
}

// X11: a function child where the type wants ReactNode, and the opposite.
function Repeat({ children }: { children: (i: number) => ReactNode }) {
  return <ol>{children(0)}</ol>
}
export const x11 = <Repeat>not a function</Repeat>
