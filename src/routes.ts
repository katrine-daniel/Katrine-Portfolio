import { software } from './data/software'
import { games } from './data/games'

const tag = 'Katrine Daniel'
/** Title and description for every address. Also read by scripts/prerender-routes.mjs. */
export const routes: Record<string, [string, string]> = {
  '/': [`${tag} | Software Engineer & Game Developer`, 'Designing and developing applications, automation tools and interactive experiences through engineering and creativity.'],
  '/software': [`Software | ${tag}`, 'Full-stack systems with open code and live demos.'],
  '/games': [`Games | ${tag}`, 'Unreal Engine and Unity prototypes, arcade remakes and environments.'],
  '/blender': [`3D & Blender | ${tag}`, 'Environment assets and scenes.'],
  '/skills': [`Skills | ${tag}`, 'Technologies, connected to the projects that use them.'],
  '/experience': [`Experience | ${tag}`, 'Work and education timeline.'],
  '/about': [`About | ${tag}`, 'Software engineer and game developer in Gurugram, India.'],
  '/contact': [`Contact | ${tag}`, 'Have something interesting to build?'],
  '/resume': [`Resume | ${tag}`, 'Resume of Katrine Daniel, Software Engineer & Game Developer.'],
  ...Object.fromEntries(software.map((p) => [`/software/${p.id}`, [`${p.title} | ${tag}`, p.description]])),
  ...Object.fromEntries(games.map((g) => [`/games/${g.id}`, [`${g.title} | ${tag}`, g.about]])),
}
