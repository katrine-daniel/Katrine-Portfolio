export type Shot = { src: string; caption: string; art?: boolean }
export type Game = {
  id: string
  title: string
  engine: 'Unity' | 'Unreal Engine'
  kind: string
  status: string
  line: string
  about: string
  /** Horizontal focus of the footage, used when a narrow screen crops the wide frame. */
  focus: number
  footage: boolean
  footageNote: string
  mechanics: [string, string][]
  controls?: [string, string][]
  contribution: string
  technical: [string, string][]
  tools: string[]
  shots: Shot[]
  playable?: 'flappy'
  missing?: string
  credit?: string
}

const s = (n: string) => `media/stills/${n}.webp`

export const games: Game[] = [
  {
    id: 'forest-drive', title: 'Forest Drive', engine: 'Unreal Engine', kind: 'Off-road racing', status: 'Playable prototype', focus: 0.5, footage: true,
    line: 'Beat the clock across open terrain, one gate at a time.',
    about: 'A single-player rally prototype built with Blueprints. You pick a car, wait out the countdown, and race a loop of ordered checkpoints before a five-minute limit runs out.',
    footageNote: 'Recorded in the Unreal editor, so its texture-memory warning is visible.',
    mechanics: [
      ['Ordered checkpoints', 'Only the active gate counts. The next one unlocks after it, so cutting the track gets you nowhere.'],
      ['Countdown', 'Driving input stays locked until 3, 2, 1 has finished.'],
      ['Respawn', 'Fall off the map or get stuck and the car returns to the last valid checkpoint.'],
      ['Win and lose', 'A five-minute limit decides the run, with restart and main menu on the result screen.'],
    ],
    contribution: 'I built the race loop, checkpoint and respawn logic, menus, HUD and the route itself.',
    technical: [
      ['Respawns kept their old speed', 'Moving the car back was not enough: it could spawn facing the wrong way and fly off again. The reset now clears both transform and movement state.'],
      ['Finish could fire twice', 'The timer and finish line fought over the result. Race end is now a hard state that stops the timer and ignores later triggers.'],
      ['The chosen car got lost', 'Carrying the selection from the menu into the race broke until it lived in the Game Instance.'],
    ],
    tools: ['Unreal Engine 5', 'Blueprints', 'UMG', 'Landscape'],
    shots: [
      { src: s('forest-drive-menu'), caption: 'Main menu' }, { src: s('forest-drive-cars'), caption: 'Car selection' },
      { src: s('forest-drive-map'), caption: 'The full landscape in the editor' }, { src: s('forest-drive-win'), caption: 'Win screen' },
    ],
  },
  {
    id: 'dungeon-escape', title: 'Dungeon Escape', engine: 'Unity', kind: 'First-person escape', status: 'Prototype in progress', focus: 0.5, footage: true,
    line: 'Find the keys. Open the chest. Get out.',
    about: 'A first-person escape prototype in a torch-lit stone dungeon with a hall, kitchen, bedrooms, stairs and storage rooms to search.',
    footageNote: 'This is a recording of the Unity editor while I was placing the keys, not gameplay.',
    mechanics: [
      ['Keys and chest', 'Keys are hidden around the rooms and unlock the way forward.'],
      ['Exit door', 'Reaching the exit with what you need ends the run with a win.'],
      ['Restart', 'The run can be reset and played again.'],
      ['First-person movement', 'A C# controller on a capsule collider walks the whole map.'],
    ],
    contribution: 'I laid out the dungeon, set up the player controller and lighting, and am building the key, chest, exit and restart logic.',
    technical: [
      ['Rooms did not line up', 'Modular pieces left gaps until every room was snapped to the grid.'],
      ['Doors felt wrong', 'Their size did not match the player, so scale was rebuilt around the character controller.'],
      ['Pitch black or blown out', 'Lantern and scene lighting were balanced together instead of one at a time.'],
    ],
    tools: ['Unity 6', 'C#', 'Prefabs', 'Character Controller'],
    shots: [{ src: s('dungeon-top'), caption: 'Top view of the layout' }, { src: s('dungeon-player'), caption: 'The player capsule at the main doors' }, { src: s('dungeon-art'), caption: 'Mood artwork', art: true }],
    missing: 'Gameplay footage of the keys, chest, exit door and win screen has not been recorded yet.',
    credit: 'Environment pieces: Low Poly Dungeon by BrokenVector.',
  },
  {
    id: 'forest', title: 'Forest', engine: 'Unreal Engine', kind: 'Environment', status: 'Walkable scene', focus: 0.5, footage: true,
    line: 'Hills, pines and a shoreline, shaped from an empty landscape.',
    about: 'An outdoor environment in Unreal Engine 5.8. It is a place to walk through, not a full game: sculpted terrain, painted ground, cloud along the ridge, and trees and rocks I modelled myself in Blender.',
    footageNote: 'Recorded in the Unreal viewport.',
    mechanics: [
      ['Sculpted terrain', 'Rolling hills and a carved shoreline give the scene its shape.'],
      ['Painted ground', 'Grass, dirt and rock layers blend across the landscape.'],
      ['Scattered forest', 'Pines, rocks and grass are placed with varied density.'],
      ['My own models', 'I modelled the trees and rocks in Blender, with pine, autumn and snow tiles for variation.'],
    ],
    contribution: 'I modelled the trees and rocks in Blender, sculpted and painted the landscape, placed the foliage, and lit the scene.',
    technical: [
      ['Trees in rows', 'An even scatter looked planted. Varying placement and density fixed it.'],
      ['Water ate the shore', 'The water sat too high until the shoreline was carved into the terrain first.'],
      ['Too much foliage', 'Density was cut back wherever the player would not notice, to recover frame rate.'],
    ],
    tools: ['Unreal Engine 5.8', 'Landscape', 'Foliage', 'Blender'],
    shots: [{ src: s('forest-1'), caption: 'Ridge from above' }, { src: s('forest-2'), caption: 'Clearing and tree line' }, { src: s('forest-kit'), caption: 'The trees and rocks I modelled' }, { src: s('forest-tiles'), caption: 'Tree tiles' }, { src: s('forest-views'), caption: 'Four editor views' }],
  },
  {
    id: 'forest-car', title: 'Drivable Car', engine: 'Unreal Engine', kind: 'Vehicle prototype', status: 'Playable prototype', focus: 0.5, footage: true,
    line: 'The forest, from behind the wheel.',
    about: 'A drivable SUV dropped into the Forest environment to test how the terrain feels at speed. It came before Forest Drive.',
    footageNote: 'Recorded in the Unreal editor, so its texture-memory warning is visible.',
    mechanics: [
      ['Driving', 'A third-person vehicle with a chase camera, driven freely across the landscape.'],
      ['Open terrain', 'Sand flats, slopes and dense undergrowth each drive differently.'],
    ],
    contribution: 'I set up the vehicle in my own forest map and tested the terrain by driving it.',
    technical: [['Good to look at, hard to drive', 'Slopes that looked fine from the camera were too steep for a car. That lesson shaped the route in Forest Drive.']],
    tools: ['Unreal Engine 5', 'Blueprints', 'Landscape'],
    shots: [{ src: s('forest-art'), caption: 'Forest artwork', art: true }, { src: s('forest-3'), caption: 'The landscape before planting' }],
  },
  {
    id: 'pacman', title: 'Pac-Man', engine: 'Unreal Engine', kind: 'Arcade remake', status: 'Playable, full loop', focus: 0.66, footage: true,
    line: 'Four ghosts, four rules, one maze.',
    about: 'A remake of the arcade classic in Unreal Engine 5.8, made only with Blueprints. It has a title screen, lives, score, power pellets, and both a win and a game over.',
    footageNote: 'Recorded from the running game.',
    mechanics: [
      ['Grid movement', 'Turns are queued on a 19 by 21 maze, with side tunnels that wrap.'],
      ['Ghosts', 'Each of the four chases by a different rule and leaves the house on a stagger.'],
      ['Power pellets', 'Ghosts are frightened for six seconds and can be eaten for a combo.'],
      ['Three lives', 'Score, high score and hearts stay on screen, with a full restart.'],
    ],
    controls: [['WASD or arrows', 'Move and queue a turn']],
    contribution: 'I built the maze, movement, ghost behaviour, HUD and game states in Blueprints.',
    technical: [
      ['Restart left an empty maze', 'Pellets were destroyed when eaten, so a new round had none. They now reset instead.'],
      ['Ghost hits felt unfair', 'Same-cell checks caught players early. Overlap detection feels right.'],
      ['Game over was invisible', 'It was hidden behind other widgets until visibility and z-order were fixed.'],
    ],
    tools: ['Unreal Engine 5.8', 'Blueprints', 'UMG'],
    shots: [{ src: s('pacman-maze'), caption: 'The maze in play' }, { src: s('pacman-title'), caption: 'Title screen' }, { src: s('pacman-over'), caption: 'Game over' }, { src: s('pacman-win'), caption: 'Win' }],
    credit: 'A learning remake. Pac-Man belongs to Bandai Namco.',
  },
  {
    id: 'flappy-bird', title: 'Flappy Bird', engine: 'Unreal Engine', kind: 'Arcade remake', status: 'Playable', focus: 0.66, footage: true, playable: 'flappy',
    line: 'One button. Getting the fall right is the hard part.',
    about: 'A remake made in Unreal Engine to learn jump physics, spawning and game feel. Tap to flap, slip through the gaps, restart in a second.',
    footageNote: 'Recorded from the running game.',
    mechanics: [
      ['Jump and fall', 'A sharp upward impulse, then stronger gravity on the way down.'],
      ['Recycled pipes', 'Pipes that leave the screen are reused instead of spawned again.'],
      ['Fair collision', 'The hit box is smaller than the sprite, so near misses stay misses.'],
      ['Quick restart', 'Score, best score and restart on one panel.'],
    ],
    controls: [['Space, click or W', 'Flap']],
    contribution: 'I built the bird, pipes, scoring, collision and restart flow in Blueprints.',
    technical: [
      ['The jump floated', 'More impulse and heavier falling gravity made it snap.'],
      ['New pipes caused a stutter', 'Spawning one every two seconds hitched the game. Pooling them removed it.'],
      ['Deaths felt cheap', 'The hit box is now 15% smaller than the pipe.'],
    ],
    tools: ['Unreal Engine 5', 'Blueprints'],
    shots: [{ src: s('flappy-play'), caption: 'Gameplay frame' }, { src: s('flappy-over'), caption: 'Game over panel' }],
    credit: 'A learning remake. Flappy Bird was created by Dong Nguyen.',
  },
  {
    id: 'tennis', title: 'Tennis', engine: 'Unreal Engine', kind: '2D sports', status: 'Playable', focus: 0.66, footage: true,
    line: 'You against the CPU, from above.',
    about: 'A top-down 2D tennis game made in Unreal Engine 5.8 with Blueprints only. It started as two blocks and a ball, then gained players, a net, a ball shadow and real tennis scoring.',
    footageNote: 'Recorded from the running game.',
    mechanics: [
      ['CPU opponent', 'The bot tracks the ball along its baseline and returns it.'],
      ['Rally and net', 'The ball crosses the court with a shadow, and the net can stop it.'],
      ['Tennis scoring', '15, 30, 40 and games, for you and the CPU.'],
    ],
    controls: [['A and D', 'Move'], ['Space', 'Serve']],
    contribution: 'I built the court, ball, CPU player, scoring and interface in Blueprints.',
    technical: [['Growing out of the blockout', 'The first version used plain blocks for both players. The stills show the steps from there to the final court.']],
    tools: ['Unreal Engine 5.8', 'Blueprints', 'UMG'],
    shots: [{ src: s('tennis-early'), caption: 'First version, with blocks' }, { src: s('tennis-sprites'), caption: 'Player sprites added' }, { src: s('tennis-art'), caption: 'Court artwork', art: true }],
  },
  {
    id: 'mountains', title: 'Mountains', engine: 'Unreal Engine', kind: 'Environment', status: 'Walkable scene', focus: 0.6, footage: false,
    line: 'A snow valley with a lake at the bottom.',
    about: 'A snowy mountain valley made in Unreal Engine 5.8, with a landscape, lake, snow and two lighting moods. It is a scene to walk through, not a full game.',
    footageNote: '',
    mechanics: [
      ['Peaks and basin', 'Mountain shapes around a basin carved for the lake.'],
      ['Snow and rock', 'Two ground layers painted across the landscape.'],
      ['Two moods', 'The same map in clear daylight and in fog.'],
    ],
    contribution: 'I sculpted and painted the terrain, set the water and built both lighting setups.',
    technical: [
      ['Soft, mushy hills', 'Noise brushes blurred the shapes, so I resculpted with cleaner forms.'],
      ['Fog hid the mountains', 'Fog and auto-exposure were tuned together until the peaks and lake both read.'],
    ],
    tools: ['Unreal Engine 5.8', 'Landscape', 'Water', 'Height fog'],
    shots: [{ src: s('game-mountains'), caption: '3D artwork for this site', art: true }, { src: s('mountains-art'), caption: 'Mountain artwork', art: true }],
    missing: 'Footage from the engine has not been added yet. The image above is artwork, not a capture.',
  },
]

/** Named in the brief, but with no files in the repository yet. */
export const awaiting = [{ title: 'Desert TDM', note: 'Unreal Engine. No footage or screenshots added yet.' }]
