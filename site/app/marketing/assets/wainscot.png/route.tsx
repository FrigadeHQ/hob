import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

export const dynamic = 'force-static'

// Keep the original 1200 × 630 artwork. Replace the wordmark, link label and composer together.
export function GET() {
  const assets = join(process.cwd(), 'public/marketing/assets')
  const original = readFileSync(join(assets, 'og-image.png')).toString('base64')
  const wordmark = readFileSync(join(assets, 'wainscot-wordmark.svg')).toString('base64')
  return new ImageResponse(
    <div style={{ display: 'flex', width: 1200, height: 630 }}>
      <img width="1200" height="630" src={`data:image/png;base64,${original}`} />
      <div style={{ position: 'absolute', display: 'flex', left: 124, top: 65, background: 'white', padding: 4 }}>
        <img width="214" height="36" src={`data:image/svg+xml;base64,${wordmark}`} />
      </div>
      <div style={{ position: 'absolute', left: 72, top: 514, width: 115, height: 49, borderRadius: 9,
        background: '#8858ff', color: 'white', justifyContent: 'center', alignItems: 'center', fontSize: 18 }}>
        Wainscot
      </div>
      <div style={{ position: 'absolute', left: 901, top: 586, width: 240, height: 16,
        background: 'white', color: '#837b75', alignItems: 'center', fontSize: 9 }}>
        Ask Wainscot anything, or drop files here
      </div>
    </div>,
    { width: 1200, height: 630 },
  )
}
