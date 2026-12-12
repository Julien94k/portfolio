import { Blocks } from '../components/Blocks'
import { ProjectVisual } from '../components/ProjectVisual'
import { projects } from '../content/projects'
import type { Project } from '../content/types'
import { Link } from '../router/router'

export function ProjectPage({ project }: { project: Project }) {
  const index = projects.indexOf(project)
  const next = projects[(index + 1) % projects.length]

  return (
    <article className="wrap case">
      <header className="case-header enter">
        <p>
          <Link href="/#bureau" className="back lien">
            <span className="arrow" aria-hidden="true">
              ←
            </span>
            Tous les projets
          </Link>
        </p>
        <p className="kicker">{project.context}</p>
        <h1>{project.title}</h1>
        <p className="lead">{project.tagline}</p>
        {project.links.length > 0 && (
          <p className="case-links">
            {project.links.map((link, linkIndex) => (
              <a key={link.href} href={link.href} className={linkIndex === 0 ? 'button' : 'button button-quiet'}>
                {link.label}
              </a>
            ))}
          </p>
        )}
        <dl className="case-facts">
          <div>
            <dt>Période</dt>
            <dd>{project.period}</dd>
          </div>
          <div>
            <dt>Rôle</dt>
            <dd>{project.role}</dd>
          </div>
          <div className="case-facts-wide">
            <dt>Technologies</dt>
            <dd>
              <ul className="tags">
                {project.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </header>

      {(project.image || project.illustration) && (
        <figure className="case-visual" data-reveal>
          <ProjectVisual project={project} large />
        </figure>
      )}

      {project.sections.map((section) => (
        <section key={section.heading} className="case-section">
          <h2>{section.heading}</h2>
          <Blocks blocks={section.blocks} />
        </section>
      ))}

      {project.testimonial && (
        <section className="case-section">
          <h2>Le témoignage de ma responsable technique</h2>
          <figure className="testimonial" data-reveal>
            <blockquote>
              {project.testimonial.quote.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </blockquote>
            <figcaption>
              <strong>{project.testimonial.author}</strong>, {project.testimonial.role}.
              <span className="testimonial-context">{project.testimonial.context}.</span>
            </figcaption>
          </figure>
        </section>
      )}

      <nav className="case-next" aria-label="Projet suivant">
        <Link href={`/projets/${next.slug}`} className="next">
          <span className="muted">Projet suivant</span>
          <span className="next-title">
            {next.title}
            <span className="arrow" aria-hidden="true">
              →
            </span>
          </span>
        </Link>
      </nav>
    </article>
  )
}
