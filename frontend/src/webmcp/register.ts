import { tools } from './tools'

export type WebMcpMode = 'natif' | 'polyfill' | 'absent'

type ModelContext = WebMCP.ModelContext

/** Enregistre les outils ; ils disparaissent quand le signal est interrompu. */
export async function registerTools(modelContext: ModelContext, signal: AbortSignal) {
  for (const tool of tools) {
    await modelContext.registerTool(tool, { signal })
  }
}

/** « natif » si le navigateur fournit `document.modelContext`, « absent » sinon (jamais de polyfill implicite). */
export function detectMode(doc: Pick<Document, 'modelContext'> | undefined): 'natif' | 'absent' {
  return doc?.modelContext ? 'natif' : 'absent'
}

// État partagé entre le démarrage (voie native) et la page /webmcp (voie polyfill).
let mode: WebMcpMode = 'absent'
let controller: AbortController | null = null
const listeners = new Set<() => void>()

function setMode(next: WebMcpMode) {
  mode = next
  for (const listener of listeners) listener()
}

export const getMode = () => mode
export const getServerMode = (): WebMcpMode => 'absent'
export function subscribeMode(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Voie native : aucun repli silencieux, une erreur d’enregistrement remonte à l’appelant. */
export async function enableNative(doc: Pick<Document, 'modelContext'> = document): Promise<WebMcpMode> {
  if (controller) return mode
  if (detectMode(doc) === 'absent') return mode
  const next = new AbortController()
  controller = next
  try {
    await registerTools(doc.modelContext!, next.signal)
  } catch (error) {
    next.abort()
    controller = null
    throw error
  }
  setMode('natif')
  return mode
}

/** Voie polyfill : le code n’est téléchargé qu’à l’appel. Ne remplace jamais une API native. */
export async function enablePolyfill(): Promise<WebMcpMode> {
  if (controller) return mode
  if (detectMode(document) === 'absent') {
    const { installWebMCP } = await import('@w3c/webmcp-polyfill')
    installWebMCP()
    if (detectMode(document) === 'absent') {
      throw new Error('Le polyfill WebMCP n’a pas pu s’installer (contexte non sécurisé ?).')
    }
    const next = new AbortController()
    controller = next
    try {
      await registerTools(document.modelContext!, next.signal)
    } catch (error) {
      next.abort()
      controller = null
      throw error
    }
    setMode('polyfill')
    return mode
  }
  return enableNative(document)
}

/** Retire les outils du polyfill (démontage de la page). Les outils natifs restent en place. */
export function disablePolyfill() {
  if (mode !== 'polyfill') return
  controller?.abort()
  controller = null
  setMode('absent')
}
