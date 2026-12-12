import { profile } from '../content/profile'
import { findProject, projects } from '../content/projects'
import type { Block, Project } from '../content/types'

const siteUrl = 'https://julienhome.com'

type ToolInput = Record<string, unknown>

export type ReadOnlyTool = {
  name: string
  title: string
  description: string
  inputSchema: object
  annotations: { readOnlyHint: true }
  execute: (input: ToolInput) => unknown
}

function blockText(block: Block) {
  return typeof block === 'string' ? block : `${block.caption}\n${block.code}`
}

export function listProjects() {
  return {
    projects: projects.map((project) => ({
      slug: project.slug,
      name: project.name,
      summary: project.summary,
      period: project.period,
      stack: project.stack,
      url: `${siteUrl}/projets/${project.slug}`,
    })),
  }
}

function describeProject(project: Project) {
  return {
    slug: project.slug,
    name: project.name,
    title: project.title,
    tagline: project.tagline,
    context: project.context,
    period: project.period,
    role: project.role,
    stack: project.stack,
    links: project.links,
    url: `${siteUrl}/projets/${project.slug}`,
    sections: project.sections.map((section) => ({
      heading: section.heading,
      text: section.blocks.map(blockText),
    })),
  }
}

export function getProject(input: ToolInput) {
  const slug = input.slug
  if (typeof slug !== 'string' || slug === '') {
    throw new Error('Le paramètre « slug » est obligatoire (chaîne de caractères).')
  }
  const project = findProject(slug)
  if (!project) {
    const known = projects.map((candidate) => candidate.slug).join(', ')
    throw new Error(`Projet inconnu : « ${slug} ». Slugs disponibles : ${known}.`)
  }
  return describeProject(project)
}

export function getPublicLinks() {
  return {
    links: [
      { label: 'GitHub', url: profile.github },
      { label: 'LinkedIn', url: profile.linkedin },
      { label: 'Code source du site', url: profile.repository },
      { label: 'Formulaire de contact', url: `${siteUrl}/#contact` },
    ],
  }
}

export const tools: ReadOnlyTool[] = [
  {
    name: 'list_projects',
    title: 'Lister les projets',
    description: 'Présente chaque projet avec son identifiant, son nom, son résumé, sa période et les technologies utilisées.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true },
    execute: () => listProjects(),
  },
  {
    name: 'get_project',
    title: 'Détail d’un projet',
    description: 'Affiche la fiche d’un projet à partir de son identifiant (slug) fourni par list_projects.',
    inputSchema: {
      type: 'object',
      properties: { slug: { type: 'string', description: 'Identifiant du projet, par exemple « tima ».' } },
      required: ['slug'],
    },
    annotations: { readOnlyHint: true },
    execute: (input) => getProject(input),
  },
  {
    name: 'get_public_links',
    title: 'Liens publics',
    description: 'Donne accès à mes profils GitHub et LinkedIn, au dépôt du site et au formulaire de contact.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true },
    execute: () => getPublicLinks(),
  },
]
