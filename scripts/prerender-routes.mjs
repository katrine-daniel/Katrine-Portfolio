// GitHub Pages has no rewrites, so each route gets its own index.html with the right title and description.
// Also writes 404.html, the sitemap, and redirects for the addresses of the previous site.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { build } from 'vite'

const SITE = 'https://katrine-daniel.github.io/Katrine-Portfolio'
const TMP = 'node_modules/.routes'
await build({ configFile: false, logLevel: 'error', publicDir: false, build: { ssr: 'src/routes.ts', outDir: TMP } })
const { routes } = await import(`../${TMP}/routes.js`)
rmSync(TMP, { recursive: true, force: true })

const page = readFileSync('dist/index.html', 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const put = (file, text) => { mkdirSync(dirname(`dist/${file}`), { recursive: true }); writeFileSync(`dist/${file}`, text) }

for (const [path, [title, text]] of Object.entries(routes)) {
  const url = SITE + (path === '/' ? '/' : `${path}/`)
  put(`${path === '/' ? '' : `${path.slice(1)}/`}index.html`, page
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>\n    <link rel="canonical" href="${url}" />\n    <meta property="og:url" content="${url}" />`)
    .replace(/(name="description" content=")[^"]*/, `$1${esc(text)}`)
    .replace(/(property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(property="og:description" content=")[^"]*/, `$1${esc(text)}`))
}
put('404.html', page.replace(/<title>.*?<\/title>/, '<title>Page not found | Katrine Daniel</title>\n    <meta name="robots" content="noindex" />'))
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(routes).map((p) => `<url><loc>${SITE}${p === '/' ? '/' : `${p}/`}</loc></url>`).join('\n')}\n</urlset>\n`)

const move = (to, extra = '') => `<!doctype html><html lang="en"><meta charset="utf-8"><title>Moved</title><meta http-equiv="refresh" content="1; url=/Katrine-Portfolio${to}"><script>${extra || `location.replace('/Katrine-Portfolio${to}')`}</script><p>This page moved. <a href="/Katrine-Portfolio${to}">Continue</a></p></html>`
const games = { 'flappy-bird': 'flappy-bird', 'off-roading': 'forest-drive', pacman: 'pacman', 'mountains-ue': 'mountains', dungeon: 'dungeon-escape', forest: 'forest', tennis: 'tennis' }
put('unreal engine/unreal-project.html', move('/games/', `var m=${JSON.stringify(games)},p=m[new URLSearchParams(location.search).get('project')];location.replace('/Katrine-Portfolio/games/'+(p?p+'/':''))`))
for (const [from, to] of Object.entries({ 'unreal engine/unreal.html': '/games/', 'unity/unity.html': '/games/', 'unity/unity-project.html': '/games/', 'blender/blender.html': '/blender/', 'projects/project.html': '/', 'designs/uiux.html': '/about/', 'blender.html': '/blender/', 'unity.html': '/games/', 'unreal.html': '/games/', 'uiux.html': '/about/' })) put(from, move(to))
console.log(`${Object.keys(routes).length} routes written`)
