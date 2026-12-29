import type { ReactNode } from 'react'
import { asset } from '../lib/env'

/** The opening of a room: a full-width 3D still with the title over it. */
export function RoomHero({ image, title, children }: { image: string; title: string; children: ReactNode }) {
  return (
    <section className="relative flex min-h-[86svh] flex-col justify-end overflow-hidden">
      <img src={asset(image)} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-[linear-gradient(to_top,#07080a_6%,rgb(7_8_10/0.55)_38%,transparent_75%)]" />
      <div className="gutter relative pb-12 pt-40">
        <h1 className="wide display">{title}</h1>
        <p className="lede mt-6 max-w-[44rem]">{children}</p>
        <p className="mt-3 text-sm text-steel">3D artwork</p>
      </div>
    </section>
  )
}
