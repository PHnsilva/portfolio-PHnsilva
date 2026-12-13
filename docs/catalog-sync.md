# Sincronização do catálogo público

## Dados apresentados

O portfólio recebe um arquivo tipado gerado a partir do catálogo editorial central. O navegador não consulta a API do GitHub e não contém credenciais. O arquivo gerado inclui somente nome, resumo, URL, ícone, categoria, subseção e participação confirmados para publicação pública.

A seleção editorial de projetos em destaque permanece em `frontend/src/data/projects.ts`. A sincronização altera somente `frontend/src/data/collections.generated.ts`.

## Execução e resultados

O workflow `.github/workflows/sync-public-catalog.yml` oferece execução manual e agenda duas sincronizações diárias, às 04h30 e às 16h30 em `America/Sao_Paulo`. Ele roda em um runner hospedado pelo GitHub e usa a API do GitHub e a biblioteca padrão do Python; não depende de o computador do proprietário estar ligado. O agendamento do GitHub pode atrasar ou, em períodos de alta carga, descartar uma execução. Os dois horários aumentam a redundância, mas não constituem garantia de execução; o workflow também pode ser iniciado manualmente.

Antes de gerar qualquer saída, o sincronizador consulta publicamente cada repositório listado e confirma que o GitHub o identifica como público. Cada destino é comparado à sua branch padrão. Quando há divergência, o workflow cria ou atualiza uma branch de sincronização e abre um PR. A execução não grava diretamente nas branches padrão, não faz merge e não modifica os pins do perfil.

Os destinos são os cinco repositórios de coleção e o próprio portfólio. Nos README, somente a seção cercada por marcadores é gerada; conteúdo editorial antes ou depois dela é preservado. Para evitar PRs duplicados, o sincronizador reconhece conteúdo igual em PR aberto e atualiza PRs de sincronização existentes.

## Configuração

São necessárias duas GitHub Apps:

1. **Leitura do catálogo**: instalada somente em `PHnsilva/catálogo privado central`, com permissão `Contents: read`.
2. **Publicação de coleções**: instalada em `Aplicacoes`, `Servicos-e-Integracoes`, `Ferramentas`, `IA-Aplicada`, `Jogos` e `portfolio-PHnsilva`, com permissões `Contents: read/write` e `Pull requests: read/write`.

No repositório `portfolio-PHnsilva`, configure:

| Tipo | Nome |
| --- | --- |
| Variável | `ATLAS_READ_APP_ID` |
| Variável | `COLLECTION_WRITE_APP_ID` |
| Segredo | `CATALOG_REPOSITORY_NAME` |
| Segredo | `ATLAS_READ_APP_PRIVATE_KEY` |
| Segredo | `COLLECTION_WRITE_APP_PRIVATE_KEY` |

Os IDs são valores de configuração. Em `CATALOG_REPOSITORY_NAME`, informe somente o nome do repositório privado, sem o proprietário. As chaves privadas e esse nome ficam nos segredos do GitHub; não os armazene no código, no catálogo público ou em mensagens.

As alterações de catálogo e do workflow precisam estar integradas nas respectivas branches padrão antes da ativação. Depois, execute o workflow manualmente e confira os PRs produzidos antes de integrar qualquer um.

## Curadoria e limites

Para incluir um novo projeto público ou atualizar sua apresentação, registre uma entrada em `catalog/repositories.json` no catálogo central com categoria, subseção, ordem, nomes e resumos PT/EN, ícone, participação e fontes públicas. Não é necessário editar os README das coleções nem o arquivo gerado do portfólio.

A automação aceita somente as cinco categorias existentes e suas subseções definidas no catálogo. Uma nova categoria exige atualização explícita da configuração de destinos. Metadados incompletos, URLs inconsistentes, duplicatas, participação sem evidência ou visibilidade diferente de pública interrompem a execução antes de qualquer escrita.

A classificação e os resumos são editoriais. O sincronizador não descobre novos repositórios, não interpreta alterações de código, não infere autoria ou status e não publica projetos privados. O curador confirma os dados no catálogo; a automação os replica por PR.
