import { FileText, FolderOpen, Image as ImageIcon, SquareArrowOutUpRight } from 'lucide-react'
import type { Step } from '../../../shared/agent'
import { madeFiles } from '../../../shared/madeFiles'
import { hob } from '../api'
import { fileManager } from '../../../shared/platform'
import { t } from '../../../shared/i18n'
import { ChartCard } from './ChartCard'
import { canPreview, previewFile } from './Preview'

const IMAGE = /\.(png|jpe?g|gif|webp|svg)$/i
const CHART = /\.chart\.json$/i
const name = (p: string) => p.split(/[\\/]/).pop() ?? p

export { madeFiles }
export const isChart = (f: string) => CHART.test(f)

/** Wainscot's own charts: drawn live, not a file to open */
export function Charts({ paths, className = 'my-3' }: { paths: string[]; className?: string }) {
  if (!paths.length) return null
  return <div className={`${className} space-y-2`}>{paths.map((f) => <div key={f} className="overflow-hidden rounded-card border border-line bg-surface"><ChartCard path={f} /></div>)}</div>
}

/** Files the agent created or changed, other than charts: below the reply text. */
export function FileCards({ steps, reply }: { steps: Step[]; reply: string }) {
  const files = madeFiles(steps, reply).filter((f) => !isChart(f))
  if (!files.length) return null
  const reveal = t('Show in {app}', { app: fileManager(hob.platform) })
  return (
    <div className="mt-3 space-y-2">
      {files.map((f) => {
        const image = IMAGE.test(f)
        const Icon = image ? ImageIcon : FileText
        return (
          <div key={f} data-testid="file-card" className="overflow-hidden rounded-card border border-line bg-surface">
            {image && <button className="block w-full cursor-zoom-in" title={t('Preview')} onClick={() => previewFile(f)}><img data-testid="file-image" src={hob.fileUrl(f)} alt={name(f)} className="block max-h-96 w-full bg-white object-contain" /></button>}
            <div className="flex items-center gap-2 px-3 py-2 text-ui">
              <Icon size={16} strokeWidth={1.75} className="shrink-0 text-ink-soft" />
              <button data-testid="file-open-name" title={canPreview(f) ? t('Preview') : t('Open')} onClick={() => previewFile(f)} className="min-w-0 flex-1 truncate text-start hover:underline underline-offset-2">{name(f)}</button>
              <button onClick={() => void hob.files.open(f)} className="inline-flex items-center gap-1 rounded-control px-2 py-1 text-ink-soft hover:bg-line/70 hover:text-ink"><SquareArrowOutUpRight size={14} />{t('Open')}</button>
              <button onClick={() => void hob.files.show(f)} className="inline-flex items-center gap-1 rounded-control px-2 py-1 text-ink-soft hover:bg-line/70 hover:text-ink"><FolderOpen size={14} />{reveal}</button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
