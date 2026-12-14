import { useEffect, useRef } from 'react'
import { Box, useComputedColorScheme } from '@mantine/core'

/**
 * Animated "world" backdrop: the top edge of a slowly-rotating dotted globe
 * with short data-transfer traces arcing between points. Ported from the
 * SynMax Briefing full-design mockup and used as the Editorial hero's default
 * background. Purely decorative (`aria-hidden`) and honours
 * `prefers-reduced-motion` by drawing a single static frame.
 *
 * Colours are read from the active theme's palette CSS variables so the
 * backdrop re-tints with brand/scheme: dots use `--color-text-secondary`,
 * the arcs use `--color-primary`.
 */
export interface GlobeBackdropProps {
  /** Overall opacity of the canvas. */
  opacity?: number
  /** Multiplier on the globe radius. Larger = flatter, gentler sweep. */
  radiusScale?: number
  /** Y (px) where the globe apex sits; the horizon crests near here. */
  apexY?: number
  style?: React.CSSProperties
}

export function GlobeBackdrop({
  opacity = 0.65,
  radiusScale = 1,
  apexY = 130,
  style,
}: GlobeBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // Re-resolve palette colours when the scheme flips.
  const colorScheme = useComputedColorScheme('dark')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Colors come straight from the active theme's palette tokens — no literals.
    // (These custom properties are always set by the brand theme, so no fallback.)
    const cs = getComputedStyle(canvas)
    const dotColor = cs.getPropertyValue('--color-text-secondary').trim()
    const arcColor = cs.getPropertyValue('--color-primary').trim()

    const still =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let raf = 0
    let last = 0
    let drawn = false
    const arcs: { s: number; d: number; p?: [number, number]; q?: [number, number] }[] = []

    const rnd = (a: number, b: number) => a + Math.random() * (b - a)
    const vec = (phi: number, l: number): [number, number, number] => [
      Math.cos(phi) * Math.sin(l),
      Math.sin(phi),
      Math.cos(phi) * Math.cos(l),
    ]

    const draw = (t: number) => {
      const W = canvas.clientWidth
      const H = canvas.clientHeight
      if (!W || !H) return false
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr)
        canvas.height = Math.round(H * dpr)
      }
      const g = canvas.getContext('2d')
      if (!g) return false
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, W, H)

      // Top edge of a globe: centre far below the band, apex right of centre so
      // the horizon slants up to the right. The raw radius keys off the canvas
      // size (mockup formula), but we clamp it per breakpoint so very wide or
      // very tall containers don't blow the sweep up, and lift the apex on
      // smaller screens so the crest stays near the top. `cy = apex + R` keeps
      // the apex pinned regardless of radius.
      const phone = W < 600
      const tablet = W >= 600 && W < 1024
      // Radius stays proportional to width so the sweep is self-similar (looks
      // the same at 1024 vs 1440). The height term is capped to 1.7·W so a tall,
      // stacked phone/tablet hero can't inflate the globe. Apex lifts on smaller
      // screens to keep the crest near the top.
      const apex = phone ? 80 : tablet ? 110 : apexY
      const R = Math.max(1.15 * W, Math.min(2.8 * H, 1.7 * W)) * radiusScale
      const cx = 0.78 * W
      const cy = apex + R
      const tilt = 0.3
      const ca = Math.cos(tilt)
      const sa = Math.sin(tilt)
      const rot = t * 0.012
      const gap = 15
      const dphi = gap / R
      const proj = (ux: number, uy: number, uz: number, lift: number): [number, number, number] => {
        const y = uy * ca + uz * sa
        const z = -uy * sa + uz * ca
        return [cx + ux * R * lift, cy - y * R * lift, z]
      }

      g.fillStyle = dotColor
      for (let i = 0, phi = 0.3; phi < 1.27; phi += dphi, i++) {
        const sp = Math.sin(phi)
        const cp = Math.cos(phi)
        const n = Math.max(8, Math.round((2 * Math.PI * R * cp) / gap))
        const dl = (2 * Math.PI) / n
        const k1 = Math.floor((1.57 - rot) / dl)
        for (let k = Math.ceil((-1.57 - rot) / dl); k <= k1; k++) {
          const L = k * dl
          const l = L + rot
          const sx = cx + R * cp * Math.sin(l)
          if (sx < -4 || sx > W + 4) continue
          const uz = cp * Math.cos(l)
          const z = -sp * sa + uz * ca
          if (z <= 0) continue
          const sy = cy - (sp * ca + uz * sa) * R
          if (sy < -4 || sy > H + 4) continue
          if (Math.sin(L * 5 + i * 0.21) * Math.sin(L * 3 - i * 0.13) < -0.22) continue
          g.globalAlpha = 0.2 + 0.45 * (1 - z)
          g.fillRect(sx, sy, 2.2, 1.3)
        }
      }

      // Data transfers: short traces travelling along raised great-circle arcs.
      while (arcs.length < 6) arcs.push({ s: t - rnd(0, 6), d: 0 })
      g.strokeStyle = arcColor
      g.fillStyle = arcColor
      g.lineWidth = 1.2
      arcs.forEach((a) => {
        let head = a.d ? (t - a.s) / a.d : 2
        if (head > 1.5 || !a.p || !a.q) {
          a.s = t
          a.d = rnd(4, 7)
          a.p = [rnd(0.5, 1.1), rnd(-0.6, 0.45) - rot]
          a.q = [rnd(0.5, 1.1), rnd(-0.6, 0.45) - rot]
          head = 0
        }
        const A = vec(a.p[0], a.p[1] + rot)
        const B = vec(a.q[0], a.q[1] + rot)
        const w = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])))
        const sw = Math.sin(w)
        if (sw < 0.02) return
        const at = (u: number) => {
          const f1 = Math.sin((1 - u) * w) / sw
          const f2 = Math.sin(u * w) / sw
          return proj(
            f1 * A[0] + f2 * B[0],
            f1 * A[1] + f2 * B[1],
            f1 * A[2] + f2 * B[2],
            1 + 0.045 * Math.sin(Math.PI * u),
          )
        }
        const u1 = Math.min(1, head)
        const u0 = Math.max(0, head - 0.45)
        for (let j = 0; j < 20 && u1 > u0; j++) {
          const m = u0 + ((u1 - u0) * j) / 20
          const n2 = u0 + ((u1 - u0) * (j + 1)) / 20
          const P = at(m)
          const Q = at(n2)
          g.globalAlpha = (0.55 * (j + 1)) / 20
          g.beginPath()
          g.moveTo(P[0], P[1])
          g.lineTo(Q[0], Q[1])
          g.stroke()
        }
        const E = at(0)
        const F = at(1)
        g.globalAlpha = 0.5 * Math.max(0, 1 - head)
        g.beginPath()
        g.arc(E[0], E[1], 2.5, 0, 7)
        g.fill()
        if (head >= 1) {
          g.globalAlpha = 0.6 * (1.5 - head) * 2
          g.beginPath()
          g.arc(F[0], F[1], 2.5 + (head - 1) * 10, 0, 7)
          g.stroke()
        }
      })
      g.globalAlpha = 1
      return true
    }

    const frame = (ts: number) => {
      if (!(still && drawn)) raf = requestAnimationFrame(frame)
      if (document.hidden || ts - last < 33) return
      if (draw(still ? 3 : ts / 1000)) {
        last = ts
        drawn = true
      }
    }
    raf = requestAnimationFrame(frame)

    return () => cancelAnimationFrame(raf)
  }, [colorScheme, radiusScale, apexY])

  return (
    <Box
      component="canvas"
      ref={canvasRef}
      aria-hidden
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        opacity,
        // Not a palette color — this is a CSS mask alpha ramp (opaque → cut) that
        // fades the canvas out toward the bottom. `#000` is the mask's "keep"
        // channel, it never paints a visible color.
        WebkitMaskImage: 'linear-gradient(#000 72%, transparent)',
        maskImage: 'linear-gradient(#000 72%, transparent)',
        ...style,
      }}
    />
  )
}
