import { useState } from 'react'
import { profile } from '../data/profile'
import { Link, Magnetic } from './Shell'
import { HallStage } from './HallStage'

/** The way out: the camera leaves the hall and the letter closes behind it. */
export function Contact({ as: Tag = 'h2', standalone = false }: { as?: 'h1' | 'h2'; standalone?: boolean }) {
  const [copied, setCopied] = useState('')
  const copy = () => navigator.clipboard.writeText(profile.email).then(() => setCopied('Copied'), () => setCopied('Could not copy'))
  return (
    <div id="contact">
      <HallStage reverse={!standalone} length={standalone ? 1 : 2.2}>
        <div className="gutter pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-void via-void/55 to-transparent pb-[max(4svh,1.5rem)] *:pointer-events-auto md:bg-gradient-to-r md:via-void/30">
          <Tag className="wide w-fit max-w-[11ch] text-[clamp(2.2rem,5.4vw,5.6rem)] uppercase leading-[0.92]">Have something interesting to build?</Tag>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Magnetic><a className="btn btn-solid" href={`mailto:${profile.email}?subject=${encodeURIComponent('Something interesting to build')}`}>Email me</a></Magnetic>
            <button className="btn" onClick={copy} aria-live="polite">{copied || 'Copy address'}</button>
          </div>
          <p className="mt-5 break-all">{profile.email}</p>
          <ul className="mt-2 flex flex-wrap gap-x-7">
            <li><a className="block py-2" href={profile.github}><span className="stretch">GitHub</span></a></li>
            <li><a className="block py-2" href={profile.linkedin}><span className="stretch">LinkedIn</span></a></li>
            <li><Link className="block py-2" to="/resume"><span className="stretch">Resume</span></Link></li>
          </ul>
        </div>
      </HallStage>
      <footer className="gutter flex flex-wrap justify-between gap-3 border-t border-edge py-6 text-sm text-steel">
        <p>{profile.name}, {profile.place}</p>
        <p>Pac-Man and Flappy Bird are learning remakes of their owners' games.</p>
      </footer>
    </div>
  )
}
