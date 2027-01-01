import type { CatalogProject, CatalogTechnology } from './collections.generated';

const tech = (name: string, role: string, roleEn: string): CatalogTechnology => ({
  name,
  role,
  roleEn,
});

// Supplement catalog entries with public repository evidence. Catalog values take priority
// when they are supplied; planned technologies are identified as such in their roles.
const supplements: Record<string, { technologies?: CatalogTechnology[]; liveUrl?: string }> = {
  'phnsilva/dodocx': {
    technologies: [
      tech(
        'Node.js',
        'Executa a ferramenta local e seus comandos.',
        'Runs the local tool and its commands.',
      ),
      tech(
        'Markdown',
        'Organiza e permite revisar o conteúdo editável.',
        'Organizes editable content for review.',
      ),
      tech(
        'PDF',
        'Entrega documentos prontos para leitura e compartilhamento.',
        'Produces documents for reading and sharing.',
      ),
    ],
  },
  'phnsilva/draftus': {
    technologies: [
      tech(
        'MCP',
        'Permite que agentes consultem e preparem operações da ferramenta.',
        'Lets agents inspect and prepare tool operations.',
      ),
    ],
  },
  'phnsilva/nodiagramn': {
    technologies: [
      tech(
        'C4 e UML',
        'Representam implantação, atividades e casos de uso em imagens.',
        'Represent deployment, activities and use cases in images.',
      ),
    ],
  },
  'phnsilva/nubo-scheduling-system': {
    technologies: [
      tech(
        'PlantUML',
        'Descreve os diagramas da modelagem acadêmica.',
        'Describes the academic model diagrams.',
      ),
    ],
  },
  'phnsilva/payday': {
    technologies: [
      tech(
        'TypeScript',
        'Implementa a consulta e a organização dos dados financeiros.',
        'Implements financial data queries and organization.',
      ),
      tech(
        'MCP',
        'Conecta consultas ao serviço oficial do PicPay.',
        'Connects queries to the official PicPay service.',
      ),
    ],
  },
  'phnsilva/slothgeo': {
    technologies: [
      tech(
        'Shapely',
        'Previsto para tratar polígonos e geometria plana.',
        'Planned for polygons and planar geometry.',
      ),
      tech(
        'pyproj',
        'Previsto para conversão de sistemas de coordenadas.',
        'Planned for coordinate reference transformations.',
      ),
      tech(
        'Google Maps',
        'Integração prevista para seleção e visualização de pontos.',
        'Planned for selecting and displaying points.',
      ),
    ],
  },
  'phnsilva/sofiee-agent-calculation': {
    technologies: [
      tech(
        'Python',
        'Executa os verificadores e exemplos matemáticos locais.',
        'Runs local checks and mathematical examples.',
      ),
    ],
  },
  'phnsilva/sofiee-agent-communication': {
    technologies: [
      tech(
        'Python',
        'Executa os verificadores e exemplos de comunicação locais.',
        'Runs local communication checks and examples.',
      ),
    ],
  },
  'phnsilva/sofiee-agent-search': {
    technologies: [
      tech(
        'Python',
        'Executa os verificadores locais de contratos de busca.',
        'Runs local search contract checks.',
      ),
    ],
  },
  'phnsilva/sofiee-agent-validation': {
    technologies: [
      tech(
        'Python',
        'Executa as rotinas locais de validação de dados.',
        'Runs local data validation routines.',
      ),
      tech(
        'MCP',
        'Expõe as operações do agente aos consumidores.',
        'Exposes agent operations to consumers.',
      ),
    ],
  },
  'phnsilva/sofiee': {
    technologies: [
      tech('Node.js', 'Executa a API do assistente.', 'Runs the assistant API.'),
      tech('Fastify', 'Organiza as rotas da API.', 'Organizes API routes.'),
    ],
  },
  // Demonstration address published in the VrummAutomoveis README.
  'phnsilva/vrummautomoveis': { liveUrl: 'https://vrummautomoveis.onrender.com' },
};

const descriptions: Record<string, { original: string; pt: string; en: string }> = {
  'phnsilva/dodocx': {
    original:
      'A documentação de um projeto pode ficar inconsistente entre diferentes arquivos. A ferramenta planejada ajudará a organizar e revisar o conteúdo para manter as informações claras e alinhadas.',
    pt: 'A ferramenta organiza informações de projeto em documentos consistentes. Uma entrevista ou entrada estruturada permite gerar Markdown e PDF, revisar conteúdo existente e conferir os materiais antes de compartilhá-los.',
    en: 'The tool organizes project information into consistent documents. A guided interview or structured input generates Markdown and PDF, reviews existing content and helps check materials before sharing.',
  },
  'phnsilva/draftus': {
    original:
      'Planos de trabalho podem ficar dispersos entre repositórios e organizações. A ferramenta planejada organizará tarefas em quadros a partir de planos revisados, facilitando o acompanhamento das entregas.',
    pt: 'A ferramenta transforma planos de trabalho em issues e quadros do GitHub. Ela organiza entregas e dependências, apresenta as mudanças propostas para revisão e permite aplicá-las após aprovação.',
    en: 'The tool turns work plans into GitHub issues and boards. It organizes deliveries and dependencies, presents proposed changes for review and applies them after approval.',
  },
};

export function presentProject(project: CatalogProject): CatalogProject {
  const key = project.repository.toLowerCase();
  const supplement = supplements[key];
  const technologies = [...project.technologies];
  for (const item of supplement?.technologies ?? []) {
    if (!technologies.some((existing) => existing.name.toLowerCase() === item.name.toLowerCase()))
      technologies.push(item);
  }
  const candidate = descriptions[key];
  const description = candidate?.original === project.summary ? candidate : null;
  return {
    ...project,
    summary: description?.pt ?? project.summary,
    summaryEn: description?.en ?? project.summaryEn,
    liveUrl: project.liveUrl ?? supplement?.liveUrl ?? null,
    technologies,
  };
}
