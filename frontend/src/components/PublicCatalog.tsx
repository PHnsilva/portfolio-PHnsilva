import { useState } from 'react';
import { Link } from 'react-router-dom';
import { catalogPreviews } from '../data/catalogPreviews';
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

function ProjectPreview({ project }: { project: CatalogProject }) {
  const { pick } = useI18n();
  const preview = catalogPreviews[project.repository.toLowerCase()];
  const [failed, setFailed] = useState(false);
  const label =
    preview?.kind === 'deployed' && project.liveUrl
      ? pick(b('Prévia publicada', 'Published preview'))
      : pick(b('Captura local', 'Local screenshot'));
  return (
    <figure className="catalog-preview">
      {preview && !failed ? (
        <img
          src={preview.src}
          alt={pick(b(`Captura de ${project.name}`, `${project.nameEn} screenshot`))}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="catalog-illustration" aria-hidden="true">
          <div className="catalog-illustration-window">
            <div className="catalog-illustration-bar">
              <i />
              <i />
              <i />
            </div>
            <div className="catalog-illustration-content">
              <span>{project.icon}</span>
              <div>
                <b>{project.name}</b>
                <i />
                <i />
              </div>
            </div>
          </div>
        </div>
      )}
      <figcaption>
        {preview && !failed ? label : pick(b('Ilustração do projeto', 'Project illustration'))}
      </figcaption>
    </figure>
  );
}

function ProjectInformation({ project }: { project: CatalogProject }) {
  const { pick } = useI18n();
  const detail = projects.find((item) => item.repo?.toLowerCase() === project.url.toLowerCase());
  return (
    <div className="catalog-project-body">
      <ProjectPreview project={project} />
      <div className="catalog-project-copy">
        <div className="catalog-tags">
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
              aria-label={pick(b(`Ver detalhes de ${project.name}`, `Explore ${project.nameEn}`))}
            >
              {pick(b('Ver detalhes', 'Explore project'))} →
            </Link>
          </p>
        )}
        {project.technologies.length > 0 && (
          <div className="catalog-project-detail">
            <strong>{pick(b('Tecnologias do projeto', 'Project technologies'))}</strong>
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
      </div>
    </div>
  );
}

function CollectionProjects({ items }: { items: CatalogProject[] }) {
  const { pick } = useI18n();
  const [openProject, setOpenProject] = useState<string | null>(items[0]?.repository ?? null);
  if (!items.length)
    return (
      <p className="catalog-empty">
        {pick(b('Nenhum projeto neste filtro.', 'No projects match this filter.'))}
      </p>
    );
  return (
    <ul className="catalog-projects">
      {items.map((project) => {
        const expanded = openProject === project.repository;
        const id = `catalog-project-${project.repository.replace('/', '-')}`;
        return (
          <li key={project.repository}>
            <div className="catalog-project-heading">
              <h4>
                <button
                  type="button"
                  id={`${id}-button`}
                  aria-expanded={expanded}
                  aria-controls={id}
                  onClick={() => setOpenProject(expanded ? null : project.repository)}
                >
                  <span aria-hidden="true">{project.icon}</span>{' '}
                  {pick(b(project.name, project.nameEn))}
                  <span className="catalog-chevron" aria-hidden="true">
                    {expanded ? '−' : '+'}
                  </span>
                </button>
              </h4>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="catalog-repo-link"
              >
                <GitHubIcon /> {project.repository.split('/').pop()}
              </a>
            </div>
            <div id={id} role="region" aria-labelledby={`${id}-button`} hidden={!expanded}>
              {expanded && <ProjectInformation project={project} />}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function PublicCatalog() {
  const { pick } = useI18n();
  const [openCollection, setOpenCollection] = useState<string | null>(
    publicCollections[0]?.id ?? null,
  );
  const [participation, setParticipation] = useState<'all' | 'individual' | 'team'>('all');
  const [academicOnly, setAcademicOnly] = useState(false);
  const matches = (project: CatalogProject) =>
    (participation === 'all' || (participation === 'team') === project.teamProject) &&
    (!academicOnly || project.academic === true);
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
      {publicCollections.map((collection) => {
        const expanded = openCollection === collection.id;
        const items = collection.subcategories
          .flatMap((section) => section.projects)
          .filter(matches);
        const id = `catalog-panel-${collection.id}`;
        return (
          <section className="catalog-collection" key={collection.id}>
            <h3 className="catalog-collection-title">
              <button
                type="button"
                id={`${id}-button`}
                aria-expanded={expanded}
                aria-controls={id}
                onClick={() => setOpenCollection(expanded ? null : collection.id)}
              >
                <span aria-hidden="true">{collection.icon}</span>{' '}
                {pick(b(collection.name, collection.nameEn))}
                <small>
                  {items.length} {pick(b('projetos', 'projects'))}
                </small>
                <span className="catalog-chevron" aria-hidden="true">
                  {expanded ? '−' : '+'}
                </span>
              </button>
            </h3>
            <div id={id} role="region" aria-labelledby={`${id}-button`} hidden={!expanded}>
              {expanded && (
                <>
                  <a
                    className="catalog-collection-link"
                    href={collection.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <GitHubIcon /> {collection.url.split('/').pop()}
                  </a>
                  <CollectionProjects key={`${participation}-${academicOnly}`} items={items} />
                </>
              )}
            </div>
          </section>
        );
      })}
      <a
        className="all-projects"
        href="https://github.com/PHnsilva/Triangulum"
        target="_blank"
        rel="noopener noreferrer"
      >
        {pick(
          b(
            'Base de Engenharia de Software · Triangulum',
            'Software Engineering Knowledge Base · Triangulum',
          ),
        )}{' '}
        ↗
      </a>
    </div>
  );
}
