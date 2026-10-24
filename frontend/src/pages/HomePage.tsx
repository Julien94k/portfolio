import { ContactForm } from '../components/ContactForm'
import { PiSpecs } from '../components/PiSpecs'
import { ProjectVisual } from '../components/ProjectVisual'
import { education, experiences, homelab, profile, testimonial, tools } from '../content/profile'
import { projects } from '../content/projects'
import { Link } from '../router/router'

export function HomePage() {
  const degrees = education.filter((item) => item.degree)

  return (
    <div className="wrap home">
      <section className="hero enter" aria-labelledby="hero-titre">
        <p className="status">
          <span className="live-dot" aria-hidden="true" />
          {profile.availability}
        </p>
        <h1 id="hero-titre">{profile.name}</h1>
        <p className="hero-role">Développeur full-stack Java et React.</p>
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

      <section className="section" id="projets" tabIndex={-1} aria-labelledby="projets-titre">
        <header className="section-head" data-reveal>
          <h2 id="projets-titre">Projets</h2>
          <p>Un stage en production, et ce que je construis pour moi.</p>
        </header>
        <div className="cards">
          {projects.map((project, index) => (
            <article
              key={project.slug}
              className={index === 0 ? 'card card-featured' : 'card'}
              aria-labelledby={`projet-${project.slug}`}
              data-reveal
            >
              <ProjectVisual project={project} decorative />
              <div className="card-body">
                <h3 id={`projet-${project.slug}`}>
                  <Link href={`/projets/${project.slug}`} className="card-link">
                    {project.name}
                    <span className="arrow" aria-hidden="true">
                      →
                    </span>
                  </Link>
                </h3>
                <p>{project.summary}</p>
                <ul className="tags" aria-label="Technologies">
                  {project.stack.slice(0, 4).map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
                {project.links.length > 0 && (
                  <p className="card-links">
                    {project.links.map((link) => (
                      <a key={link.href} href={link.href} className="lien">
                        {link.label}
                        <span className="arrow" aria-hidden="true">
                          ↗
                        </span>
                      </a>
                    ))}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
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

      <section className="section" aria-labelledby="outils-titre">
        <header className="section-head" data-reveal>
          <h2 id="outils-titre">Petits outils</h2>
          <p>Quand un outil me manque, je l’écris. Ceux-là ne servent qu’à moi.</p>
        </header>
        <ul className="tools" data-reveal>
          {tools.map((tool) => (
            <li key={tool.title} className="tool">
              <div>
                <h3>{tool.title}</h3>
                <p>{tool.description}</p>
                <p className="tool-stack">{tool.stack}</p>
              </div>
              {tool.image && (
                <img
                  src={tool.image.src}
                  alt={tool.image.caption}
                  width={tool.image.width}
                  height={tool.image.height}
                  loading="lazy"
                  decoding="async"
                />
              )}
            </li>
          ))}
        </ul>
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
  )
}
