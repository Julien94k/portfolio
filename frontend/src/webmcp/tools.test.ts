import { describe, expect, it } from 'vitest'

import { projects } from '../content/projects'
import { profile } from '../content/profile'
import { detectMode, registerTools } from './register'
import { getProject, getPublicLinks, listProjects, tools } from './tools'

function fakeModelContext() {
  const registered = new Set<string>()
  const modelContext = {
    registerTool(tool: { name: string }, options?: { signal?: AbortSignal }) {
      if (registered.has(tool.name)) return Promise.reject(new Error('doublon'))
      registered.add(tool.name)
      options?.signal?.addEventListener('abort', () => registered.delete(tool.name))
      return Promise.resolve()
    },
  }
  return { registered, modelContext: modelContext as unknown as WebMCP.ModelContext }
}

describe('outils', () => {
  it('sont tous en lecture seule', () => {
    expect(tools.map((tool) => tool.name)).toEqual(['list_projects', 'get_project', 'get_public_links'])
    for (const tool of tools) expect(tool.annotations.readOnlyHint).toBe(true)
  })

  it('list_projects renvoie chaque projet publié', () => {
    const { projects: listed } = listProjects()
    expect(listed.map((project) => project.slug)).toEqual(projects.map((project) => project.slug))
    expect(listed[0]).toMatchObject({ name: projects[0].name, stack: projects[0].stack })
  })

  it('get_project renvoie le détail d’un projet', () => {
    const detail = getProject({ slug: projects[0].slug })
    expect(detail).toMatchObject({ slug: projects[0].slug, title: projects[0].title, role: projects[0].role })
    expect(detail.sections.length).toBe(projects[0].sections.length)
  })

  it('get_project refuse un slug inconnu ou absent', () => {
    expect(() => getProject({ slug: 'nexiste-pas' })).toThrow(/Projet inconnu/)
    expect(() => getProject({})).toThrow(/slug/)
  })

  it('get_public_links ne renvoie que des liens publics', () => {
    const urls = getPublicLinks().links.map((link) => link.url)
    expect(urls).toEqual(expect.arrayContaining([profile.github, profile.linkedin, profile.repository]))
    expect(urls.every((url) => url.startsWith('https://'))).toBe(true)
  })
})

describe('enregistrement', () => {
  it('enregistre les trois outils puis les retire à l’abandon', async () => {
    const { registered, modelContext } = fakeModelContext()
    const controller = new AbortController()
    await registerTools(modelContext, controller.signal)
    expect([...registered]).toEqual(['list_projects', 'get_project', 'get_public_links'])
    controller.abort()
    expect(registered.size).toBe(0)
  })

  it('detectMode ne propose le mode natif que si modelContext existe', () => {
    expect(detectMode(undefined)).toBe('absent')
    expect(detectMode({})).toBe('absent')
    expect(detectMode({ modelContext: fakeModelContext().modelContext })).toBe('natif')
  })
})
