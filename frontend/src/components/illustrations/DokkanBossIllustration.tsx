/** La bulle lit l’écran du jeu, puis affiche les dégâts estimés. Combat schématisé : rien du jeu n’est repris. */
export function DokkanBossIllustration() {
  return (
    <svg
      className="ill"
      viewBox="0 0 520 320"
      role="img"
      aria-label="Dokkan Boss lit le texte affiché sur le téléphone, reconnaît le combat, puis estime les dégâts que le personnage va recevoir."
    >
      <rect className="ill-paper" x="60" y="24" width="150" height="272" rx="20" />
      <rect className="ill-mark" x="76" y="44" width="118" height="26" rx="6" />
      <rect className="ill-bar ill-bar-strong" x="86" y="54" width="62" height="6" rx="3" />
      <circle className="ill-ring" cx="135" cy="126" r="34" />
      <path className="ill-line" d="M118 122 l12 6 M152 122 l-12 6 M122 142 h26" />
      <rect className="ill-bar" x="86" y="174" width="98" height="8" rx="4" />
      <rect className="ill-solid" x="86" y="174" width="60" height="8" rx="4" />
      {[86, 121, 156].map((x) => (
        <rect key={x} className="ill-paper" x={x} y="204" width="28" height="36" rx="6" />
      ))}
      <rect className="ill-bar" x="86" y="258" width="98" height="6" rx="3" />
      <rect className="ill-bar" x="86" y="272" width="64" height="6" rx="3" />

      <line className="ill-accent-line" x1="66" y1="92" x2="204" y2="92" />
      <circle className="ill-solid" cx="210" cy="92" r="22" />
      <path className="ill-chip-text" d="M201 92 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M205 92 a5 5 0 1 1 10 0 a5 5 0 1 1 -10 0" fillRule="evenodd" />

      <path className="ill-arrow" d="M246 92 h44 m-8 -6 l8 6 l-8 6" />
      <rect className="ill-paper" x="304" y="60" width="176" height="64" rx="12" />
      <text className="ill-title" x="320" y="87">
        Combat reconnu
      </text>
      <text className="ill-small" x="320" y="108">
        phase, tour, vie
      </text>

      <path className="ill-arrow" d="M392 132 v32 m-6 -8 l6 8 l6 -8" />
      <rect className="ill-mark" x="304" y="176" width="176" height="78" rx="12" />
      <text className="ill-title" x="320" y="204">
        Dégâts estimés
      </text>
      <text className="ill-small" x="320" y="226">
        attaque du boss
      </text>
      <text className="ill-small" x="320" y="243">
        moins la défense
      </text>
    </svg>
  )
}
