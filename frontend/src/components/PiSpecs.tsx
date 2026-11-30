import { useQuery } from '@tanstack/react-query'

import { fetchStatus, type PiStatus } from '../api/status'

const decimal = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })
const GIB = 1024 ** 3

function uptime({ uptimeSeconds }: PiStatus): [string, string] {
  if (uptimeSeconds < 3_600) return [String(Math.max(1, Math.floor(uptimeSeconds / 60))), 'min']
  if (uptimeSeconds < 86_400) return [String(Math.floor(uptimeSeconds / 3_600)), 'h']
  const days = Math.floor(uptimeSeconds / 86_400)
  return [String(days), days > 1 ? 'jours' : 'jour']
}

/** Le Pi annonce 8 Go ; le noyau en voit un peu moins, d'où l'arrondi du total. */
function memory({ memoryUsedBytes, memoryTotalBytes }: PiStatus): [string, string] {
  return [decimal.format(memoryUsedBytes / GIB), `Go sur ${Math.round(memoryTotalBytes / GIB)}`]
}

/** Une mesure : la clé change avec la valeur, ce qui rejoue le fondu d'arrivée (voir `.value`). */
function Value({ text }: { text: string }) {
  return (
    <span key={text} className="value">
      {text}
    </span>
  )
}

/**
 * Les mesures du Pi qui sert le site, en grands chiffres comme une fiche technique. Les pages sont
 * statiques ; seules ces valeurs arrivent après coup, et leur absence n'empêche rien.
 */
export function PiSpecs() {
  const status = useQuery({ queryKey: ['status'], queryFn: fetchStatus, refetchInterval: 60_000 })
  const data = status.data
  const [upValue, upUnit] = data ? uptime(data) : ['…', '']
  const [memValue, memUnit] = data ? memory(data) : ['…', 'Go']

  return (
    <div className="specs">
      <p className="specs-head">
        <span>Raspberry Pi 5, chez moi</span>
        <span className="specs-live">
          {status.isError ? (
            'Hors ligne'
          ) : (
            <>
              <span className="live-dot" aria-hidden="true" /> En direct
            </>
          )}
        </span>
      </p>
      <dl className="specs-grid" aria-live="polite">
        <div>
          <dt>Processeur utilisé</dt>
          <dd>
            <Value text={data ? String(data.cpuPercent) : '…'} />
            <span className="unit">{' '}%</span>
          </dd>
        </div>
        <div>
          <dt>Mémoire utilisée</dt>
          <dd>
            <Value text={memValue} />
            <span className="unit">{' '}{memUnit}</span>
          </dd>
        </div>
        <div>
          <dt>Température</dt>
          <dd>
            <Value text={data?.temperatureCelsius != null ? decimal.format(data.temperatureCelsius) : '…'} />
            <span className="unit">{' '}°C</span>
          </dd>
        </div>
        <div>
          <dt>Allumé depuis</dt>
          <dd>
            <Value text={upValue} />
            <span className="unit">{' '}{upUnit}</span>
          </dd>
        </div>
      </dl>
      <p className="specs-note">
        {status.isError
          ? 'Les mesures sont indisponibles pour le moment. Le site, lui, reste en ligne.'
          : 'Mesures prises à l’instant, relues chaque minute.'}
      </p>
    </div>
  )
}
