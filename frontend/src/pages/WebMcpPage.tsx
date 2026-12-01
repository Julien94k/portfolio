import { useEffect, useState, useSyncExternalStore } from 'react'

import { disablePolyfill, enablePolyfill, getMode, getServerMode, subscribeMode, type WebMcpMode } from '../webmcp/register'
import { tools } from '../webmcp/tools'

const labels: Record<WebMcpMode, string> = {
  natif: 'natif',
  polyfill: 'polyfill',
  absent: 'absent',
}

const explanations: Record<WebMcpMode, string> = {
  natif: 'Votre navigateur fournit l’API : les outils sont enregistrés directement.',
  polyfill: 'Les outils passent par le polyfill du W3C, chargé après votre clic.',
  absent: 'Aucun outil n’est exposé pour le moment : votre navigateur ne fournit pas l’API et le polyfill n’est pas chargé.',
}

export function WebMcpPage() {
  const mode = useSyncExternalStore(subscribeMode, getMode, getServerMode)
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => disablePolyfill, [])

  async function activate() {
    setBusy(true)
    setFailure('')
    try {
      await enablePolyfill()
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'Activation impossible.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="wrap parcours">
      <header className="parcours-header enter">
        <h1>WebMCP</h1>
        <p className="lead">
          Une démonstration : ce portfolio expose trois outils en lecture seule à un agent qui tourne dans votre
          navigateur.
        </p>
      </header>

      <section className="row" data-reveal aria-labelledby="webmcp-mode">
        <h2 id="webmcp-mode" className="row-label">
          Mode actif
        </h2>
        <div className="row-body">
          <p>
            <strong data-testid="webmcp-mode">{labels[mode]}</strong>
          </p>
          <p role="status">{explanations[mode]}</p>
          {mode === 'absent' && (
            <p>
              <button type="button" className="button" onClick={activate} disabled={busy}>
                Activer le polyfill
              </button>
            </p>
          )}
          {failure && <p role="alert">{failure}</p>}
        </div>
      </section>

      <section className="row" data-reveal aria-labelledby="webmcp-outils">
        <h2 id="webmcp-outils" className="row-label">
          Les outils
        </h2>
        <div className="row-body">
          <p>
            Tous lisent le contenu déjà visible sur ce site. Aucun n’écrit quoi que ce soit et aucun n’appelle
            l’API du site.
          </p>
          <ul className="entry-list">
            {tools.map((tool) => (
              <li key={tool.name}>
                <code>{tool.name}</code> : {tool.description}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="row" data-reveal aria-labelledby="webmcp-limites">
        <h2 id="webmcp-limites" className="row-label">
          Limites
        </h2>
        <div className="row-body">
          <ul className="entry-list">
            <li>WebMCP est un brouillon d’un groupe communautaire du W3C, pas un standard, et il change vite.</li>
            <li>
              Côté navigateur, l’API n’existe pour l’instant que dans Chromium, derrière un drapeau ou un essai
              d’origine. Elle est passée de <code>navigator.modelContext</code> à <code>document.modelContext</code>.
            </li>
            <li>
              Le polyfill ne parle à aucun agent à lui seul : il permet d’enregistrer et d’appeler les outils depuis
              la page, par exemple dans la console.
            </li>
            <li>Cette page est susceptible d’être mise à jour ou retirée si l’API évolue.</li>
          </ul>
        </div>
      </section>
    </div>
  )
}
