import { findProject } from './content/projects'
import { profile } from './content/profile'

export type PageMeta = {
  title: string
  description: string
  /** Pages à ne pas référencer (administration, 404). */
  noindex?: boolean
}

const siteName = profile.name

export const notFoundMeta: PageMeta = {
  title: `Page introuvable · ${siteName}`,
  description: 'Cette page n’existe pas.',
  noindex: true,
}

export function metaFor(path: string): PageMeta {
  if (path === '/') {
    return {
      title: `${siteName}, développeur full-stack Java et React`,
      description:
        'Développeur full-stack Java, Spring Boot et React, je recherche un CDI en Île-de-France. Découvrez mon travail sur Tima chez Takima et mes applications hébergées sur Raspberry Pi.',
    }
  }
  if (path === '/parcours') {
    return {
      title: `Parcours · ${siteName}`,
      description:
        'Mon stage de développeur full-stack chez Takima, mes compétences en Java et React et ma formation en informatique à l’Université Paris Cité.',
    }
  }
  if (path === '/webmcp') {
    return {
      title: `WebMCP · ${siteName}`,
      description:
        'Découvrez comment un assistant peut consulter mes projets et retrouver mes coordonnées dans votre navigateur grâce à WebMCP.',
    }
  }
  if (path === '/admin') {
    return { title: `Messages · ${siteName}`, description: 'Administration des messages.', noindex: true }
  }
  const project = path.startsWith('/projets/') ? findProject(path.slice('/projets/'.length)) : undefined
  if (project) {
    return { title: `${project.title} · ${siteName}`, description: project.tagline }
  }
  return notFoundMeta
}
