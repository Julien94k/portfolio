import type { Project } from '../content/types'
import { BrowserFrame, PhoneFrame } from './DeviceFrames'
import { DokkanBossIllustration } from './illustrations/DokkanBossIllustration'
import { JobRadarIllustration } from './illustrations/JobRadarIllustration'
import { PortfolioIllustration } from './illustrations/PortfolioIllustration'
import { TimaIllustration } from './illustrations/TimaIllustration'

const illustrations = {
  tima: TimaIllustration,
  jobradar: JobRadarIllustration,
  'dokkan-boss': DokkanBossIllustration,
  portfolio: PortfolioIllustration,
}

/**
 * Le visuel d'un projet sur sa tuile grise : la capture dans le bon appareil, qui déborde du cadre comme
 * sur une photo produit, sinon un schéma centré.
 */
export function ProjectVisual({
  project,
  decorative = false,
  large = false,
}: {
  project: Project
  decorative?: boolean
  large?: boolean
}) {
  const image = project.image
  const size = large ? ' media-large' : ''
  if (image) {
    const shot = { ...image, alt: decorative ? '' : image.alt }
    return (
      <div className={`media media-${image.kind}${size}`}>
        {image.kind === 'phone' ? (
          <PhoneFrame {...shot} />
        ) : (
          <BrowserFrame {...shot} url={project.links[0]?.href.replace(/^https?:\/\//, '') ?? ''} />
        )}
      </div>
    )
  }
  if (project.illustration) {
    const Illustration = illustrations[project.illustration]
    return (
      <div className={`media media-illustration${size}`} aria-hidden={decorative ? true : undefined}>
        <Illustration />
      </div>
    )
  }
  return null
}
