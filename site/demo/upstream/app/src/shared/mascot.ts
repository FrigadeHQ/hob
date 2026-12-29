/**
 * Wainscot's face, in pixels on a 60×60 grid, drawn over the body artwork (assets/hob-body.png).
 * Shared by the app (animated) and the icon script.
 */
export type Expression = 'smile' | 'skeptical' | 'blink' | 'neutral' | 'neutral-blink' | 'content' | 'wink' | 'laugh'
export type Rect = { x: number; y: number; w: number; h: number; fill: string }

const INK = '#1C1B22'

/** Wainscot's colour. The body art is grey; this is what its main tone becomes. */
export const BODY_COLOR = '#A9A5D9'
/** the art's main grey, measured from the PNG */
const ART_GREY = [189, 186, 182]

/** an feColorMatrix that colours the grey art: each channel scaled, so the rim and shading keep their depth */
export function tintMatrix(hex = BODY_COLOR): string {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const [r, g, b] = rgb.map((c, i) => +(c / ART_GREY[i]).toFixed(3))
  return `${r} 0 0 0 0 0 ${g} 0 0 0 0 0 ${b} 0 0 0 0 0 1 0`
}

/** the face, shifted (dx, dy) on the fine grid to look somewhere; whole units keep it pixel-sharp */
export function faceRects(e: Expression, dx = 0, dy = 0): Rect[] {
  const ink = (x: number, y: number, w: number, h: number): Rect => ({ x: x + dx, y: y + dy, w, h, fill: INK })
  const closed = e === 'blink' || e === 'neutral-blink' || e === 'content'
  const eyes = e === 'laugh'
    ? [ink(15, 29, 1, 2), ink(16, 27, 3, 2), ink(19, 29, 1, 2), ink(40, 29, 1, 2), ink(41, 27, 3, 2), ink(44, 29, 1, 2)]
    : [ink(15, closed ? 29 : 27, 5, closed ? 2 : 5), ink(40, closed || e === 'wink' ? 29 : 27, 5, closed || e === 'wink' ? 2 : 5)]
  // the mouth moves less than the eyes: it's lower on the face
  const mx = Math.round(dx / 2)
  const my = Math.round(dy / 2)
  const m = (x: number, y: number, w: number, h: number): Rect => ({ x: x + mx, y: y + my, w, h, fill: INK })
  const mouth = e === 'laugh'
    ? [m(24, 33, 12, 2), m(25, 35, 10, 2), m(27, 37, 6, 1)]
    : e === 'smile' || e === 'blink' || e === 'content' || e === 'wink'
    ? [m(25, 35, 10, 2), m(23, 33, 2, 2), m(35, 33, 2, 2)]
    : [m(24, 33, 12, 2)]
  // the skeptical look: one eyebrow up, over the right eye
  const brow = e === 'skeptical' ? [ink(41, 21, 3, 2), ink(39, 23, 2, 2), ink(44, 23, 2, 2)] : []
  return [...eyes, ...brow, ...mouth]
}
