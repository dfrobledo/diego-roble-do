import { h } from 'preact'
import { useEffect, useRef } from 'preact/hooks'

// ── Orbital math (exported for unit tests) ──────────────────────────────
export const BASE_PERIOD = 28
export const BASE_RX     = 75

export function keplerPeriod(rx: number): number {
  return BASE_PERIOD * Math.pow(rx / BASE_RX, 1.5)
}

export interface Planet {
  id:         string
  name:       string
  sub:        string
  orbitRx:    number
  orbitRy:    number
  angle0:     number
  angle:      number
  period:     number
  r:          number
  colorInner: string
  colorMid:   string
  colorOuter: string
  glowColor:  string
  labelColor: string
  labelSide:  'left' | 'right'
  href:       string
}

export function planetPosition(p: Planet, angle: number, cx: number, cy: number) {
  return {
    x: cx + p.orbitRx * Math.cos(angle),
    y: cy + p.orbitRy * Math.sin(angle),
  }
}

// Static planet definitions (exported so tests can import PLANETS)
export const PLANETS: Planet[] = [
  {
    id: 'academia', name: 'ACADEMIA',
    sub: 'EAFIT · Postgrado Analytics',
    orbitRx: 75, orbitRy: 30, angle0: -50 * Math.PI / 180,
    angle: -50 * Math.PI / 180,
    period: keplerPeriod(75),
    r: 10, colorInner:'#fff9c4', colorMid:'#f9a825', colorOuter:'#bf360c',
    glowColor:'rgba(255,213,79,0.55)', labelColor:'#ffd54f', labelSide:'right',
    href: '/es/academia',
  },
  {
    id: 'profesional', name: 'PROFESIONAL',
    sub: 'Globant · Data Architect',
    orbitRx: 130, orbitRy: 52, angle0: 28 * Math.PI / 180,
    angle: 28 * Math.PI / 180,
    period: keplerPeriod(130),
    r: 15, colorInner:'#e1f5fe', colorMid:'#0288d1', colorOuter:'#01275c',
    glowColor:'rgba(79,195,247,0.5)', labelColor:'#4fc3f7', labelSide:'right',
    href: '/es/profesional',
  },
  {
    id: 'astronomia', name: 'ASTRONOMÍA',
    sub: 'Grupo Veil Nebula · Medellín',
    orbitRx: 190, orbitRy: 76, angle0: 148 * Math.PI / 180,
    angle: 148 * Math.PI / 180,
    period: keplerPeriod(190),
    r: 13, colorInner:'#f3e5f5', colorMid:'#9c27b0', colorOuter:'#2d0058',
    glowColor:'rgba(186,104,200,0.5)', labelColor:'#ce93d8', labelSide:'left',
    href: '/es/astronomia',
  },
  {
    id: 'aviacion', name: 'AVIACIÓN',
    sub: 'Soaring Brothers · Planeadores',
    orbitRx: 255, orbitRy: 102, angle0: -128 * Math.PI / 180,
    angle: -128 * Math.PI / 180,
    period: keplerPeriod(255),
    r: 12, colorInner:'#e8f5e9', colorMid:'#66bb6a', colorOuter:'#1b5e20',
    glowColor:'rgba(102,187,106,0.5)', labelColor:'#a5d6a7', labelSide:'left',
    href: '/es/aviacion',
  },
]

type StarMapProps = { lang?: 'es' | 'en' }

function makePlanets(lang: 'es' | 'en'): Planet[] {
  const names: Record<string, { name: string; sub: string; href: string }> = {
    academia:   { name: lang === 'es' ? 'ACADEMIA'    : 'ACADEMIA',
                  sub:  lang === 'es' ? 'EAFIT · Postgrado Analytics' : 'EAFIT · Graduate Analytics',
                  href: `/${lang}/academia` },
    profesional:{ name: lang === 'es' ? 'PROFESIONAL' : 'PROFESSIONAL',
                  sub:  'Globant · Data Architect',
                  href: `/${lang}/${lang === 'es' ? 'profesional' : 'professional'}` },
    astronomia: { name: lang === 'es' ? 'ASTRONOMÍA'  : 'ASTRONOMY',
                  sub:  'Grupo Veil Nebula · Medellín',
                  href: `/${lang}/${lang === 'es' ? 'astronomia' : 'astronomy'}` },
    aviacion:   { name: lang === 'es' ? 'AVIACIÓN'    : 'AVIATION',
                  sub:  lang === 'es' ? 'Soaring Brothers · Planeadores' : 'Soaring Brothers · Gliders',
                  href: `/${lang}/${lang === 'es' ? 'aviacion' : 'aviation'}` },
  }
  return PLANETS.map(p => ({
    ...p,
    angle: p.angle0,
    ...names[p.id],
  }))
}

function rng(seed: number) {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

interface BGStar { x:number; y:number; r:number; a:number; twinkle:number }
function makeStars(count: number): BGStar[] {
  return Array.from({ length: count }, (_, i) => ({
    x:       rng(i * 3.1),
    y:       rng(i * 7.3),
    r:       rng(i * 2.7) * 1.2 + 0.3,
    a:       rng(i * 5.1) * 0.6 + 0.3,
    twinkle: rng(i * 11.3) * 2 + 1.5,
  }))
}

function drawOrbit(ctx: CanvasRenderingContext2D, cx:number, cy:number, p:Planet, color:string, scale = 1) {
  ctx.save()
  ctx.beginPath()
  ctx.ellipse(cx, cy, p.orbitRx * scale, p.orbitRy * scale, 0, 0, Math.PI * 2)
  ctx.strokeStyle = color
  ctx.lineWidth = 0.8
  ctx.setLineDash([3, 6])
  ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()
}

function drawPlanet(ctx: CanvasRenderingContext2D, x:number, y:number, p:Planet, r: number) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 3)
  glow.addColorStop(0, p.glowColor)
  glow.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = glow
  ctx.beginPath(); ctx.arc(x, y, r * 3, 0, Math.PI * 2); ctx.fill()

  const body = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r)
  body.addColorStop(0, p.colorInner); body.addColorStop(0.4, p.colorMid); body.addColorStop(1, p.colorOuter)
  ctx.fillStyle = body
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()

  const shadow = ctx.createRadialGradient(x + r * 0.35, y + r * 0.35, 0, x, y, r)
  shadow.addColorStop(0, 'rgba(0,0,0,0)'); shadow.addColorStop(0.6, 'rgba(0,0,0,0)'); shadow.addColorStop(1, 'rgba(0,0,0,0.55)')
  ctx.fillStyle = shadow
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()
}

function drawLabel(ctx: CanvasRenderingContext2D, x:number, y:number, p:Planet, r: number) {
  const side = p.labelSide === 'right' ? 1 : -1
  const lx = x + (r + 16) * side
  const ly = y - 2
  ctx.strokeStyle = p.labelColor + '80'
  ctx.lineWidth = 0.7
  ctx.beginPath(); ctx.moveTo(x + (r + 6) * side, y); ctx.lineTo(lx, ly); ctx.stroke()
  ctx.fillStyle = p.labelColor
  ctx.font = 'bold 9px "Space Mono", monospace'
  ctx.textAlign = p.labelSide === 'right' ? 'left' : 'right'
  ctx.fillText(p.name, lx, ly - 1)
  ctx.fillStyle = 'rgba(255,255,255,0.4)'
  ctx.font = '7.5px "Space Mono", monospace'
  ctx.fillText(p.sub, lx, ly + 10)
}

function drawCentralStar(ctx: CanvasRenderingContext2D, x:number, y:number, t:number, scale = 1) {
  const pulse = 0.85 + 0.15 * Math.sin(t * 1.5)
  const s = scale
  const g3 = ctx.createRadialGradient(x, y, 0, x, y, 60 * s * pulse)
  g3.addColorStop(0, 'rgba(255,180,0,0.12)'); g3.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g3; ctx.beginPath(); ctx.arc(x, y, 60 * s * pulse, 0, Math.PI * 2); ctx.fill()

  const g2 = ctx.createRadialGradient(x, y, 0, x, y, 28 * s * pulse)
  g2.addColorStop(0, 'rgba(255,220,80,0.3)'); g2.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(x, y, 28 * s * pulse, 0, Math.PI * 2); ctx.fill()

  const sr = 14 * s
  const star = ctx.createRadialGradient(x - 4*s, y - 4*s, s, x, y, sr)
  star.addColorStop(0,'#fffde7'); star.addColorStop(0.3,'#ffe082'); star.addColorStop(0.7,'#ffb300'); star.addColorStop(1,'#e65100')
  ctx.fillStyle = star; ctx.beginPath(); ctx.arc(x, y, sr, 0, Math.PI * 2); ctx.fill()

  const spike = (dx1:number,dy1:number,dx2:number,dy2:number,a:number) => {
    const g = ctx.createLinearGradient(x, y, x + dx2*s, y + dy2*s)
    g.addColorStop(0,`rgba(255,220,100,${a})`); g.addColorStop(1,'rgba(255,220,100,0)')
    ctx.strokeStyle = g; ctx.lineWidth = 1.2
    ctx.beginPath(); ctx.moveTo(x + dx1*s, y + dy1*s); ctx.lineTo(x + dx2*s, y + dy2*s); ctx.stroke()
  }
  spike(0,-14,0,-38,0.7); spike(0,14,0,38,0.4); spike(-14,0,-38,0,0.6); spike(14,0,38,0,0.4)
  spike(-10,-10,-26,-26,0.25); spike(10,10,26,26,0.18)

  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(x - 4*s, y - 4*s, 4*s, 0, Math.PI*2); ctx.fill()
  ctx.textAlign = 'center'
  ctx.fillStyle = 'rgba(255,220,100,0.85)'
  ctx.font = 'bold 8px "Space Mono", monospace'
  ctx.fillText('D·F·R', x, y - 22 * s)
  ctx.fillStyle = 'rgba(255,220,100,0.5)'
  ctx.font = '7px "Space Mono", monospace'
  ctx.fillText('DIEGO FERNANDO ROBLEDO', x, y + 30 * s)
}

function drawHyperspace(
  ctx: CanvasRenderingContext2D, w:number, h:number,
  progress:number, planet:Planet
) {
  ctx.save()
  ctx.globalAlpha = Math.min(progress * 2, 1)
  ctx.fillStyle = 'rgba(0,0,10,0.92)'
  ctx.fillRect(0, 0, w, h)
  const cx = w/2, cy = h/2
  for (let i = 0; i < 80; i++) {
    const angle = (i / 80) * Math.PI * 2
    const speed = 0.3 + rng(i * 13.7) * 0.7
    const len   = progress * progress * 400 * speed
    const start = progress * 80 * speed
    const x1 = cx + Math.cos(angle)*start,  y1 = cy + Math.sin(angle)*start
    const x2 = cx + Math.cos(angle)*(start+len), y2 = cy + Math.sin(angle)*(start+len)
    const g = ctx.createLinearGradient(x1,y1,x2,y2)
    g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(0.5,'rgba(180,220,255,0.8)'); g.addColorStop(1,'rgba(255,255,255,0)')
    ctx.strokeStyle = g; ctx.lineWidth = rng(i*4.1)*1.5+0.3
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke()
  }
  if (progress > 0.7) {
    ctx.globalAlpha = (progress - 0.7) / 0.3
    ctx.fillStyle = planet.labelColor
    ctx.font = 'bold 18px "Orbitron", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`► ${planet.name}`, cx, cy - 12)
    ctx.font = '11px "Inter", sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.6)'
    ctx.fillText(planet.sub, cx, cy + 12)
    ctx.font = '9px "Space Mono", monospace'
    ctx.fillStyle = 'rgba(255,255,255,0.35)'
    ctx.fillText('[ ESC to cancel ]', cx, cy + 32)
  }
  ctx.restore()
}

export function StarMap({ lang = 'es' }: StarMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvasEl = canvasRef.current
    if (!canvasEl) return
    const canvas: HTMLCanvasElement = canvasEl
    const ctxOrNull = canvas.getContext('2d')
    if (!ctxOrNull) return
    const ctx: CanvasRenderingContext2D = ctxOrNull
    const planets = makePlanets(lang)
    const bgStars = makeStars(160)

    let animId = 0
    let navTimer = 0
    let lastTime: number | null = null
    let hyperspaceTarget: Planet | null = null
    let hyperspaceProgress = 0
    let hyperspaceActive = false
    let hyperspaceNavigating = false
    let planetPositions: { x:number; y:number }[] = planets.map(_p => ({ x: 0, y: 0 }))
    let currentPScale = 1

    const W = () => canvas.getBoundingClientRect().width
    const H = () => canvas.getBoundingClientRect().height

    function resize() {
      const dpr = window.devicePixelRatio || 1
      const w = W(), h = H()
      canvas.width  = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    function handleClick(e: MouseEvent) {
      if (hyperspaceActive) return
      const rect = canvas.getBoundingClientRect()
      const mx = e.clientX - rect.left, my = e.clientY - rect.top
      planets.forEach((p, i) => {
        if (Math.hypot(mx - planetPositions[i].x, my - planetPositions[i].y) < p.r * currentPScale + 14) {
          hyperspaceTarget = p; hyperspaceProgress = 0; hyperspaceActive = true
        }
      })
    }
    function handleMouseMove(e: MouseEvent) {
      const rect = canvas.getBoundingClientRect()
      const mx = e.clientX - rect.left, my = e.clientY - rect.top
      const hit = planets.some((p,i) => Math.hypot(mx - planetPositions[i].x, my - planetPositions[i].y) < p.r * currentPScale + 14)
      canvas.style.cursor = hit ? 'pointer' : 'default'
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') { hyperspaceActive = false; hyperspaceProgress = 0; hyperspaceTarget = null; hyperspaceNavigating = false }
    }
    canvas.addEventListener('click', handleClick)
    canvas.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('keydown', handleKeyDown)

    const ORBIT_COLORS = [
      'rgba(255,213,79,0.18)', 'rgba(79,195,247,0.18)',
      'rgba(186,104,200,0.18)', 'rgba(102,187,106,0.18)',
    ]

    function frame(ts: number) {
      if (!lastTime) lastTime = ts
      const dt = Math.min((ts - lastTime) / 1000, 0.05)
      lastTime = ts
      const w = W(), h = H(), t = ts / 1000
      ctx.clearRect(0, 0, w, h)

      const bg = ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)*0.7)
      bg.addColorStop(0,'#0e0e3a'); bg.addColorStop(0.5,'#06061a'); bg.addColorStop(1,'#02020c')
      ctx.fillStyle = bg; ctx.fillRect(0,0,w,h)

      bgStars.forEach(s => {
        const alpha = s.a * (0.7 + 0.3 * Math.sin(t * s.twinkle + s.x * 100))
        ctx.fillStyle = `rgba(255,255,255,${alpha})`
        ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI*2); ctx.fill()
      })

      const cx = w/2, cy = h/2
      const orbitScale = Math.min(0.35 * w / 255, 0.44 * h / 102, 3.0)
      const pScale = Math.sqrt(orbitScale)
      currentPScale = pScale

      planets.forEach((p,i) => drawOrbit(ctx, cx, cy, p, ORBIT_COLORS[i], orbitScale))
      planets.forEach(p => { p.angle += (2*Math.PI/p.period)*dt })
      planetPositions = planets.map(p => ({
        x: cx + p.orbitRx * orbitScale * Math.cos(p.angle),
        y: cy + p.orbitRy * orbitScale * Math.sin(p.angle),
      }))

      planets
        .map((p,i) => ({ p, pos: planetPositions[i] }))
        .sort((a,b) => a.pos.y - b.pos.y)
        .forEach(({ p, pos }) => {
          const r = p.r * pScale
          drawPlanet(ctx, pos.x, pos.y, p, r)
          drawLabel(ctx, pos.x, pos.y, p, r)
        })

      drawCentralStar(ctx, cx, cy, t, orbitScale)

      ctx.textAlign='left'; ctx.fillStyle='rgba(255,255,255,0.28)'
      ctx.font='8px "Space Mono",monospace'; ctx.fillText('SYS: diego.roble.do',14,20)
      ctx.fillStyle='rgba(255,255,255,0.18)'; ctx.fillText('SECTOR: Sistema Robledo · 4 mundos',14,32)
      ctx.textAlign='right'; ctx.fillStyle='rgba(255,255,255,0.25)'
      ctx.fillText('Click a planet to travel ›', w-14, h-12)

      if (hyperspaceActive && hyperspaceTarget) {
        if (!hyperspaceNavigating) {
          hyperspaceProgress += dt * 0.6
          if (hyperspaceProgress >= 1) hyperspaceProgress = 1
        }
        drawHyperspace(ctx, w, h, hyperspaceProgress, hyperspaceTarget)
        if (hyperspaceProgress >= 1 && !hyperspaceNavigating) {
          hyperspaceNavigating = true
          const { href, labelColor, name, sub } = hyperspaceTarget
          navTimer = window.setTimeout(() => {
            sessionStorage.setItem('hyperspace-arrival', JSON.stringify({ color: labelColor, name, sub }))
            window.location.href = href
          }, 2000)
        }
      }
      animId = requestAnimationFrame(frame)
    }
    animId = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(animId)
      clearTimeout(navTimer)
      canvas.removeEventListener('click', handleClick)
      canvas.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', resize)
    }
  }, [lang])

  return (
    <canvas
      ref={canvasRef}
      style={{ display:'block', width:'100%', height:'100vh', background:'#06060f' }}
    />
  )
}

export default StarMap
