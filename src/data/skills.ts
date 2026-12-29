import { software } from './software'
import { games } from './games'

export type Skill = { id: string; group: 'Interface' | 'Systems' | 'Worlds'; note: string; used: string[] }

/** `used` holds project ids, so every connection drawn in the constellation is a real one. */
export const skills: Skill[] = [
  { id: 'React', group: 'Interface', note: 'The interface layer of my web and desktop apps.', used: ['stockpulse', 'operaflow', 'talentnest', 'tallyo', 'ledgerdesk'] },
  { id: 'TypeScript', group: 'Interface', note: 'Strict mode, shared between client and server.', used: ['stockpulse', 'operaflow', 'talentnest', 'tallyo', 'ledgerdesk'] },
  { id: 'JavaScript', group: 'Interface', note: 'Including a port of a fraud engine that runs in the browser.', used: ['fraudshield'] },
  { id: 'Next.js', group: 'Interface', note: 'The web app for travel operations.', used: ['operaflow'] },
  { id: 'Tailwind CSS', group: 'Interface', note: 'Styling across my web projects.', used: ['stockpulse', 'operaflow', 'talentnest', 'tallyo'] },
  { id: 'Three.js', group: 'Interface', note: 'The hall, the theatre and this constellation.', used: ['site'] },
  { id: 'Node.js', group: 'Systems', note: 'APIs and workers with Fastify and NestJS.', used: ['stockpulse', 'operaflow'] },
  { id: 'Python', group: 'Systems', note: 'Machine learning pipelines and simulation.', used: ['fraudshield', 'wsn'] },
  { id: 'APIs', group: 'Systems', note: 'Validated REST, signed webhooks and live event streams.', used: ['stockpulse', 'operaflow', 'fraudshield'] },
  { id: 'PostgreSQL', group: 'Systems', note: 'Constraints, transactions and row-level security.', used: ['stockpulse', 'operaflow', 'talentnest'] },
  { id: 'Git', group: 'Systems', note: 'Version control and CI on GitHub.', used: ['stockpulse', 'operaflow', 'fraudshield', 'talentnest', 'tallyo', 'ledgerdesk', 'site'] },
  { id: 'Unity', group: 'Worlds', note: 'First-person prototyping in C#.', used: ['dungeon-escape'] },
  { id: 'Unreal Engine', group: 'Worlds', note: 'Blueprint games, landscapes and vehicles.', used: ['forest-drive', 'forest', 'forest-car', 'pacman', 'flappy-bird', 'tennis', 'mountains'] },
  { id: 'Blender', group: 'Worlds', note: 'Environment assets for Unreal.', used: ['forest'] },
]

export type Target = { id: string; title: string; to: string }
const used = new Set(skills.flatMap((s) => s.used))
export const targets: Target[] = [
  ...software.map((p) => ({ id: p.id, title: p.title, to: `/software/${p.id}` })),
  ...games.map((g) => ({ id: g.id, title: g.title, to: `/games/${g.id}` })),
  { id: 'site', title: 'This portfolio', to: '/' },
].filter((t) => used.has(t.id))
