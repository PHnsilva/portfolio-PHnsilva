import fs from 'node:fs/promises';
import { collections, render, validateCatalog } from './sync-public-collections.mjs';

// Validate only the committed snapshot. This command never reads live catalogs or writes a PR.
const source = await fs.readFile(new URL('../frontend/src/data/collections.generated.ts', import.meta.url), 'utf8');
const match = source.match(/String\.raw`([\s\S]*?)`,\s*\)/);
if (!match) throw new Error('Snapshot do portfólio não encontrado.');
const snapshot = JSON.parse(match[1]);
if (!Array.isArray(snapshot) || snapshot.length !== collections.length)
  throw new Error('Quantidade de coleções inválida.');
const seen = new Set();
const catalogs = snapshot.map((collection, index) => {
  const [id, repository] = collections[index];
  const catalog = {
    ...collection,
    schemaVersion: 1,
    subcategories: collection.subcategories.map((section) => ({
      ...section,
      projects: section.projects.map(({ teamProject, ...project }) => {
        const key = project.repository.toLowerCase();
        if (seen.has(key)) throw new Error('Projeto duplicado: ' + project.repository);
        seen.add(key);
        return { ...project, participation: teamProject ? 'team' : 'individual' };
      }),
    })),
  };
  return validateCatalog(catalog, id, repository);
});
if (render(catalogs).replaceAll('\r\n', '\n') !== source.replaceAll('\r\n', '\n'))
  throw new Error('Snapshot fora do formato gerado.');
console.log(`Snapshot válido: ${catalogs.length} coleções e ${seen.size} projetos.`);
