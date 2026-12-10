import { ContactForm } from '../components/ContactForm'
import { Desk } from '../components/Desk'
import { PiSpecs } from '../components/PiSpecs'
import { education, experiences, homelab, profile, testimonial } from '../content/profile'
import { Link } from '../router/router'

export function HomePage() {
  const degrees = education.filter((item) => item.degree)

  return (
    <>
      <Desk />
      <div className="wrap home">
      <section className="intro enter" aria-label="Présentation">
        <p className="status">
          <span className="live-dot" aria-hidden="true" />
          {profile.availability}
        </p>
        <p className="story">
          {profile.story.map(([text, strong]) => (strong ? <strong key={text}>{text}</strong> : text))}
        </p>
        <p className="hero-actions">
          <Link href="/#contact" className="button">
            M’écrire
          </Link>
          <Link href="/parcours" className="button button-quiet">
            Voir mon parcours
          </Link>
        </p>
      </section>

      <section className="section" aria-labelledby="experience-titre">
        <header className="section-head" data-reveal>
          <h2 id="experience-titre">Expérience et formation</h2>
          <p>
            Le détail est sur{' '}
            <Link href="/parcours" className="lien">
              la page Parcours
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </p>
        </header>
        <ol className="rows" data-reveal>
          {experiences.map((experience) => (
            <li key={experience.title}>
              <p className="rows-period">{experience.period}</p>
              <div>
                <h3>{experience.title}</h3>
                <p className="muted">
                  {experience.organization}, {experience.place}
                </p>
              </div>
            </li>
          ))}
          {degrees.map((item) => (
            <li key={item.title}>
              <p className="rows-period">{item.period}</p>
              <div>
                <h3>{item.title}</h3>
                <p className="muted">{item.organization}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" aria-labelledby="pi-titre">
        <header className="section-head" data-reveal>
          <h2 id="pi-titre">Hébergement</h2>
          <p>Ce site ne tourne pas dans le cloud, mais sur un Raspberry Pi posé chez moi.</p>
        </header>
        <div data-reveal>
          <PiSpecs />
          <p className="section-text">{homelab}</p>
        </div>
      </section>

      <section className="section" aria-label="Recommandation">
        <figure className="quote" data-reveal>
          <blockquote>
            <p>{testimonial.quote[1]}</p>
          </blockquote>
          <figcaption>
            <span className="avatar" aria-hidden="true">
              ML
            </span>
            <span>
              <strong>{testimonial.author}</strong>
              <span className="muted">Ma tech lead chez Takima</span>
            </span>
          </figcaption>
        </figure>
      </section>

      <section className="section contact" id="contact" tabIndex={-1} aria-labelledby="contact-titre">
        <header className="section-head" data-reveal>
          <h2 id="contact-titre">Un poste à pourvoir{' '}?</h2>
          <p>
            Écrivez-moi, je réponds par e-mail. Ou sur <a href={profile.linkedin}>LinkedIn</a>.
          </p>
        </header>
        <div className="contact-card" data-reveal>
          <ContactForm />
        </div>
      </section>
      </div>
    </>
  )
}
