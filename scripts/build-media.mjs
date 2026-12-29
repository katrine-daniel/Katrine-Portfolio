// Builds the optimised web media in public/media from the originals in image/.
// Needs ffmpeg and sharp. Point at them with FFMPEG=/path/to/ffmpeg and SHARP=/path/to/node_modules/sharp/lib/index.js,
// or install both locally. Originals are never modified.
import { execFile } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const FF = process.env.FFMPEG || 'ffmpeg'
const sharp = (await import(process.env.SHARP ? pathToFileURL(process.env.SHARP).href : 'sharp')).default
const OUT = 'public/media'
for (const d of ['games', 'stills']) mkdirSync(`${OUT}/${d}`, { recursive: true })
const ff = (args) => new Promise((ok, no) => execFile(FF, ['-v', 'error', '-y', ...args], { maxBuffer: 1e8 }, (e) => (e ? no(e) : ok())))

// Portrait recordings are placed on a blurred extension of their own frame so they fill a wide stage.
const wide = (crop) => `[0:v]crop=${crop},split[a][b];[a]scale=1280:640:force_original_aspect_ratio=increase,crop=1280:640,gblur=sigma=34,eq=brightness=-0.42:saturation=0.6[bg];[b]scale=-2:600:flags=lanczos[fg];[bg][fg]overlay=x=W*0.66-w/2:y=(H-h)/2,format=yuv420p[v]`
const flat = (crop) => `[0:v]crop=${crop},scale=1280:-2:flags=lanczos,format=yuv420p[v]`

const videos = [
  { id: 'forest-drive', src: 'image/Vehicle_Game.mp4', ss: 15, t: 9, vf: flat('1186:560:47:200') },
  { id: 'forest-car', src: 'image/Forest/Car_Forest.mp4', ss: 88, t: 9, vf: flat('1280:470:0:106') },
  { id: 'forest', src: 'image/Forest/forest environment.mp4', ss: 18, t: 9, vf: flat('1280:560:0:6') },
  { id: 'dungeon-escape', src: 'image/Dungeon/DUNGEON_MAKING.mp4', ss: 8, t: 8, vf: flat('520:246:200:56') },
  { id: 'pacman', src: 'image/Pacman/Completed game.mp4', ss: 12, t: 9, vf: wide('460:540:412:0') },
  { id: 'flappy-bird', src: 'image/flappy bird final game.mp4', ss: 38, t: 9, vf: wide('450:800:51:0') },
  { id: 'tennis', src: 'image/Tennis/Complete game.mp4', ss: 14, t: 9, vf: wide('448:800:44:0') },
]
const stills = {
  'forest-drive-menu': 'image/Start_Car.png', 'forest-drive-cars': 'image/Car_selection.png', 'forest-drive-map': 'image/Base_car.png', 'forest-drive-win': 'image/Win_car.png', 'forest-drive-art': 'image/off-roading.png',
  'dungeon-top': 'image/Dungeon/top view.jpg', 'dungeon-player': 'image/Dungeon/character.jpg', 'dungeon-art': 'image/dungeon.png',
  'forest-1': 'image/Forest/Forest1.png', 'forest-2': 'image/Forest/Forest2.png', 'forest-3': 'image/Forest/Forest 3.png', 'forest-kit': 'image/Forest/Matrials.png', 'forest-tiles': 'image/Forest/Base.png', 'forest-views': 'image/Forest/perspective.png', 'forest-art': 'image/forest.png',
  'pacman-maze': 'image/Pacman/MAZE.png', 'pacman-title': 'image/Pacman/Main_bg.png', 'pacman-over': 'image/Pacman/Game over.png', 'pacman-win': 'image/Pacman/Winner.png',
  'flappy-play': 'image/flappy-bird.png', 'flappy-over': 'image/Failed_ FB.png', 'tennis-early': 'image/Tennis/1.png', 'tennis-sprites': 'image/Tennis/2.png', 'tennis-art': 'image/tennis.png', 'mountains-art': 'image/mountains.png',
}
const only = process.argv.slice(2) // optional ids, e.g. `node scripts/build-media.mjs tennis`
const jobs = []
for (const v of videos.filter((v) => !only.length || only.includes(v.id))) {
  const g = `${OUT}/games/${v.id}`
  const cut = ['-ss', `${v.ss}`, '-t', `${v.t}`, '-i', v.src, '-filter_complex', v.vf, '-map', '[v]', '-an', '-r', '25', '-threads', '4']
  jobs.push(() => ff([...cut, '-c:v', 'libx264', '-preset', 'slow', '-crf', '29', '-maxrate', '1600k', '-bufsize', '3200k', '-movflags', '+faststart', `${g}-loop.mp4`]))
  jobs.push(() => ff(['-ss', `${v.ss + 1}`, '-i', v.src, '-filter_complex', v.vf, '-map', '[v]', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '80', `${g}-poster.webp`]))
  jobs.push(() => ff(['-i', v.src, '-vf', "scale='min(1280,iw)':-2,format=yuv420p", '-threads', '4', '-c:v', 'libx264', '-preset', 'medium', '-crf', '29', '-maxrate', '1100k', '-bufsize', '2200k', '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', `${g}-full.mp4`]))
}
if (!only.length) for (const [id, src] of Object.entries(stills)) jobs.push(() => sharp(src).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toFile(`${OUT}/stills/${id}.webp`))
if (!only.length) for (const n of ['base', 'background']) jobs.push(() => sharp(`image/fb_${n}.png`).trim().resize({ width: 1100, kernel: 'nearest' }).webp({ quality: 85 }).toFile(`${OUT}/stills/fb-${n}.webp`))
// four jobs at a time keeps the machine responsive
await Promise.all(Array.from({ length: 4 }, async () => { for (let j; (j = jobs.shift()); ) await j().catch((e) => { console.error(String(e).slice(0, 400)); process.exitCode = 1 }) }))
