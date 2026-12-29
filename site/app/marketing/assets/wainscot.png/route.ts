import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export const dynamic = 'force-static'

// Use the finished artwork so prerendering never needs an SVG renderer.
export function GET() {
  const image = readFileSync(join(process.cwd(), 'content/wainscot.png.base64'), 'utf8')
  return new Response(Buffer.from(image, 'base64'), {
    headers: { 'Content-Type': 'image/png' },
  })
}
