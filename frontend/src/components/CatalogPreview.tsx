import { useState } from 'react';
import { catalogPreviews } from '../data/catalogPreviews';
import type { CatalogProject } from '../data/collections.generated';
import { bilingual as b, useI18n } from '../i18n/context';

export default function CatalogPreview({ project }: { project: CatalogProject }) {
  const { pick } = useI18n();
  const preview = catalogPreviews[project.repository.toLowerCase()];
  const [failed, setFailed] = useState(false);
  const label =
    preview?.kind === 'deployed'
      ? b('Prévia publicada', 'Published preview')
      : preview?.kind === 'example'
        ? b('Exemplo do projeto', 'Project example')
        : b('Captura local', 'Local screenshot');
  return (
    <figure className="catalog-preview">
      {preview && !failed ? (
        <img
          src={preview.src}
          alt={pick(b(`Prévia de ${project.name}`, `${project.nameEn} preview`))}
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
        {preview && !failed
          ? pick(label)
          : pick(b('Ilustração do projeto', 'Project illustration'))}
      </figcaption>
    </figure>
  );
}
