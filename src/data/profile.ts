export const profile = {
  name: 'Katrine Daniel',
  role: 'Software Engineer & Game Developer',
  place: 'Gurugram, India',
  email: 'alicekatrine23@gmail.com',
  github: 'https://github.com/katrine-daniel',
  linkedin: 'https://www.linkedin.com/in/katrine-daniel',
}

export type Entry = {
  id: string
  org: string
  role: string
  kind: 'work' | 'study'
  /** Months since January 2024; end = null means ongoing. */
  start: number
  end: number | null
  dates: string
  place: string
  text: string
}

const m = (year: number, month: number) => (year - 2024) * 12 + (month - 1)

export const timeline: Entry[] = [
  { id: 'praxis', org: 'Praxis Services Pvt Ltd', role: 'Software Designer', kind: 'work', start: m(2025, 6), end: null, dates: 'Jun 2025 to now', place: 'Gurugram', text: 'I design and build secure web applications with TypeScript, React and Node.js, taking them from Figma through to working software.' },
  { id: 'btech', org: 'SGT University', role: 'B.Tech, Computer Science & Engineering', kind: 'study', start: m(2027, 5), end: m(2027, 7), dates: 'Class of 2027', place: 'Gurugram', text: 'Shree Guru Gobind Singh Tricentenary University, specialising in iOS. In progress.' },
  { id: 'sgt-projects', org: 'SGT University', role: 'Technical projects', kind: 'study', start: m(2025, 3), end: m(2025, 12), dates: 'Mar to Dec 2025', place: 'Gurugram', text: 'Built a recruitment pipeline and a student retail platform to replace paper-based processes, then refined both through focus groups and stakeholder testing. Adobe XD and React.' },
  { id: 'zaalima', org: 'Zaalima Development', role: 'UI/UX Trainer', kind: 'work', start: m(2025, 3), end: m(2025, 12), dates: 'Mar to Dec 2025', place: 'Bangalore', text: 'Ran training sessions on accessible, consistent UI/UX design across platforms.' },
  { id: 'zidio', org: 'Zidio Development', role: 'Designer Intern', kind: 'work', start: m(2025, 2), end: m(2025, 5), dates: 'Feb to May 2025', place: 'Remote', text: 'Worked on the company website and a to-do system, using a shared design system and high-fidelity prototypes.' },
  { id: 'apnaa', org: 'Apnaa Vehicle', role: 'COO', kind: 'work', start: m(2024, 11), end: m(2025, 11), dates: 'Nov 2024 to Nov 2025', place: 'Gurugram', text: 'Worked on a digital platform for fleet management with 3D assets and automated alerts, and on the UX of the vehicle service website.' },
  { id: 'digispace', org: 'Digispace', role: 'VFX Designer', kind: 'work', start: m(2024, 5), end: m(2024, 8), dates: 'May to Aug 2024', place: 'Remote', text: 'Made cinematic walkthroughs and environments with physically based rendering and compositing.' },
  { id: 'craftenza', org: 'Craftenza', role: 'UI/UX Designer', kind: 'work', start: m(2024, 5), end: m(2024, 6), dates: 'May to Jun 2024', place: 'Remote', text: 'Designed retail interfaces for e-commerce, including stock tracking and status notifications.' },
  { id: 'internpe', org: 'InternPe', role: 'Frontend Developer Intern', kind: 'work', start: m(2024, 4), end: m(2024, 5), dates: 'Apr to May 2024', place: 'Remote', text: 'Built booking and inventory interfaces with automated scheduling.' },
]
