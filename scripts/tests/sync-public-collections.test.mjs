import test from 'node:test';
import assert from 'node:assert/strict';
import { collections, loadCollections, render, validateCatalog } from '../sync-public-collections.mjs';

function fixture(id, repo) {
  return {
    schemaVersion: 1, id, name: repo, nameEn: repo,
    url: 'https://github.com/PHnsilva/' + repo, icon: '📦',
    subcategories: [{ id: 'general', name: 'Geral', nameEn: 'General', icon: '📁',
      projects: [{ repository: 'someone/example-' + id, url: 'https://github.com/someone/example-' + id,
        name: 'Exemplo', nameEn: 'Example', summary: 'Resumo', summaryEn: 'Summary', icon: '🧪',
        participation: 'team', academic: true }] }],
  };
}
const read = async repo => fixture(collections.find(c => c[1] === repo)[0], repo);
const publicRepo = async repository => ({ full_name: repository, private: false });

test('valida cinco coleções e preserva participação e contexto acadêmico', async () => {
  const result = await loadCollections(read, publicRepo);
  const generated = render(result);
  assert.match(generated, /"teamProject": true/);
  assert.match(generated, /"academic": true/);
  assert.equal(render(result), generated);
});

test('bloqueia origens privadas ou não verificadas', async () => {
  await assert.rejects(loadCollections(read, async () => ({ private: true })), /pública/);
  await assert.rejects(loadCollections(read, async () => null), /pública/);
});

test('bloqueia duplicatas entre coleções e links inconsistentes', async () => {
  await assert.rejects(loadCollections(async repo => {
    const c = await read(repo);
    c.subcategories[0].projects[0].repository = 'someone/shared';
    c.subcategories[0].projects[0].url = 'https://github.com/someone/shared';
    return c;
  }, publicRepo), /mais de uma coleção/);
  const c = await read('Aplicacoes');
  c.subcategories[0].projects[0].url = 'https://example.com';
  assert.throws(() => validateCatalog(c, 'applications', 'Aplicacoes'), /inválido/);
});

test('valida links, tecnologias e contribuições opcionais', async () => {
  const c = await read('Aplicacoes');
  const p = c.subcategories[0].projects[0];
  p.liveUrl = 'http://example.com';
  assert.throws(() => validateCatalog(c, 'applications', 'Aplicacoes'), /Link de acesso/);
  p.liveUrl = 'https://example.com';
  p.technologies = [{ name: 'Node.js', role: 'Executa a ferramenta.', roleEn: 'Runs the tool.' }];
  p.contribution = 'Integração local.';
  assert.throws(() => validateCatalog(c, 'applications', 'Aplicacoes'), /português e inglês/);
  p.contributionEn = 'Local integration.';
  assert.doesNotThrow(() => validateCatalog(c, 'applications', 'Aplicacoes'));
  const generated = render([c]);
  assert.match(generated, /"liveUrl": "https:\/\/example.com"/);
  assert.match(generated, /"contribution": "Integração local."/);
});

test('não permite contribuição individual, mesmo em projeto acadêmico', async () => {
  const c = await read('Aplicacoes');
  const p = c.subcategories[0].projects[0];
  p.participation = 'individual';
  p.academic = true;
  p.contribution = 'Modelagem.';
  p.contributionEn = 'Modeling.';
  assert.throws(() => validateCatalog(c, 'applications', 'Aplicacoes'), /projeto em equipe/);
});

test('exige descrições nos dois idiomas e escapa a saída TypeScript', async () => {
  const c = await read('Aplicacoes');
  c.subcategories[0].projects[0].summaryEn = '';
  assert.throws(() => validateCatalog(c, 'applications', 'Aplicacoes'), /summaryEn/);
  c.subcategories[0].projects[0].summaryEn = 'Summary';
  c.subcategories[0].projects[0].summary = 'Texto ' + String.fromCharCode(96) + '$' + '{x}';
  const result = await loadCollections(async repo => repo === 'Aplicacoes' ? c : read(repo), publicRepo);
  const output = render(result);
  assert.ok(output.includes('\\u0060'));
  assert.ok(output.includes('\\u0024{x}'));
});

import { renderReadme } from '../render-public-collection.mjs';

test('atualiza somente a região gerada e mantém texto editorial', async () => {
  const catalog = await read('Aplicacoes');
  const original = 'Antes\n<!-- repoatlas:generated-collection:start -->\nantigo\n<!-- repoatlas:generated-collection:end -->\nDepois';
  const result = renderReadme(catalog, original);
  assert.ok(result.startsWith('Antes\n<!-- public-collection:start -->'));
  assert.ok(result.endsWith('<!-- public-collection:end -->\nDepois'));
  assert.match(result, /Em equipe/);
  assert.throws(() => renderReadme(catalog, 'Sem marcadores'), /marcadores/i);
});
