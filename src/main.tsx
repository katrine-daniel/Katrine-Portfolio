import '@fontsource-variable/archivo/wdth.css'
import './styles.css'
import { StrictMode, Suspense, lazy, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router'
import { Shell } from './components/Shell'
import { Nav } from './components/Nav'
import { routes } from './routes'
import Home from './pages/Home'
import NotFound from './pages/NotFound'

const Software = lazy(() => import('./pages/Software'))
const Project = lazy(() => import('./pages/Project'))
const Games = lazy(() => import('./pages/Games'))
const Game = lazy(() => import('./pages/Game'))
const rooms = () => import('./pages/Rooms')
const About = lazy(() => rooms().then((m) => ({ default: m.AboutPage })))
const Experience = lazy(() => rooms().then((m) => ({ default: m.ExperiencePage })))
const Skills = lazy(() => rooms().then((m) => ({ default: m.SkillsPage })))
const Blender = lazy(() => rooms().then((m) => ({ default: m.BlenderPage })))
const Contact = lazy(() => rooms().then((m) => ({ default: m.ContactPage })))
const Resume = lazy(() => rooms().then((m) => ({ default: m.ResumePage })))

function App() {
  const { pathname } = useLocation()
  const path = pathname.replace(/\/+$/, '') || '/'
  useEffect(() => { document.title = routes[path]?.[0] ?? 'Page not found | Katrine Daniel' }, [path])
  return (
    <Shell>
      <Nav />
      <main id="main" tabIndex={-1} className="min-h-svh outline-none">
        <Suspense fallback={<div className="min-h-svh" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/software" element={<Software />} />
            <Route path="/software/:id" element={<Project key={path} />} />
            <Route path="/games" element={<Games />} />
            <Route path="/games/:id" element={<Game key={path} />} />
            <Route path="/blender" element={<Blender />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
    </Shell>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><BrowserRouter basename={import.meta.env.BASE_URL}><App /></BrowserRouter></StrictMode>)
