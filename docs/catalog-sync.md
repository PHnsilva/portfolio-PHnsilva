# Sincronização das coleções públicas

Os cinco repositórios de coleção mantêm o arquivo catalog.json na branch principal. O arquivo é a fonte estruturada do portfólio. O README de cada coleção apresenta os mesmos projetos para leitura humana. A curadoria atualiza ambos quando há mudança relevante.

## Contrato

Cada catálogo declara schemaVersion 1, id, name, nameEn, url, icon e subcategories. Cada subseção contém id, name, nameEn, icon e projects. Um projeto contém repository, url, name, nameEn, summary, summaryEn, icon, participation e academic. Participation aceita individual ou team. Academic aceita true, false ou null quando o contexto ainda não foi confirmado. As descrições devem ser breves e amigáveis, explicar o fluxo principal em linguagem acessível e incluir apenas alternativas relevantes. O campo opcional liveUrl aponta para a aplicação publicada e verificada. O link do repositório permanece em url. Technologies contém name, role e roleEn para explicar separadamente a função de cada tecnologia. Contribution e contributionEn são opcionais e descrevem apenas a contribuição comprovada de Pedro. Não inclua listas de commits, issues ou PRs.

O catálogo aceita somente links de repositórios públicos verificáveis. Projetos privados não entram na sincronização. A divulgação de qualquer informação privada exige autorização específica de Pedro e um procedimento editorial separado.

As descrições apresentam o problema, a solução e o motivo do fluxo em linguagem acessível. As tecnologias e suas funções ficam em campo separado. Contribution e contributionEn são permitidos somente em projetos em equipe, inclusive acadêmicos, e devem identificar apenas a participação comprovada de Pedro. Projetos individuais não exibem essa seção.

Complementos de apresentação, páginas de detalhes e a origem das prévias estão descritos em [Apresentação dos projetos](catalog-presentation.md).

## Execução

O workflow possui dois modos de execução manual. `validation` verifica o catálogo já versionado, os testes e a compilação sem consultar as versões atuais dos cinco repositórios ou abrir PRs. `sync` consulta as branches padrão de Aplicacoes, Servicos-e-Integracoes, Ferramentas, IA-Aplicada e Jogos. A geração não usa IA nem RepoAtlas. A programação diária fica desativada nesta versão até a validação da apresentação e a autorização de Pedro.

O script valida os cinco arquivos e confirma a visibilidade de cada origem antes de gerar frontend/src/data/collections.generated.ts. Falhas interrompem a atualização. Quando o resultado difere da branch padrão, o workflow cria ou atualiza um PR. Não realiza merge. Se o PR existente contiver alterações humanas ou arquivos inesperados, a execução pede revisão.

O token padrão do workflow precisa de contents:write e pull-requests:write no portfólio. A configuração do repositório deve permitir que o GitHub Actions crie PRs. A integração do PR segue as proteções da branch e a revisão de Pedro.

## Validação local

Execute node --test scripts/tests/*.test.mjs. Para uma prévia sem acesso ao GitHub, execute node scripts/sync-public-collections.mjs --input-dir DIRETORIO --output ARQUIVO. O diretório deve conter uma pasta por repositório de coleção com catalog.json. A prévia local não confirma visibilidade no GitHub.

Execute `node scripts/validate-portfolio-snapshot.mjs` para conferir o contrato e a geração determinística do conteúdo versionado. Esse comando não altera arquivos nem consulta serviços externos.

A sincronização só pode funcionar depois que os cinco arquivos estiverem integrados nas respectivas branches padrão.
