import { asset } from '../lib/env'
import { profile, timeline } from '../data/profile'
import { software } from '../data/software'
import { games } from '../data/games'
import { Link, Stretch } from '../components/Shell'
import { Loop, Shots } from '../components/Media'
import { Skills } from '../components/Skills'
import { Timeline } from '../components/Timeline'
import { Contact } from '../components/Contact'

export function SkillsPage() {
  return <div className="pt-8"><Skills as="h1" /><Contact /></div>
}

export function ContactPage() {
  return <Contact as="h1" standalone />
}

export function ExperiencePage() {
  return (
    <>
      <section className="gutter pb-28 pt-36 md:pt-44">
        <h1 className="wide display">Experience</h1>
        <p className="lede mb-16 mt-7 max-w-[44rem]">Currently a Software Designer at Praxis Services and a computer science student, class of 2027. Pick a bar to read more.</p>
        <Timeline />
      </section>
      <section className="gutter pb-28">
        <Stretch className="title">Before the degree</Stretch>
        <p className="lede quiet mt-6">GD Goenka Public School, Gurgaon. High school diploma, 2016 to 2022.</p>
        <Link to="/resume" className="btn mt-10">View resume</Link>
      </section>
      <Contact />
    </>
  )
}

export function AboutPage() {
  return (
    <>
      <section className="gutter pb-20 pt-36 md:pt-44">
        <h1 className="wide display">About</h1>
        <p className="mt-10 max-w-[24ch] text-[clamp(1.7rem,4vw,3.6rem)] font-semibold leading-[1.1] tracking-tight">I'm Katrine, a software engineer and game developer in Gurugram, India.</p>
      </section>
      <section className="gutter grid gap-14 pb-28 md:grid-cols-2 md:gap-24">
        <div>
          <h2 className="wide text-3xl">By day, systems</h2>
          <p className="lede quiet mt-5">At Praxis Services I design and build web applications, from Figma to TypeScript, React and Node.js. My own projects go further down: ledgers that must balance, reservations that cannot oversell, models that explain a decision.</p>
          <Link to="/software" className="btn mt-7">See the software</Link>
        </div>
        <div className="md:mt-32">
          <h2 className="wide text-3xl">The rest of the time, worlds</h2>
          <p className="lede quiet mt-5">I came to games through VFX and 3D environments. Small arcade remakes taught me movement, state and game feel. A forest taught me terrain. Then I put a car in it, and that became a race.</p>
          <Link to="/games" className="btn mt-7">See the games</Link>
        </div>
      </section>
      <section className="relative h-[80svh] overflow-hidden" aria-label="Forest environment footage"><Loop id="forest-car" className="h-full w-full object-cover" /><p className="gutter absolute bottom-6 text-sm">My forest in Unreal Engine, with a car dropped in.</p></section>
      <section className="gutter py-28">
        <Stretch className="title">Studying as I go</Stretch>
        <p className="lede quiet mt-6 max-w-[44rem]">I'm taking a B.Tech in Computer Science and Engineering at SGT University, specialising in iOS, class of 2027.</p>
        <Link to="/experience" className="btn mt-9">See the timeline</Link>
      </section>
      <Contact />
    </>
  )
}

export function BlenderPage() {
  const forest = games.find((g) => g.id === 'forest')!
  return (
    <>
      <section className="relative flex min-h-svh flex-col justify-end overflow-hidden">
        <img src={asset('media/stills/forest-kit.webp')} alt="Trees, a cliff and rocks laid out on a studio floor" className="absolute inset-0 h-full w-full object-cover object-[50%_60%]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,#07080a,rgb(7_8_10/0.3)_60%)]" />
        <div className="gutter relative pb-14 pt-40"><h1 className="wide display">3D &amp; Blender</h1><p className="lede mt-6 max-w-[40rem]">The kit behind the Forest: trees, cliff rock, stones and ground cover, laid out before planting.</p></div>
      </section>
      <section className="py-24">
        <div className="gutter mb-12"><Stretch className="title max-w-[17ch]">From loose parts to a landscape</Stretch><p className="lede quiet mt-6 max-w-[42rem]">Modular tiles come first, then the terrain, then the scatter. These views are from the Unreal editor.</p></div>
        <Shots shots={['forest-tiles', 'forest-kit', 'forest-views', 'forest-1'].map((n) => forest.shots.find((s) => s.src.includes(`${n}.`))!)} />
      </section>
      <section className="relative h-[85svh] overflow-hidden" aria-label="Forest fly-through"><Loop id="forest" className="h-full w-full object-cover" /><div className="gutter absolute inset-x-0 bottom-0 bg-gradient-to-t from-void to-transparent pb-8 pt-24"><Link to="/games/forest" className="btn btn-solid">Enter the Forest</Link></div></section>
      <section className="gutter py-24"><p className="border border-dashed border-steel/60 p-6 text-steel"><strong className="text-silver">Renders to come. </strong>Standalone Blender renders have not been added to this portfolio yet.</p></section>
      <Contact />
    </>
  )
}

export function ResumePage() {
  const work = timeline.filter((t) => t.kind === 'work')
  return (
    <div className="gutter pb-24 pt-32 print:p-0">
      <div className="no-print mx-auto mb-8 flex max-w-[52rem] flex-wrap items-center justify-between gap-4"><h1 className="wide text-4xl">Resume</h1><a className="btn btn-solid" href={asset('Katrine-Daniel-Resume.pdf')} download>Download PDF</a></div>
      <div className="mx-auto max-w-[52rem] bg-white p-[clamp(1.5rem,5vw,3.5rem)] text-[0.95rem] leading-snug text-[#16181c] print:max-w-none print:p-0 print:text-[9.2pt] print:leading-[1.32] [&_a]:underline [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:border-b [&_h3]:border-[#16181c] [&_h3]:pb-1 [&_h3]:text-lg [&_h3]:font-bold print:[&_h3]:mt-2.5 print:[&_h3]:mb-1.5 print:[&_h3]:text-[11.5pt]">
        <h2 className="wide text-3xl">{profile.name}</h2>
        <p className="mt-1 font-semibold">{profile.role}</p>
        <p className="mt-1">{profile.place}. <a href={`mailto:${profile.email}`}>{profile.email}</a>, <a href={profile.github}>github.com/katrine-daniel</a>, <a href={profile.linkedin}>linkedin.com/in/katrine-daniel</a></p>
        <h3>Experience</h3>
        {work.map((t) => <div key={t.id} className="mb-2.5 break-inside-avoid print:mb-1.5"><p className="flex flex-wrap justify-between gap-x-4"><b>{t.role}, {t.org}</b><span>{t.dates}</span></p><p>{t.text}</p></div>)}
        <h3>Software projects</h3>
        <ul>{software.slice(0, 6).map((p) => <li key={p.id} className="mb-1.5 break-inside-avoid"><b>{p.title}.</b> {p.description} <span className="text-[#555]">{p.stack.slice(0, 5).join(', ')}.</span></li>)}</ul>
        <h3>Games</h3>
        {(['Unreal Engine', 'Unity'] as const).map((e) => <p key={e} className="mb-1"><b>{e}.</b> {games.filter((g) => g.footage && g.engine === e).map((g) => `${g.title} (${g.kind.replace(/^[A-Z]/, (c) => c.toLowerCase())})`).join(', ')}.</p>)}
        <h3>Education</h3>
        <p><b>B.Tech, Computer Science &amp; Engineering, SGT University.</b> iOS specialisation. Class of 2027.</p>
        <p className="mt-1"><b>GD Goenka Public School, Gurgaon.</b> High school diploma, 2016 to 2022.</p>
        <h3>Tools</h3>
        <p>TypeScript, JavaScript, Python, React, Next.js, Tailwind CSS, Node.js, NestJS, PostgreSQL, Prisma, Docker, Git, Unity, Unreal Engine, Blender, Three.js, Figma, Adobe XD</p>
      </div>
    </div>
  )
}
