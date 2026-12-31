import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { collections, validateCatalog } from './sync-public-collections.mjs';

const start = '<!-- public-collection:start -->';
const end = '<!-- public-collection:end -->';
const legacyStart = '<!-- repoatlas:generated-collection:start -->';
const legacyEnd = '<!-- repoatlas:generated-collection:end -->';

export function renderReadme(catalog, existing) {
  const lines = [start, '# ' + catalog.icon + ' ' + catalog.name, '',
    'Projetos organizados por finalidade e participação.'];
  for (const section of catalog.subcategories) {
    if (!section.projects.length) continue;
    lines.push('', '## ' + section.icon + ' ' + section.name);
    for (const p of section.projects) {
      const badge = 'https://img.shields.io/badge/GitHub-' + encodeURIComponent(p.repository) +
        '-181717?style=flat-square&logo=github&logoColor=white';
      const role = p.participation === 'team' ? '👥 Em equipe' : '👤 Individual';
      lines.push('', '### ' + p.icon + ' [' + p.name + '](' + p.url + ') ' +
        '[![' + p.repository + '](' + badge + ')](' + p.url + ') · ' + role +
        (p.academic === true ? ' · 🎓 Acadêmico' : ''), '', p.summary);
      if (p.liveUrl) lines.push('', '[Acessar aplicação](' + p.liveUrl + ')');
      if (p.technologies?.length) {
        lines.push('', '**Tecnologias do projeto**', '');
        for (const tech of p.technologies) lines.push('- **' + tech.name + '** — ' + tech.role);
      }
      if (p.participation === 'team' && p.contribution)
        lines.push('', '**Minha contribuição**', '', p.contribution);
    }
  }
  lines.push('', end);
  const block = lines.join('\n');
  const pairs = [[start, end], [legacyStart, legacyEnd]];
  const present = pairs.filter(([a, b]) => existing.includes(a) || existing.includes(b));
  if (present.length !== 1) throw new Error('Marcadores de coleção ausentes ou ambíguos.');
  const [a, b] = present[0];
  if (existing.split(a).length !== 2 || existing.split(b).length !== 2 ||
      existing.indexOf(b) < existing.indexOf(a)) throw new Error('Marcadores inválidos.');
  return existing.slice(0, existing.indexOf(a)) + block +
    existing.slice(existing.indexOf(b) + b.length);
}

async function main() {
  const [repository, catalogFile, readmeFile] = process.argv.slice(2);
  const entry = collections.find(c => c[1] === repository);
  if (!entry || !catalogFile || !readmeFile)
    throw new Error('Uso: node scripts/render-public-collection.mjs REPOSITORIO CATALOG_JSON README_MD');
  const catalog = validateCatalog(JSON.parse(await fs.readFile(catalogFile, 'utf8')), entry[0], repository);
  const readme = await fs.readFile(readmeFile, 'utf8');
  await fs.writeFile(readmeFile, renderReadme(catalog, readme), 'utf8');
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href)
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
