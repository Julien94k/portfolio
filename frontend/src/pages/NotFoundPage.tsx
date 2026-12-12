import { Link } from '../router/router'

export function NotFoundPage() {
  return (
    <section className="wrap not-found enter">
      <h1>Cette page n’existe pas</h1>
      <p>Le lien est peut-être obsolète ou l’adresse incorrecte.</p>
      <p>
        <Link href="/">Revenir à l’accueil</Link>
      </p>
    </section>
  )
}
