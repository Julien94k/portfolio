import { useEffect, useState, useSyncExternalStore } from 'react'

import { disablePolyfill, enablePolyfill, getMode, getServerMode, subscribeMode, type WebMcpMode } from '../webmcp/register'
import { tools } from '../webmcp/tools'

const labels: Record<WebMcpMode, string> = {
  natif: 'natif',
  polyfill: 'polyfill',
  absent: 'absent',
}

const explanations: Record<WebMcpMode, string> = {
  natif: 'Votre navigateur prend en charge WebMCP. Les outils sont déjà disponibles.',
  polyfill: 'Les outils sont disponibles grâce au module de compatibilité du W3C (polyfill).',
  absent: 'Votre navigateur ne prend pas en charge WebMCP. Vous pouvez activer le module de compatibilité (polyfill) pour essayer les outils.',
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
          J’ai intégré trois outils WebMCP pour qu’un assistant dans votre navigateur puisse consulter mes projets et retrouver mes coordonnées.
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
            Les outils consultent uniquement les informations publiques déjà présentes dans la page, sans modifier le contenu ni contacter le serveur.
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
            <li>WebMCP est une proposition expérimentale d’un groupe communautaire du W3C.</li>
            <li>
              La prise en charge dépend de votre navigateur et de ses réglages. L’API a déjà évolué en passant de <code>navigator.modelContext</code> à <code>document.modelContext</code>.
            </li>
            <li>
              Le module de compatibilité permet de tester les outils depuis la console du navigateur. Il ne connecte pas automatiquement un assistant à la page.
            </li>
            <li>Je pourrai adapter ou retirer cette démonstration si l’API évolue.</li>
          </ul>
        </div>
      </section>
    </div>
  )
}
