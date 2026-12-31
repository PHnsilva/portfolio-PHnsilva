import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const collections = [
  ['applications', 'Aplicacoes'],
  ['services_and_integrations', 'Servicos-e-Integracoes'],
  ['tools', 'Ferramentas'],
  ['applied_ai', 'IA-Aplicada'],
  ['games', 'Jogos'],
];

function requireText(value, field) {
  if (typeof value !== 'string' || !value.trim() || value.length > 1000)
    throw new Error('Campo inválido: ' + field);
}

export function validateCatalog(catalog, id, repository) {
  if (!catalog || catalog.schemaVersion !== 1 || catalog.id !== id ||
      catalog.url !== 'https://github.com/PHnsilva/' + repository ||
      !Array.isArray(catalog.subcategories)) throw new Error('Catálogo inválido: ' + repository);
  for (const field of ['name', 'nameEn', 'icon']) requireText(catalog[field], field);
  const sections = new Set();
  const projects = new Set();
  for (const section of catalog.subcategories) {
    for (const field of ['id', 'name', 'nameEn', 'icon']) requireText(section[field], field);
    if (sections.has(section.id) || !Array.isArray(section.projects))
      throw new Error('Subseção inválida em ' + repository);
    sections.add(section.id);
    for (const project of section.projects) {
      for (const field of ['repository', 'url', 'name', 'nameEn', 'summary', 'summaryEn', 'icon'])
        requireText(project[field], field);
      if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(project.repository) ||
          project.url !== 'https://github.com/' + project.repository ||
          !['individual', 'team'].includes(project.participation) ||
          ![true, false, null].includes(project.academic))
        throw new Error('Projeto inválido em ' + repository);
      if (project.liveUrl != null) {
        let live;
        try { live = new URL(project.liveUrl); } catch { throw new Error('Link de acesso inválido.'); }
        if (live.protocol !== 'https:' || live.username || live.password ||
            live.hostname === 'localhost' || live.hostname.endsWith('.local'))
          throw new Error('Link de acesso inválido.');
      }
      if (project.technologies != null) {
        if (!Array.isArray(project.technologies)) throw new Error('Tecnologias inválidas.');
        const names = new Set();
        for (const tech of project.technologies) {
          for (const field of ['name', 'role', 'roleEn']) requireText(tech[field], 'technology.' + field);
          if (names.has(tech.name.toLowerCase())) throw new Error('Tecnologia duplicada.');
          names.add(tech.name.toLowerCase());
        }
      }
      if ((project.contribution == null) !== (project.contributionEn == null))
        throw new Error('Contribuição deve estar em português e inglês.');
      if (project.contribution != null) {
        if (project.participation !== 'team') throw new Error('Contribuição exige projeto em equipe.');
        requireText(project.contribution, 'contribution');
        requireText(project.contributionEn, 'contributionEn');
      }
      const key = project.repository.toLowerCase();
      if (projects.has(key)) throw new Error('Projeto duplicado em ' + repository);
      projects.add(key);
    }
  }
  return catalog;
}

export async function loadCollections(readCatalog, verifyRepository) {
  const result = [];
  const seen = new Set();
  for (const [id, repository] of collections) {
    const catalog = validateCatalog(await readCatalog(repository), id, repository);
    for (const section of catalog.subcategories) for (const project of section.projects) {
      const key = project.repository.toLowerCase();
      if (seen.has(key)) throw new Error('Projeto presente em mais de uma coleção: ' + project.repository);
      seen.add(key);
      const source = await verifyRepository(project.repository);
      if (!source || source.private !== false ||
          source.full_name?.toLowerCase() !== key)
        throw new Error('Origem não confirmada como pública: ' + project.repository);
    }
    result.push(catalog);
  }
  return result;
}

export function render(catalogs) {
  const output = catalogs.map(c => ({
    id: c.id, name: c.name, nameEn: c.nameEn, url: c.url, icon: c.icon,
    subcategories: c.subcategories.map(s => ({
      id: s.id, name: s.name, nameEn: s.nameEn, icon: s.icon,
      projects: s.projects.map(p => ({
        repository: p.repository, url: p.url, name: p.name, nameEn: p.nameEn,
        summary: p.summary, summaryEn: p.summaryEn, icon: p.icon,
        teamProject: p.participation === 'team', academic: p.academic,
        liveUrl: p.liveUrl ?? null, technologies: p.technologies ?? [],
        contribution: p.contribution ?? null, contributionEn: p.contributionEn ?? null,
      })),
    })),
  }));
  const tick = String.fromCharCode(96);
  const raw = JSON.stringify(output, null, 2)
    .replaceAll(tick, '\\u0060').replaceAll('$' + '{', '\\u0024{');
  return [
    'export type CatalogTechnology = {', '  name: string;', '  role: string;', '  roleEn: string;', '};', '',
    'export type CatalogProject = {',
    '  repository: string;', '  url: string;', '  name: string;', '  nameEn: string;',
    '  summary: string;', '  summaryEn: string;', '  icon: string;',
    '  teamProject: boolean;', '  academic: boolean | null;',
    '  liveUrl: string | null;', '  technologies: CatalogTechnology[];',
    '  contribution: string | null;', '  contributionEn: string | null;',
    '};', '',
    'export type CatalogSubcategory = {', '  id: string;', '  name: string;',
    '  nameEn: string;', '  icon: string;', '  projects: CatalogProject[];', '};', '',
    'export type PublicCollection = {', '  id: string;', '  name: string;',
    '  nameEn: string;', '  url: string;', '  icon: string;',
    '  subcategories: CatalogSubcategory[];', '};', '',
    '/** Generated by the public collection synchronization workflow. Do not edit manually. */',
    'export const publicCollections = JSON.parse(',
    '  String.raw' + tick + raw + tick + ',',
    ') as PublicCollection[];', '',
  ].join('\n');
}

async function github(endpoint) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-collections-sync',
    'X-GitHub-Api-Version': '2022-11-28' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
  const response = await fetch('https://api.github.com' + endpoint, { headers });
  if (!response.ok) throw new Error('GitHub respondeu HTTP ' + response.status + ' para ' + endpoint);
  return response.json();
}

async function main() {
  const args = process.argv.slice(2);
  const option = name => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1]; };
  const input = option('--input-dir');
  const output = option('--output');
  if (!output) throw new Error('Informe --output.');
  const catalogs = await loadCollections(async repository => {
    if (input) return JSON.parse(await fs.readFile(path.join(input, repository, 'catalog.json'), 'utf8'));
    const response = await github('/repos/PHnsilva/' + repository + '/contents/catalog.json');
    return JSON.parse(Buffer.from(response.content, 'base64').toString('utf8'));
  }, async repository => {
    if (input) return { full_name: repository, private: false };
    return github('/repos/' + repository);
  });
  await fs.writeFile(output, render(catalogs), 'utf8');
  console.log('Catálogos válidos: ' + catalogs.length);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href)
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
