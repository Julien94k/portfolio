import { education, experiences, languages, skills } from '../content/profile'
import { Link } from '../router/router'

/** La version CV du site, pour qui veut tout voir d'un coup. */
export function ParcoursPage() {
  return (
    <div className="wrap parcours">
      <header className="parcours-header enter">
        <h1>Mon parcours</h1>
        <p className="lead">
          Diplômé d’un master en informatique de l’Université Paris Cité, je développe des applications web en Java et React. Vous pouvez aussi découvrir{' '}
          <Link href="/#bureau">mes projets personnels</Link>.
        </p>
      </header>

      <section className="row" data-reveal aria-labelledby="experience-titre">
        <h2 id="experience-titre" className="row-label">
          Expérience
        </h2>
        <div className="row-body">
          {experiences.map((experience) => (
            <article key={experience.title} className="entry">
              <h3>{experience.title}</h3>
              <p className="entry-meta">
                {experience.organization}, {experience.place}, {experience.period}
              </p>
              <p>{experience.summary}</p>
              <ul className="entry-list">
                {experience.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {experience.caseStudy && (
                <p>
                  <Link href={`/projets/${experience.caseStudy}`}>Découvrir mon travail sur Tima</Link>
                </p>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="row" data-reveal aria-labelledby="competences-titre">
        <h2 id="competences-titre" className="row-label">
          Compétences
        </h2>
        <div className="row-body">
          <p className="muted">Chaque compétence avec l’endroit où je m’en suis vraiment servi.</p>
          <dl className="skills">
            {skills.map((skill) => (
              <div key={skill.name}>
                <dt>{skill.name}</dt>
                <dd>{skill.context}</dd>
              </div>
            ))}
            <div>
              <dt>Langues</dt>
              <dd>{languages}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="row row-frise" data-reveal aria-labelledby="formation-titre">
        <div className="row-head">
          <h2 id="formation-titre" className="row-label">
            Formation
          </h2>
          <span className="frise-jauge" aria-hidden="true" />
        </div>
        <div className="row-body">
          <ol className="timeline">
            {education.map((item) => (
              <li key={item.title}>
                <p className="timeline-period">{item.period}</p>
                <div>
                  <h3>{item.title}</h3>
                  <p className="entry-meta">{item.organization}</p>
                  {item.detail && <p>{item.detail}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  )
}
