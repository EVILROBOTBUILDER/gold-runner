// Gold Runner - original-code digging platformer homage.
// Tiles, geometry, game rules and synthesized audio are all authored here.
// No external art, sound files, sprites, names or frameworks.

const W = 960
const H = 640
const TILE = 40
const COLS = 24
const ROWS = 16
const PLAY_W = COLS * TILE
const PLAY_H = ROWS * TILE
const OX = (W - PLAY_W) / 2
const OY = 48
const BEST_KEY = 'goldrunner-best'

type Mode = 'title' | 'how' | 'playing' | 'paused' | 'over'
type LevelDef = { name: string; time: number; speed: number; map: string[] }
type Enemy = {
  x: number; y: number; dir: number; type: 'walker' | 'runner';
  fallFrom: number; trapTimer: number; climbTimer: number; alive: boolean;
}
type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number }
type Popup = { x: number; y: number; text: string; life: number }

// # wall  . open air  L ladder  R rope  X diggable soil
// G gold   o hero start  E exit ladder  ~ enemy start
const LEVELS: LevelDef[] = [
  {
    name: 'THE FIRST VEIN', time: 100, speed: 1,
    map: [
      '########################',
      '#o..G..........G......E#',
      '#X.XXXXXXX.XXXXXXXXX.XX#',
      '#..L.......L........L..#',
      '#X.XXXXXXX.XXXXXXXXX.XX#',
      '#.G....L.......G.......#',
      '#XXXXXXXXXX.L.XXXXXXXX.X#',
      '#......L.........~.....#',
      '#XXXX.XXXXXXX.XXXXXXX.XX#',
      '#...L.......G......L...#',
      '#XXXXXXXXXX.XXXXXXXXXXX.#',
      '#.......~.........G....#',
      '#XXXX.XXXXXXX.XXXXXXX.XX#',
      '#.........L...........L#',
      '#..G....................#',
      '########################',
    ],
  },
  {
    name: 'DEEP SHAFT', time: 95, speed: 1.18,
    map: [
      '########################',
      '#o...L........~.......E#',
      '#XXXXX.XXXXXXX.XXXXXXX.X#',
      '#.....R.......L.........#',
      '#XXXXXXX.XXXXXXX.XXXXXX.X',
      '#..G........L......G....#',
      '#XX.XXXXXXXXXXX.XXXXXX.XX',
      '#...~.....L..............',
      '#XXXXXX.XXXXXXX.XXXXXXXXXX',
      '#.....G.......R........L.#',
      '#XX.XXXXXXX.XXXXXXX.XXXXXX',
      '#.....L.........~........#',
      '#XXX.XXXXXXX.XXXXXXX.XXXX',
      '#........G.....L.....G...#',
      '#........................#',
      '########################',
    ].map(r => r.slice(0, COLS).padEnd(COLS, '#')),
  },
  {
    name: 'THE GOLD VAULT', time: 90, speed: 1.35,
    map: [
      '########################',
      '#o....~.....G......G...E#',
      '#XXXX.XXXXXX.XXXXXX.XXXXX',
      '#....L.....R....L.......#',
      '#XXXXXXXXX.XXXXXXX.XXXXXX',
      '#..G...~........L....G...',
      '#XX.XXXXXXXXX.XXXXXXX.XXXX',
      '#........L........~......',
      '#XXX.XXXXXXX.XXXXXXX.XXXX',
      '#.....G....R........L....',
      '#XXXXXXXX.XXXXXXX.XXXXXX.XX',
      '#...~.........G..........',
      '#XXX.XXXXXXX.XXXXXXX.XXXX',
      '#....L..........L........',
      '#..G.......G.............',
      '########################',
    ].map(r => r.slice(0, COLS).padEnd(COLS, '#')),
  },
]

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id)
  if (!node) throw new Error('Missing element: ' + id)
  return node as T
}

const canvas = el<HTMLCanvasElement>('game-canvas')
const maybeCtx = canvas.getContext('2d')
if (!maybeCtx) throw new Error('Canvas 2D unavailable')
const ctx: CanvasRenderingContext2D = maybeCtx
const hud = el<HTMLDivElement>('hud')
const hudScore = el<HTMLSpanElement>('hud-score')
const hudLevel = el<HTMLSpanElement>('hud-level')
const hudGold = el<HTMLSpanElement>('hud-gold')
const hudLives = el<HTMLDivElement>('hud-lives')
const titleScreen = el<HTMLElement>('screen-title')
const howScreen = el<HTMLElement>('screen-how')
const overScreen = el<HTMLElement>('screen-over')
const pauseScreen = el<HTMLElement>('screen-pause')
const banner = el<HTMLDivElement>('banner')
const bannerTitle = el<HTMLHeadingElement>('banner-title')
const bannerSub = el<HTMLParagraphElement>('banner-sub')
const finalScore = el<HTMLSpanElement>('final-score')
const finalLevel = el<HTMLSpanElement>('final-level')
const finalBest = el<HTMLSpanElement>('final-best')
const touchPad = el<HTMLDivElement>('touch-pad')
const touchDig = el<HTMLButtonElement>('touch-dig')

class Synth {
  private context: AudioContext | null = null
  private master: GainNode | null = null
  private noise: AudioBuffer | null = null
  muted = false

  unlock(): void {
    if (!this.context) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return
      this.context = new Ctor()
      this.master = this.context.createGain()
      this.master.gain.value = this.muted ? 0 : 0.3
      this.master.connect(this.context.destination)
      const buffer = this.context.createBuffer(1, Math.floor(this.context.sampleRate * 0.4), this.context.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      this.noise = buffer
    }
    if (this.context.state === 'suspended') this.context.resume().catch((error: unknown) => { console.warn('audio resume refused:', error) })
  }

  close(): void {
    if (this.context && this.context.state !== 'closed') void this.context.close()
  }

  setMuted(value: boolean): void {
    this.muted = value
    if (this.master && this.context) this.master.gain.setTargetAtTime(value ? 0 : 0.3, this.context.currentTime, 0.02)
  }

  private tone(from: number, to: number, duration: number, type: OscillatorType, volume: number): void {
    const ac = this.context
    if (!ac || !this.master || this.muted) return
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(from, ac.currentTime)
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), ac.currentTime + duration)
    gain.gain.setValueAtTime(volume, ac.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration)
    osc.connect(gain).connect(this.master)
    osc.start()
    osc.stop(ac.currentTime + duration + 0.01)
  }

  dig(): void {
    this.tone(240, 70, 0.1, 'square', 0.09)
    const ac = this.context
    if (!ac || !this.master || !this.noise || this.muted) return
    const src = ac.createBufferSource()
    const filter = ac.createBiquadFilter()
    const gain = ac.createGain()
    src.buffer = this.noise
    filter.type = 'lowpass'
    filter.frequency.value = 900
    gain.gain.setValueAtTime(0.13, ac.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.11)
    src.connect(filter).connect(gain).connect(this.master)
    src.start()
    src.stop(ac.currentTime + 0.12)
  }
  pickup(): void {
    this.tone(620, 940, 0.12, 'triangle', 0.12)
    window.setTimeout(() => this.tone(940, 1380, 0.11, 'triangle', 0.09), 80)
  }
  trap(): void { this.tone(720, 220, 0.2, 'sawtooth', 0.08) }
  death(): void { this.tone(340, 55, 0.5, 'sawtooth', 0.16) }
  clear(): void {
    this.tone(520, 780, 0.12, 'square', 0.1)
    window.setTimeout(() => this.tone(780, 1180, 0.16, 'square', 0.1), 110)
  }
  fill(): void { this.tone(160, 100, 0.07, 'triangle', 0.06) }
}
const synth = new Synth()

function loadBest(): number {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0 } catch { return 0 }
}
function saveBest(value: number): void {
  try { localStorage.setItem(BEST_KEY, String(value)) } catch { /* private mode */ }
}

type Grid = { rows: string[]; digged: string[]; gold: Set<string>; exitOpen: boolean }
type Hero = { x: number; y: number; dx: number; dy: number; vy: number; falling: boolean; fallFrom: number; face: number }

const game = {
  mode: 'title' as Mode,
  level: 0, score: 0, best: loadBest(), lives: 3,
  grid: null as Grid | null,
  hero: null as Hero | null,
  enemies: [] as Enemy[],
  particles: [] as Particle[],
  popups: [] as Popup[],
  timeLeft: 0,
  bannerTimer: 0,
  deathTimer: 0,
  shake: 0,
  anim: 0,
}

function key(x: number, y: number): string { return x + ',' + y }
function inBounds(x: number, y: number): boolean { return x >= 0 && x < COLS && y >= 0 && y < ROWS }
function baseTile(g: Grid, x: number, y: number): string {
  if (!inBounds(x, y)) return '#'
  return g.rows[y][x]
}
function solid(g: Grid, x: number, y: number): boolean {
  const t = baseTile(g, x, y)
  if (t === '#') return true
  if (t === 'X') return !g.digged.includes(key(x, y))
  return false
}
function ladder(g: Grid, x: number, y: number): boolean {
  const t = baseTile(g, x, y)
  return t === 'L' || (t === 'E' && g.exitOpen)
}
function rope(g: Grid, x: number, y: number): boolean { return baseTile(g, x, y) === 'R' }
function buildLevel(index: number): void {
  const def = LEVELS[index]
  const rows = def.map.map(row => {
    if (row.length >= COLS) return row.slice(0, COLS)
    return row + '#'.repeat(COLS - row.length)
  })
  const g: Grid = { rows, digged: [], gold: new Set(), exitOpen: false }
  const enemies: Enemy[] = []
  let hx = 1, hy = 1
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const t = rows[y][x]
      if (t === 'G') g.gold.add(key(x, y))
      if (t === 'o') { hx = x; hy = y; rows[y] = rows[y].slice(0, x) + '.' + rows[y].slice(x + 1) }
      if (t === '~') {
        enemies.push({ x, y, dir: (x % 2 === 0) ? 1 : -1, type: y % 4 === 0 ? 'runner' : 'walker', fallFrom: y, trapTimer: 0, climbTimer: 0, alive: true })
        rows[y] = rows[y].slice(0, x) + '.' + rows[y].slice(x + 1)
      }
    }
  }
  game.grid = g
  game.hero = { x: hx, y: hy, dx: 0, dy: 0, vy: 0, falling: false, fallFrom: hy, face: 1 }
  game.enemies = enemies
  game.particles = []
  game.popups = []
  game.timeLeft = def.time
  game.deathTimer = 0
  updateHud()
}

function showScreen(mode: Mode): void {
  titleScreen.classList.toggle('hidden', mode !== 'title')
  howScreen.classList.toggle('hidden', mode !== 'how')
  overScreen.classList.toggle('hidden', mode !== 'over')
  pauseScreen.classList.toggle('hidden', mode !== 'paused')
  const playing = mode === 'playing' || mode === 'paused'
  hud.classList.toggle('hidden', !playing)
  touchPad.classList.toggle('hidden', !playing)
  touchDig.classList.toggle('hidden', !playing)
}

function updateHud(): void {
  hudScore.textContent = String(game.score)
  hudLevel.textContent = String(game.level + 1)
  hudGold.textContent = (game.grid ? game.grid.gold.size : 0) + '/' + (game.grid ? countGold(game.grid) : 0)
  hudGold.setAttribute('title', 'Best ' + game.best)
  hudLives.textContent = game.lives > 0 ? '♥'.repeat(game.lives) : '—'
}

function countGold(g: Grid): number {
  let count = 0
  for (const row of g.rows) for (const c of row) if (c === 'G') count++
  return count
}

function startGame(): void {
  synth.unlock()
  if (levelClearTimer) { window.clearTimeout(levelClearTimer); levelClearTimer = 0 }
  clearInput()
  game.score = 0
  game.lives = 3
  game.level = 0
  buildLevel(0)
  game.mode = 'playing'
  showScreen('playing')
  showBanner('LEVEL 1', LEVELS[0].name)
}

function showBanner(title: string, sub: string): void {
  bannerTitle.textContent = title
  bannerSub.textContent = sub
  banner.classList.remove('hidden')
  game.bannerTimer = 1.3
}

const input = { left: false, right: false, up: false, down: false, dig: false, digQueued: false }

function clearInput(): void {
  input.left = input.right = input.up = input.down = input.dig = input.digQueued = false
}

function addPopup(x: number, y: number, text: string): void {
  game.popups.push({ x: OX + x * TILE + TILE / 2, y: OY + y * TILE, text, life: 0.9 })
}

function burst(x: number, y: number, color: string, n = 10): void {
  for (let i = 0; i < n; i++) {
    game.particles.push({
      x: OX + x * TILE + TILE / 2, y: OY + y * TILE + TILE / 2,
      vx: (Math.random() - 0.5) * 150, vy: (Math.random() - 0.5) * 150,
      life: 0.4 + Math.random() * 0.25, max: 0.65, color, size: 2 + Math.random() * 4,
    })
  }
}

function digAt(x: number, y: number): boolean {
  const g = game.grid
  if (!g || !inBounds(x, y) || baseTile(g, x, y) !== 'X') return false
  if (g.digged.includes(key(x, y))) return false
  // An enemy standing in a hole cannot be buried by digging its own tile.
  for (const e of game.enemies) if (e.alive && Math.floor(e.x) === x && Math.floor(e.y) === y) return false
  g.digged.push(key(x, y))
  synth.dig()
  burst(x, y, '#c98f53', 9)
  return true
}

function digPressed(): void {
  const h = game.hero
  const g = game.grid
  if (!h || !g || game.mode !== 'playing') return
  const cx = Math.floor(h.x), cy = Math.floor(h.y)
  if (input.left) { if (digAt(cx - 1, cy)) h.face = -1; return }
  if (input.right) { if (digAt(cx + 1, cy)) h.face = 1; return }
  if (input.down) { digAt(cx, cy + 1); return }
  digAt(cx, cy - 1)
}

function killEnemy(e: Enemy, points: number): void {
  e.alive = false
  game.score += points
  addPopup(Math.floor(e.x), Math.floor(e.y), '+' + points)
  burst(Math.floor(e.x), Math.floor(e.y), '#ff6f91', 16)
  synth.trap()
}

function updateHero(dt: number): void {
  const h = game.hero
  const g = game.grid
  if (!h || !g) return
  const speed = 4.6
  const climbSpeed = 3.4
  const col = Math.floor(h.x)
  const bodyRow = Math.floor(h.y)
  const supportRow = Math.floor(h.y + 1)
  const onLadder = ladder(g, col, bodyRow) || ladder(g, col, supportRow)
  const onRope = rope(g, col, bodyRow)
  const dx = (input.right ? 1 : 0) - (input.left ? 1 : 0)
  const dy = (input.down ? 1 : 0) - (input.up ? 1 : 0)

  if (h.falling) {
    h.vy += 1050 * dt
    const prevY = h.y
    h.y += h.vy * dt
    h.x += dx * speed * 0.35 * dt
    // A clamped dt of 50 ms makes one step exceed 2 tiles, so the landing row must
    // be searched across every row crossed; checking only floor(h.y + 1) let the hero
    // tunnel through solid soil whenever the frame rate dropped.
    const footCol = Math.floor(h.x)
    let landing = -1
    for (let row = Math.floor(prevY + 1); row <= Math.floor(h.y + 1); row++) {
      if (row >= 0 && row < ROWS && solid(g, footCol, row)) { landing = row; break }
    }
    if (landing < 0 && Math.floor(h.y + 1) >= ROWS) { h.falling = false; h.vy = 0; die(); return }
    if (landing >= 0) {
      h.y = landing - 1
      const drop = landing - h.fallFrom
      h.falling = false
      h.vy = 0
      if (drop >= 2) {
        game.score += 50
        addPopup(Math.floor(h.x), landing - 1, 'DROP +50')
        game.shake = 0.16
        synth.dig()
      }
      if (input.digQueued) { input.digQueued = false; digPressed() }
    }
    return
  }

  if (onLadder && dy !== 0) {
    const ny = h.y + dy * climbSpeed * dt
    const targetRow = dy > 0 ? Math.floor(ny + 1) : Math.floor(ny)
    if (!solid(g, col, targetRow)) { h.y = ny; h.dy = dy }
  } else if (dy > 0 && !onLadder && !solid(g, col, supportRow)) {
    // Step into an open floor tile.
    h.falling = true
    h.vy = 20
    h.fallFrom = supportRow
  }

  if (dx !== 0) {
    const nx = h.x + dx * speed * dt
    const ahead = Math.floor(nx + dx * 0.3)
    if (!solid(g, ahead, bodyRow) && !solid(g, ahead, supportRow === bodyRow ? supportRow : bodyRow)) {
      h.x = Math.max(0.35, Math.min(COLS - 0.35, nx))
      h.dx = dx
      h.face = dx
    }
  } else h.dx = 0

  if (!onLadder || dy === 0) {
    if (onRope && rope(g, Math.floor(h.x), Math.floor(h.y))) {
      h.y = Math.floor(h.y) + 0.05
      h.dy = 0
    } else {
      const support = Math.floor(h.y + 1)
      if (!solid(g, Math.floor(h.x), support)) {
        h.vy += 1200 * dt
        const ny = h.y + h.vy * dt
        // Same row-by-row search as the other fall path: one clamped frame can carry
        // the hero past two whole rows, and testing only floor(ny + 1) drops him
        // through solid soil whenever the frame rate dips.
        const dropCol = Math.floor(h.x)
        let landing = -1
        for (let row = Math.floor(h.y + 1); row <= Math.floor(ny + 1); row++) {
          if (row >= 0 && row < ROWS && solid(g, dropCol, row)) { landing = row; break }
        }
        if (landing < 0 && Math.floor(ny + 1) >= ROWS) { h.y = ROWS - 1; h.vy = 0; die(); return }
        if (landing >= 0) {
          h.y = landing - 1
          h.vy = 0
        } else {
          h.fallFrom = Math.max(h.fallFrom, Math.floor(ny))
          h.y = ny
        }
        h.dy = 0
      } else {
        h.y = support - 1
        h.vy = 0
        h.dy = 0
      }
    }
  }

  const gx = Math.floor(h.x), gy = Math.floor(h.y + 0.5)
  if (g.gold.delete(key(gx, gy))) {
    game.score += 100
    addPopup(gx, gy, '+100')
    burst(gx, gy, '#ffcc66', 14)
    synth.pickup()
    if (g.gold.size === 0) {
      g.exitOpen = true
      addPopup(gx, gy, 'EXIT OPEN')
      showBanner('EXIT OPEN', 'Reach the glowing ladder')
    }
    updateHud()
  }

  if (g.exitOpen && Math.floor(h.x) === COLS - 2 && h.y < 2.1) completeLevel()

  for (const e of game.enemies) {
    if (!e.alive || e.trapTimer > 0) continue
    if (Math.abs(e.x - h.x) < 0.7 && Math.abs(e.y - h.y) < 0.8) die()
  }
}

function completeLevel(): void {
  const bonus = Math.floor(game.timeLeft) * 10
  game.score += bonus
  synth.clear()
  addPopup(COLS - 2, 1, '+' + bonus)
  game.mode = 'paused'
  showScreen('paused')
  bannerTitle.textContent = 'VAULT CLEARED'
  bannerSub.textContent = 'TIME BONUS ' + bonus + '  -  PRESS ENTER'
  banner.classList.remove('hidden')
  game.bannerTimer = 999
  game.level++
  if (game.level >= LEVELS.length) game.level = 0
  if (game.score > game.best) { game.best = game.score; saveBest(game.best) }
  levelClearTimer = window.setTimeout(() => { levelClearTimer = 0; advanceLevel() }, 2200)
}

function die(): void {
  if (game.deathTimer > 0 || game.mode !== 'playing') return
  game.lives--
  game.deathTimer = 1.4
  synth.death()
  game.shake = 0.3
  burst(Math.floor(game.hero?.x ?? 1), Math.floor(game.hero?.y ?? 1), '#ff6f91', 20)
  updateHud()
}

function updateEnemies(dt: number): void {
  const g = game.grid
  if (!g) return
  const def = LEVELS[game.level]
  for (const e of game.enemies) {
    if (!e.alive) continue
    const speed = (e.type === 'runner' ? 2.5 : 1.6) * def.speed
    if (e.trapTimer > 0) {
      e.trapTimer -= dt
      if (e.trapTimer <= 0) {
        e.trapTimer = 0
        e.y = Math.floor(e.y)
        if (ladder(g, Math.floor(e.x), Math.floor(e.y))) e.climbTimer = 0.6
        else e.climbTimer = 1.1
      }
      continue
    }
    if (e.climbTimer > 0) {
      e.climbTimer -= dt
      const ny = e.y - dt * 1.8
      const target = Math.floor(ny - 0.1)
      if (!solid(g, Math.floor(e.x), target)) e.y = ny
      else { e.y = target + 1.05; e.climbTimer = 0 }
      continue
    }

    const foot = Math.floor(e.y + 1)
    if (!solid(g, Math.floor(e.x), foot)) {
      e.fallFrom = Math.max(e.fallFrom, foot)
      const vy = 260 + 120 * def.speed
      e.y += vy * dt
      const landing = Math.floor(e.y + 0.95)
      if (solid(g, Math.floor(e.x), landing) && e.y + 0.95 >= landing) {
        e.y = landing - 0.95
        const drop = landing - e.fallFrom
        e.fallFrom = landing
        if (drop >= 2) killEnemy(e, 200)
        else if (drop === 1) e.trapTimer = Math.max(2.5, 5 - game.level * 0.5)
        else synth.fill()
      }
      continue
    }

    // Turn at walls and ledges; prefer ladders occasionally.
    const nx = e.x + e.dir * speed * dt
    const aheadCol = Math.floor(nx + e.dir * 0.3)
    const atEdge = !solid(g, aheadCol, foot) && !ladder(g, aheadCol, foot) && !rope(g, aheadCol, foot)
    if (solid(g, aheadCol, foot) || atEdge) e.dir *= -1
    else e.x = nx

    const cx = Math.floor(e.x)
    if (ladder(g, cx, foot) && Math.random() < dt * 0.8) e.climbTimer = 0.7
    const h = game.hero
    if (h && Math.floor(h.y) === Math.floor(e.y) && Math.abs(h.x - e.x) < 6) e.dir = h.x > e.x ? 1 : -1
  }
}

function updateParticles(dt: number): void {
  for (const p of game.particles) {
    p.life -= dt
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.vy += 500 * dt
  }
  game.particles = game.particles.filter(p => p.life > 0)
  for (const p of game.popups) { p.life -= dt; p.y -= 20 * dt }
  game.popups = game.popups.filter(p => p.life > 0)
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt)
}

function update(dt: number): void {
  game.anim += dt
  if (game.bannerTimer > 0 && game.bannerTimer < 900) {
    game.bannerTimer -= dt
    if (game.bannerTimer <= 0) banner.classList.add('hidden')
  }
  updateParticles(dt)
  if (game.mode !== 'playing') return

  if (game.deathTimer > 0) {
    game.deathTimer -= dt
    if (game.deathTimer <= 0) {
      if (game.lives <= 0) {
        game.mode = 'over'
        if (game.score > game.best) { game.best = game.score; saveBest(game.best) }
        finalScore.textContent = String(game.score)
        finalLevel.textContent = String(game.level + 1)
        finalBest.textContent = String(game.best)
        showScreen('over')
      } else {
        buildLevel(game.level)
        showBanner('LIFE LOST', LEVELS[game.level].name)
      }
    }
    return
  }

  game.timeLeft -= dt
  if (game.timeLeft <= 0) { game.timeLeft = 0; die(); return }
  if (input.digQueued) { input.digQueued = false; digPressed() }
  updateHero(dt)
  updateEnemies(dt)
  updateHud()
}

function drawTile(g: Grid, x: number, y: number, t: string, px: number, py: number): void {
  const s = TILE
  if (t === '#') {
    ctx.fillStyle = '#18284a'
    ctx.fillRect(px, py, s, s)
    ctx.fillStyle = '#2b4678'
    ctx.fillRect(px + 2, py + 2, s - 4, s - 6)
    ctx.fillStyle = '#3c5c94'
    ctx.fillRect(px + 2, py + 2, s - 4, 3)
    ctx.strokeStyle = 'rgba(8,14,30,.55)'
    ctx.strokeRect(px + 0.5, py + 0.5, s - 1, s - 1)
  } else if (t === 'X' && !g.digged.includes(key(x, y))) {
    ctx.fillStyle = '#8a5a34'
    ctx.fillRect(px, py, s, s)
    ctx.fillStyle = '#b57a42'
    ctx.fillRect(px + 2, py + 2, s - 4, 5)
    ctx.fillStyle = 'rgba(255,210,140,.16)'
    ctx.fillRect(px + 5, py + 11, 6, 4)
    ctx.fillRect(px + 23, py + 24, 7, 4)
    ctx.strokeStyle = '#5c3a22'
    ctx.strokeRect(px + 0.5, py + 0.5, s - 1, s - 1)
  } else if (t === 'L' || (t === 'E' && g.exitOpen)) {
    ctx.fillStyle = g.exitOpen && t === 'E' ? 'rgba(116,237,196,.16)' : 'rgba(90,150,210,.12)'
    ctx.fillRect(px + 8, py, s - 16, s)
    ctx.strokeStyle = g.exitOpen && t === 'E' ? '#74edc4' : '#6c9dc8'
    ctx.lineWidth = 4
    ctx.beginPath(); ctx.moveTo(px + 12, py); ctx.lineTo(px + 12, py + s); ctx.moveTo(px + 28, py); ctx.lineTo(px + 28, py + s); ctx.stroke()
    ctx.lineWidth = 2
    for (let i = 0; i < 3; i++) {
      const yy = py + 7 + i * 13
      ctx.beginPath(); ctx.moveTo(px + 12, yy); ctx.lineTo(px + 28, yy); ctx.stroke()
    }
    ctx.lineWidth = 1
  } else if (t === 'R') {
    ctx.strokeStyle = '#d8a767'
    ctx.lineWidth = 4
    ctx.beginPath(); ctx.moveTo(px, py + 18); ctx.lineTo(px + s, py + 18); ctx.stroke()
    ctx.lineWidth = 1
    ctx.fillStyle = '#ffcc66'
    ctx.fillRect(px + 3, py + 14, 5, 8)
    ctx.fillRect(px + s - 8, py + 14, 5, 8)
  } else if (t === 'E') {
    ctx.strokeStyle = '#3d5678'
    ctx.lineWidth = 3
    ctx.beginPath(); ctx.moveTo(px + 12, py); ctx.lineTo(px + 12, py + s); ctx.moveTo(px + 28, py); ctx.lineTo(px + 28, py + s); ctx.stroke()
    ctx.lineWidth = 1
  }
}

function drawHero(h: Hero): void {
  const px = OX + h.x * TILE
  const py = OY + h.y * TILE
  const bob = Math.sin(game.anim * 11) * (Math.abs(h.dx) > 0 ? 1.5 : 0.4)
  ctx.fillStyle = 'rgba(0,0,0,.35)'
  ctx.fillRect(px + 8, py + 35, 24, 4)
  ctx.fillStyle = '#74edc4'
  ctx.fillRect(px + 10, py + 12 + bob, 20, 17)
  ctx.fillStyle = '#a8ffe0'
  ctx.fillRect(px + 13, py + 14 + bob, 14, 4)
  ctx.fillStyle = '#ffcc66'
  ctx.fillRect(px + 11, py + 5 + bob, 18, 8)
  ctx.fillStyle = '#dbeeff'
  ctx.fillRect(px + (h.face > 0 ? 24 : 15), py + 8 + bob, 5, 4)
  ctx.fillStyle = '#1b3660'
  ctx.fillRect(px + 10, py + 29 + bob, 7, 7)
  ctx.fillRect(px + 23, py + 29 + bob, 7, 7)
  ctx.fillStyle = '#ffcc66'
  ctx.fillRect(px + 7, py + 18 + bob, 4, 7)
  ctx.fillRect(px + 29, py + 18 + bob, 4, 7)
}

function drawEnemy(e: Enemy): void {
  if (!e.alive) return
  const px = OX + e.x * TILE
  const py = OY + e.y * TILE
  const trapped = e.trapTimer > 0
  const climb = e.climbTimer > 0
  const bounce = Math.sin(game.anim * (e.type === 'runner' ? 14 : 9)) * 2
  const eyeColor = trapped ? '#ffcc66' : e.type === 'runner' ? '#ffb0c6' : '#ff6f91'
  ctx.fillStyle = 'rgba(0,0,0,.32)'
  ctx.fillRect(px + 7, py + 36, 26, 3)
  ctx.fillStyle = trapped ? '#6c4d6f' : e.type === 'runner' ? '#bc3a68' : '#8d3a68'
  ctx.fillRect(px + 8, py + 11 + bounce * 0.4, 24, 19)
  ctx.fillStyle = eyeColor
  ctx.fillRect(px + 11, py + 16 + bounce * 0.4, 6, 5)
  ctx.fillRect(px + 23, py + 16 + bounce * 0.4, 6, 5)
  ctx.fillStyle = '#260e24'
  ctx.fillRect(px + 13, py + 17 + bounce * 0.4, 3, 3)
  ctx.fillRect(px + 24, py + 17 + bounce * 0.4, 3, 3)
  ctx.fillStyle = climb || trapped ? '#ffcc66' : '#562044'
  ctx.fillRect(px + 9, py + 30, 8, 6)
  ctx.fillRect(px + 23, py + 30, 8, 6)
  if (trapped) {
    ctx.fillStyle = '#ffcc66'
    ctx.font = 'bold 13px Orbitron, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('!', px + 20, py + 4)
  }
}

function render(): void {
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)
  ctx.fillStyle = '#080d1c'
  ctx.fillRect(0, 0, W, H)

  // Deep vault backdrop.
  const grad = ctx.createLinearGradient(0, 0, 0, H)
  grad.addColorStop(0, '#0d1730')
  grad.addColorStop(1, '#050914')
  ctx.fillStyle = grad
  ctx.fillRect(OX, OY, PLAY_W, PLAY_H)
  ctx.strokeStyle = 'rgba(116,237,196,.12)'
  for (let i = 0; i < 12; i++) {
    const yy = OY + 20 + i * 52
    ctx.beginPath(); ctx.moveTo(OX, yy); ctx.lineTo(OX + PLAY_W, yy); ctx.stroke()
  }

  const shakeX = game.shake > 0 ? (Math.random() - 0.5) * 6 : 0
  const shakeY = game.shake > 0 ? (Math.random() - 0.5) * 6 : 0
  ctx.save()
  ctx.translate(shakeX, shakeY)

  const g = game.grid
  if (g) {
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) drawTile(g, x, y, baseTile(g, x, y), OX + x * TILE, OY + y * TILE)
    }
    for (const k of g.gold) {
      const [gx, gy] = k.split(',').map(Number) as [number, number]
      const px = OX + gx * TILE, py = OY + gy * TILE
      const glow = 0.6 + 0.4 * Math.sin(game.anim * 4 + gx)
      ctx.fillStyle = 'rgba(255,204,102,' + (0.12 + glow * 0.14) + ')'
      ctx.fillRect(px + 4, py + 4, 32, 32)
      ctx.fillStyle = '#ffcc66'
      ctx.beginPath()
      ctx.moveTo(px + 10, py + 14); ctx.lineTo(px + 20, py + 8); ctx.lineTo(px + 30, py + 14)
      ctx.lineTo(px + 26, py + 29); ctx.lineTo(px + 14, py + 29); ctx.closePath(); ctx.fill()
      ctx.fillStyle = '#fff1b8'
      ctx.fillRect(px + 16, py + 12, 6, 6)
    }
    if (g.exitOpen) {
      const px = OX + (COLS - 2) * TILE
      ctx.strokeStyle = '#74edc4'
      ctx.lineWidth = 3
      ctx.strokeRect(px + 3, OY + 3, TILE - 6, TILE - 6)
      ctx.lineWidth = 1
      ctx.fillStyle = '#74edc4'
      ctx.font = 'bold 11px Orbitron, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('EXIT', px + 20, OY + 22)
    }
  }
  for (const e of game.enemies) drawEnemy(e)
  if (game.hero && !(game.deathTimer > 0 && Math.floor(game.anim * 14) % 2 === 0)) drawHero(game.hero)
  for (const p of game.particles) {
    ctx.fillStyle = p.color
    ctx.globalAlpha = Math.max(0, p.life / p.max)
    ctx.fillRect(p.x, p.y, p.size, p.size)
  }
  ctx.globalAlpha = 1
  for (const p of game.popups) {
    ctx.fillStyle = '#ffe7a8'
    ctx.font = 'bold 15px Orbitron, sans-serif'
    ctx.textAlign = 'center'
    ctx.globalAlpha = Math.max(0, p.life)
    ctx.fillText(p.text, p.x, p.y)
  }
  ctx.globalAlpha = 1
  ctx.restore()

  // In-level timer bar.
  if (game.mode === 'playing' || game.mode === 'paused') {
    const def = LEVELS[game.level]
    const ratio = Math.max(0, game.timeLeft / def.time)
    ctx.fillStyle = '#1a2946'
    ctx.fillRect(OX, 24, PLAY_W, 12)
    ctx.fillStyle = ratio < 0.2 ? '#ff6f91' : '#ffcc66'
    ctx.fillRect(OX, 24, PLAY_W * ratio, 12)
    ctx.strokeStyle = '#435d88'
    ctx.strokeRect(OX + 0.5, 24.5, PLAY_W - 1, 11)
    ctx.fillStyle = '#d8e8fb'
    ctx.font = '11px Orbitron, sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText(def.name, OX + 4, 18)
    ctx.textAlign = 'right'
    ctx.fillText(Math.ceil(game.timeLeft) + 's', OX + PLAY_W - 4, 18)
  }
  if (game.mode === 'title') {
    ctx.fillStyle = 'rgba(4,8,20,.35)'
    ctx.fillRect(0, 0, W, H)
  }
}

function resize(): void {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const rect = canvas.getBoundingClientRect()
  canvas.width = Math.round(rect.width * dpr)
  canvas.height = Math.round(rect.height * dpr)
}

window.addEventListener('resize', resize)
resize()
showScreen('title')

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase()
  if ([' ', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) event.preventDefault()
  if (event.repeat && (key === ' ' || key === 'p' || key === 'm' || key === 'enter')) return
  if (key === 'p' && (game.mode === 'playing' || game.mode === 'paused')) { togglePause(); return }
  if (key === 'm') { toggleMute(); return }
  if (key === 'enter') {
    if (game.mode === 'title' || game.mode === 'over') startGame()
    else if (game.mode === 'paused' && game.bannerTimer > 900) nextLevel()
    else if (game.mode === 'paused') togglePause()
    return
  }
  if (key === 'arrowleft' || key === 'a') input.left = true
  if (key === 'arrowright' || key === 'd') input.right = true
  if (key === 'arrowup' || key === 'w') input.up = true
  if (key === 'arrowdown' || key === 's') input.down = true
  if (key === ' ') { input.dig = true; input.digQueued = true; synth.unlock() }
})
window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase()
  if (key === 'arrowleft' || key === 'a') input.left = false
  if (key === 'arrowright' || key === 'd') input.right = false
  if (key === 'arrowup' || key === 'w') input.up = false
  if (key === 'arrowdown' || key === 's') input.down = false
  if (key === ' ') input.dig = false
})
window.addEventListener('blur', () => { clearInput(); if (game.mode === 'playing') togglePause() })
document.addEventListener('visibilitychange', () => { if (document.hidden && game.mode === 'playing') togglePause() })

let levelClearTimer = 0

function advanceLevel(): void {
  if (game.mode !== 'paused' || game.bannerTimer <= 900) return
  buildLevel(game.level)
  game.mode = 'playing'
  showScreen('playing')
  showBanner('LEVEL ' + (game.level + 1), LEVELS[game.level].name)
}

function nextLevel(): void {
  if (levelClearTimer) { window.clearTimeout(levelClearTimer); levelClearTimer = 0 }
  advanceLevel()
}

function togglePause(): void {
  synth.unlock()
  if (game.mode === 'playing') { game.mode = 'paused'; showScreen('paused'); clearInput() }
  else if (game.mode === 'paused' && game.bannerTimer <= 900) { game.mode = 'playing'; showScreen('playing') }
}
function toggleMute(): void {
  synth.unlock()
  synth.setMuted(!synth.muted)
  el<HTMLButtonElement>('btn-mute').setAttribute('aria-pressed', String(synth.muted))
  el<HTMLButtonElement>('btn-mute').textContent = synth.muted ? '×' : '♪'
}

el<HTMLButtonElement>('btn-play').addEventListener('click', startGame)
el<HTMLButtonElement>('btn-restart').addEventListener('click', startGame)
el<HTMLButtonElement>('btn-title').addEventListener('click', () => { game.mode = 'title'; clearInput(); showScreen('title') })
el<HTMLButtonElement>('btn-how').addEventListener('click', () => { game.mode = 'how'; showScreen('how') })
el<HTMLButtonElement>('btn-how-back').addEventListener('click', () => { game.mode = 'title'; showScreen('title') })
el<HTMLButtonElement>('btn-resume').addEventListener('click', togglePause)
el<HTMLButtonElement>('btn-pause').addEventListener('click', togglePause)
el<HTMLButtonElement>('btn-mute').addEventListener('click', toggleMute)

function closeAudio(): void {
  synth.close()
}
window.addEventListener('pagehide', (event) => { if (!event.persisted) closeAudio() })

function bindHold(id: string, field: 'left' | 'right' | 'up' | 'down' | 'dig'): void {
  const btn = el<HTMLButtonElement>(id)
  btn.addEventListener('pointerdown', (event) => {
    event.preventDefault()
    btn.setPointerCapture(event.pointerId)
    input[field] = true
    synth.unlock()
    if (field === 'dig') input.digQueued = true
  })
  for (const type of ['pointerup', 'pointercancel', 'pointerleave'] as const) {
    btn.addEventListener(type, () => { input[field] = false })
  }
}
bindHold('t-left', 'left')
bindHold('t-right', 'right')
bindHold('t-up', 'up')
bindHold('t-down', 'down')
bindHold('touch-dig', 'dig')

let lastTime = performance.now()
let rafId = 0

function frame(now: number): void {
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000))
  lastTime = now
  update(dt)
  render()
  rafId = requestAnimationFrame(frame)
}

function startLoop(): void {
  if (rafId === 0) rafId = requestAnimationFrame(frame)
}

startLoop()


if (new URLSearchParams(location.search).has('test')) {
  ;(window as any).__otl = {
    rows: () => (game.grid ? game.grid.rows.map((r: string) => r) : []),
    gold: () => (game.grid ? [...game.grid.gold] : []),
    st: () => ({
      x: game.hero?.x ?? 0,
      y: game.hero?.y ?? 0,
      gold: game.grid ? game.grid.gold.size : 0,
      mode: game.mode,
      score: game.score,
      lives: game.lives,
      level: game.level,
    }),
  }
}
