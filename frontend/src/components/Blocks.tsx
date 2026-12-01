import type { Block } from '../content/types'

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, index) =>
        typeof block === 'string' ? (
          <p key={index}>{block}</p>
        ) : (
          <figure key={index} className="code">
            {/* Les longues lignes défilent : le bloc doit pouvoir recevoir le focus pour défiler au clavier. */}
            <pre tabIndex={0} role="group" aria-label={`Extrait de code ${block.language}`}>
              <code data-language={block.language}>{block.code}</code>
            </pre>
            <figcaption>{block.caption}</figcaption>
          </figure>
        ),
      )}
    </>
  )
}
