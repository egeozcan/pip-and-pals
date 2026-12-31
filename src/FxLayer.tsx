import { useEffect, useRef } from 'react'
import { fx, type Particle } from './fx'

function drawShape(c: CanvasRenderingContext2D, p: Particle, k: number) {
  switch (p.shape) {
    case 'star': {
      const r = p.r * (1 - k * 0.55)
      c.beginPath()
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        const q = i % 2 ? r * 0.4 : r
        if (i === 0) c.moveTo(Math.cos(a) * q, Math.sin(a) * q)
        else c.lineTo(Math.cos(a) * q, Math.sin(a) * q)
      }
      c.closePath()
      c.fill()
      break
    }
    case 'puff':
      c.beginPath()
      c.arc(0, 0, p.r * (0.45 + k * 0.75), 0, Math.PI * 2)
      c.fill()
      break
    case 'dot':
      c.beginPath()
      c.arc(0, 0, p.r * 0.55, 0, Math.PI * 2)
      c.fill()
      break
    case 'ring':
      c.lineWidth = Math.max(1, 5.5 * (1 - k))
      c.beginPath()
      c.arc(0, 0, 10 + p.r * k, 0, Math.PI * 2)
      c.stroke()
      break
    case 'paper':
      c.scale(1, Math.sin(p.age / 120 + p.r))
      c.fillRect(-p.r * 0.55, -p.r * 0.85, p.r * 1.1, p.r * 1.7)
      break
    case 'heart': {
      const s = p.r * (1 - k * 0.35)
      c.beginPath()
      c.moveTo(0, s * 0.6)
      c.bezierCurveTo(-s * 1.2, -s * 0.2, -s * 0.7, -s * 1.2, 0, -s * 0.4)
      c.bezierCurveTo(s * 0.7, -s * 1.2, s * 1.2, -s * 0.2, 0, s * 0.6)
      c.fill()
      break
    }
  }
}

export function FxLayer() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let parts: Particle[] = []
    let raf = 0
    let last = 0
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(window.innerWidth * dpr)
      canvas.height = Math.round(window.innerHeight * dpr)
    }
    resize()
    window.addEventListener('resize', resize)

    const step = (now: number) => {
      const dt = Math.min(48, Math.max(4, now - last))
      last = now
      const s = dt / 1000

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      parts = parts.filter((p) => {
        p.age += dt
        return p.age < p.life
      })

      for (const p of parts) {
        if (p.age < 0) continue
        const k = p.age / p.life
        p.vy += p.g * s
        p.vx *= Math.max(0, 1 - p.drag * s)
        p.vy *= Math.max(0, 1 - p.drag * s)
        p.x += p.vx * s
        p.y += p.vy * s
        p.rot += p.spin * s

        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.globalAlpha = p.fade === 'late' ? Math.min(1, (1 - k) * 3) : Math.max(0, 1 - k * k)
        ctx.fillStyle = p.color
        ctx.strokeStyle = p.color
        drawShape(ctx, p, k)
        ctx.restore()
      }

      if (parts.length) {
        raf = requestAnimationFrame(step)
      } else {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        raf = 0
      }
    }

    const unsub = fx.subscribe((batch) => {
      parts.push(...batch)
      if (parts.length > 360) parts.splice(0, parts.length - 360)
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(step)
      }
    })

    return () => {
      unsub()
      window.removeEventListener('resize', resize)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return <canvas ref={ref} className="fx-layer" aria-hidden="true" />
}
