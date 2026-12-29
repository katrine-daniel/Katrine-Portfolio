import { useEffect, useRef, useState } from 'react'
import { asset, saveData, useNear, useReduced } from '../lib/env'

/** Silent looping footage. Loads near the viewport, plays only while visible, and shows its poster when motion or data should be saved. */
export function Loop({ id, className = '', active = true, focus = 0.5 }: { id: string; className?: string; active?: boolean; focus?: number }) {
  const ref = useRef<HTMLVideoElement>(null)
  const still = useReduced() || saveData()
  const close = useNear(ref, '300px', true)
  const seen = useNear(ref)
  useEffect(() => {
    const v = ref.current
    if (!v || still) return
    if (seen && active) void v.play().catch(() => {})
    else v.pause()
  }, [seen, active, still, close])
  return <video ref={ref} className={className} style={{ objectPosition: `${focus * 100}% 50%` }} src={close && !still ? asset(`media/games/${id}-loop.mp4`) : undefined} poster={asset(`media/games/${id}-poster.webp`)} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />
}

/** Full recording with real controls. Nothing downloads until it is played. */
export function Recording({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  return (
    <div className="relative bg-black">
      <video ref={ref} className="max-h-[86svh] w-full object-contain" style={{ aspectRatio: '16 / 9' }} src={asset(src)} poster={asset(poster)} controls={started} playsInline preload="none" aria-label={label} onPlay={() => setStarted(true)} />
      {!started && (
        <button className="group absolute inset-0 grid place-items-center bg-void/35" onClick={() => { setStarted(true); void ref.current?.play() }}>
          <span className="btn btn-solid">{label}</span>
        </button>
      )}
    </div>
  )
}

export function Shots({ shots }: { shots: { src: string; caption: string; art?: boolean }[] }) {
  const [open, setOpen] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const show = (i: number) => { setOpen(i); dialog.current?.showModal() }
  const step = (d: number) => setOpen((o) => (o === null ? o : (o + d + shots.length) % shots.length))
  return (
    <>
      <ul className="rail gutter pb-4" tabIndex={0} aria-label="Screenshots">
        {shots.map((s, i) => (
          <li key={s.src}>
            <button onClick={() => show(i)} className="group block text-left" aria-label={`Enlarge: ${s.caption}`}>
              <span className="block h-[clamp(13rem,44vh,27rem)] overflow-hidden bg-graphite"><img src={asset(s.src)} alt={s.caption} loading="lazy" className="h-full w-auto max-w-none transition-transform duration-700 ease-blade group-hover:scale-[1.04]" /></span>
              <span className="mt-3 block text-sm text-steel">{s.caption}{s.art && ' (artwork, not a capture)'}</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} onClose={() => setOpen(null)} onClick={(e) => e.target === dialog.current && dialog.current?.close()} onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }}
        className="m-auto max-h-[96svh] w-[min(96vw,1600px)] bg-void p-4 text-silver backdrop:bg-black/85">
        {open !== null && (
          <figure>
            <img src={asset(shots[open].src)} alt={shots[open].caption} className="mx-auto max-h-[80svh] w-auto" />
            <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <span>{shots[open].caption}{shots[open].art && ' (artwork, not a capture)'}</span>
              <span className="flex gap-3">
                {shots.length > 1 && <><button className="btn" onClick={() => step(-1)}>Previous</button><button className="btn" onClick={() => step(1)}>Next</button></>}
                <button className="btn" onClick={() => dialog.current?.close()}>Close</button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  )
}
