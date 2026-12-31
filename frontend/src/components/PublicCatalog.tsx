import { useState } from 'react';
import { Link } from 'react-router-dom';
import { publicCollections, type CatalogProject } from '../data/collections.generated';
import { projects } from '../data/projects';
import { bilingual as b, useI18n } from '../i18n/context';

function GitHubIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
      <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.08c-3.1.68-3.76-1.32-3.76-1.32-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.67.08-.67 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.6 1.21 3.24.93.1-.72.39-1.21.7-1.49-2.48-.28-5.09-1.24-5.09-5.51 0-1.22.44-2.21 1.15-2.99-.11-.28-.5-1.42.11-2.95 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.56 0c2.12-1.44 3.05-1.14 3.05-1.14.61 1.53.22 2.67.11 2.95.72.78 1.15 1.77 1.15 2.99 0 4.28-2.61 5.22-5.1 5.5.4.35.76 1.03.76 2.08v3.05c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
    </svg>
  );
}

export default function PublicCatalog() {
  const { pick } = useI18n();
  const [participation, setParticipation] = useState<'all' | 'individual' | 'team'>('all');
  const [academicOnly, setAcademicOnly] = useState(false);
  const matches = (project: CatalogProject) =>
    (participation === 'all' || (participation === 'team') === project.teamProject) &&
    (!academicOnly || project.academic === true);
  const count = publicCollections.reduce(
    (total, collection) =>
      total +
      collection.subcategories.reduce(
        (n, section) => n + section.projects.filter(matches).length,
        0,
      ),
    0,
  );

  return (
    <div className="public-catalog" id="colecoes">
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            <span aria-hidden="true">01 /</span> {pick(b('PROJETOS', 'PROJECTS'))}
          </p>
          <h2 id="projects-title">
            {pick(b('Projetos por coleção', 'Projects by collection'))}
            <span className="heading-pixel" aria-hidden="true" />
          </h2>
        </div>
      </div>
      <nav
        className="catalog-nav"
        aria-label={pick(b('Coleções de projetos', 'Project collections'))}
      >
        {publicCollections.map((collection) => (
          <a key={collection.id} href={`#colecao-${collection.id}`}>
            <span aria-hidden="true">{collection.icon}</span>{' '}
            {pick(b(collection.name, collection.nameEn))}
          </a>
        ))}
      </nav>
      <div
        className="project-filters"
        role="group"
        aria-label={pick(b('Filtrar coleções', 'Filter collections'))}
      >
        {(
          [
            { value: 'all', label: b('Todos', 'All') },
            { value: 'individual', label: b('Individual', 'Individual') },
            { value: 'team', label: b('Em equipe', 'Team') },
          ] as const
        ).map((item) => (
          <button
            key={item.value}
            type="button"
            aria-label={pick(b('Filtrar coleções: ', 'Filter collections: ')) + pick(item.label)}
            aria-pressed={participation === item.value}
            onClick={() => setParticipation(item.value)}
          >
            {pick(item.label)}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={academicOnly}
          onClick={() => setAcademicOnly(!academicOnly)}
        >
          {pick(b('Acadêmicos', 'Academic'))}
        </button>
      </div>
      <p className="sr-only" role="status">
        {count} {pick(b('projetos exibidos', 'projects shown'))}
      </p>
      {publicCollections.map((collection) => {
        const sections = collection.subcategories.filter((section) =>
          section.projects.some(matches),
        );
        return (
          <section
            className="catalog-collection"
            id={`colecao-${collection.id}`}
            key={collection.id}
          >
            <div className="catalog-collection-heading">
              <h3>
                <span aria-hidden="true">{collection.icon}</span>{' '}
                {pick(b(collection.name, collection.nameEn))}
              </h3>
              <a href={collection.url} target="_blank" rel="noopener noreferrer">
                <GitHubIcon /> {collection.url.split('/').pop()}
              </a>
            </div>
            {sections.length === 0 && (
              <p className="catalog-empty">
                {pick(b('Nenhum projeto neste filtro.', 'No projects match this filter.'))}
              </p>
            )}
            {sections.map((section) => (
              <section className="catalog-subsection" key={section.id}>
                <h4>
                  <span aria-hidden="true">{section.icon}</span>{' '}
                  {pick(b(section.name, section.nameEn))}
                </h4>
                <ul className="catalog-projects">
                  {section.projects.filter(matches).map((project) => {
                    const detail = projects.find(
                      (item) => item.repo?.toLowerCase() === project.url.toLowerCase(),
                    );
                    return (
                      <li key={project.repository}>
                        <div className="catalog-project-heading">
                          <h5>{pick(b(project.name, project.nameEn))}</h5>
                          <a
                            href={project.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="catalog-repo-link"
                          >
                            <GitHubIcon /> {project.repository.split('/').pop()}
                          </a>
                          <span className="catalog-tag">
                            {project.teamProject
                              ? pick(b('Em equipe', 'Team'))
                              : pick(b('Individual', 'Individual'))}
                          </span>
                          {project.academic === true && (
                            <span className="catalog-tag">{pick(b('Acadêmico', 'Academic'))}</span>
                          )}
                        </div>
                        <p>{pick(b(project.summary, project.summaryEn))}</p>
                        {project.liveUrl && (
                          <p>
                            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                              {pick(b('Acessar aplicação', 'Open application'))} ↗
                            </a>
                          </p>
                        )}
                        {detail && (
                          <p>
                            <Link
                              to={`/projetos/${detail.slug}`}
                              aria-label={pick(
                                b(`Ver detalhes de ${project.name}`, `Explore ${project.nameEn}`),
                              )}
                            >
                              {pick(b('Ver detalhes', 'Explore project'))} →
                            </Link>
                          </p>
                        )}
                        {project.technologies.length > 0 && (
                          <div className="catalog-project-detail">
                            <strong>
                              {pick(b('Tecnologias do projeto', 'Project technologies'))}
                            </strong>
                            <ul>
                              {project.technologies.map((tech) => (
                                <li key={tech.name}>
                                  {tech.name} · {pick(b(tech.role, tech.roleEn))}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {project.teamProject && project.contribution && project.contributionEn && (
                          <div className="catalog-project-detail">
                            <strong>{pick(b('Minha contribuição', 'My contribution'))}</strong>
                            <p>{pick(b(project.contribution, project.contributionEn))}</p>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </section>
        );
      })}
      <a
        className="all-projects"
        href="https://github.com/PHnsilva/Triangulum"
        target="_blank"
        rel="noopener noreferrer"
      >
        {pick(b('Acervo de engenharia · Triangulum', 'Engineering reference · Triangulum'))} ↗
      </a>
    </div>
  );
}
