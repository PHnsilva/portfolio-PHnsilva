import { Link, useParams } from 'react-router-dom';
import CatalogPreview from '../components/CatalogPreview';
import Seo from '../components/Seo';
import { presentProject } from '../data/catalogPresentation';
import { publicCollections } from '../data/collections.generated';
import { projects } from '../data/projects';
import { bilingual as b, useI18n } from '../i18n/context';
import NotFound from './NotFound';

export default function CatalogProjectDetails() {
  const { owner, repo } = useParams();
  const { pick } = useI18n();
  const key = `${owner}/${repo}`.toLowerCase();
  const collection = publicCollections.find((item) =>
    item.subcategories.some((section) =>
      section.projects.some((project) => project.repository.toLowerCase() === key),
    ),
  );
  const entry = collection?.subcategories
    .flatMap((section) => section.projects)
    .find((project) => project.repository.toLowerCase() === key);
  if (!entry || !collection) return <NotFound />;
  const project = presentProject(entry);
  const legacy = projects.find((item) => item.repo?.toLowerCase() === project.url.toLowerCase());
  return (
    <article className="container project-detail catalog-detail-page">
      <Seo
        title={`${pick(b(project.name, project.nameEn))} — Pedro Silva`}
        description={pick(b(project.summary, project.summaryEn))}
      />
      <Link className="text-link back-link" to="/#colecoes">
        <span aria-hidden="true">←</span> {pick(b('Todos os projetos', 'All projects'))}
      </Link>
      <header className="detail-heading">
        <p className="eyebrow">
          {collection.icon} {pick(b(collection.name, collection.nameEn))}
        </p>
        <h1>
          {pick(b(project.name, project.nameEn))}
          <span>.</span>
        </h1>
        <p>{pick(b(project.summary, project.summaryEn))}</p>
      </header>
      <CatalogPreview key={project.repository} project={project} />
      <dl className="project-facts">
        <div>
          <dt>{pick(b('Participação', 'Participation'))}</dt>
          <dd>
            {project.teamProject
              ? pick(b('Em equipe', 'Team'))
              : pick(b('Individual', 'Individual'))}
          </dd>
        </div>
        {project.academic && (
          <div>
            <dt>{pick(b('Contexto', 'Context'))}</dt>
            <dd>{pick(b('Acadêmico', 'Academic'))}</dd>
          </div>
        )}
      </dl>
      <div className="detail-content">
        <div className="detail-stories">
          <section>
            <span className="mono">01</span>
            <div>
              <h2>{pick(b('Tecnologias do projeto', 'Project technologies'))}</h2>
              {project.technologies.length ? (
                <ul>
                  {project.technologies.map((tech) => (
                    <li key={tech.name}>
                      <strong>{tech.name}</strong> · {pick(b(tech.role, tech.roleEn))}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>
                  {pick(
                    b(
                      'As tecnologias ainda não foram informadas nas fontes públicas.',
                      'Technologies have not yet been listed in the public sources.',
                    ),
                  )}
                </p>
              )}
            </div>
          </section>
          {project.teamProject && project.contribution && project.contributionEn && (
            <section>
              <span className="mono">02</span>
              <div>
                <h2>{pick(b('Minha contribuição', 'My contribution'))}</h2>
                <p>{pick(b(project.contribution, project.contributionEn))}</p>
              </div>
            </section>
          )}
        </div>
        <aside className="detail-aside">
          <h2>{pick(b('Acessos', 'Links'))}</h2>
          <div className="detail-actions">
            <a
              className="button button-primary"
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub <span aria-hidden="true">↗</span>
            </a>
            {project.liveUrl && (
              <a
                className="button button-outline"
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {pick(b('Acessar aplicação', 'Open application'))} <span aria-hidden="true">↗</span>
              </a>
            )}
            {legacy && (
              <Link className="text-link" to={`/projetos/${legacy.slug}`}>
                {pick(b('Ver estudo do projeto', 'Read project case study'))} →
              </Link>
            )}
          </div>
        </aside>
      </div>
    </article>
  );
}
