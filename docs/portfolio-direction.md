# Direção do portfólio

## Identidade

O portfólio é uma vitrine do trabalho de Pedro, sem chamada para contratação ou slogans. A página inicial reúne nome, foto, projetos, um resumo pessoal e contatos. Contexto, contribuição e limitações ficam nos detalhes de cada projeto.

- Fundo carvão `#171615`, painéis quentes `#211f1d`, cobre `#eda66e` e ciano `#8ccacf`.
- Foto original escolhida por Pedro, mantida sem filtros.
- Inter nos títulos e no corpo; IBM Plex Mono em metadados; Silkscreen somente nos pequenos detalhes de jogo.
- Moldura de jogador, corações, personagem e cenário em pixels compõem a identidade visual. Os elementos decorativos não são anunciados por leitores de tela.
- Jogo opcional, acionado por botão. Sem introdução bloqueante, música, digitação simulada ou animações que atrasem o acesso ao conteúdo.
- Um único título principal, foco visível, menu móvel com Escape, alvos de toque de pelo menos 44 px nos controles principais e respeito ao movimento reduzido.

## Vitrine

A página inicial organiza os projetos públicos nas cinco coleções. Os cards de seleção aparecem acima dos filtros e dos projetos. Aplicações começa selecionada. Ao selecionar outro card, seu conteúdo substitui o anterior. Os projetos são apresentados em uma lista sem os títulos das subseções dos catálogos. Apenas um projeto permanece expandido por vez, com prévia, descrição e links. Tecnologias e contribuições em equipe aparecem quando disponíveis. Os filtros de participação e contexto acadêmico são independentes.

As prévias publicadas ou capturas locais são associadas ao repositório em `catalogPreviews.ts`. Quando não existe uma captura cadastrada, a página apresenta uma ilustração identificada como tal. O link da aplicação publicada permanece disponível quando informado no catálogo.

As páginas de detalhes existentes preservam os casos de estudo e suas imagens. Os limites das imagens estão registrados em [project-images.md](project-images.md). Capturas de login mostram a interface de acesso, não comprovam a operação de funcionalidades internas. Dados clínicos e sessões autenticadas não são incluídos.

## Coleções do GitHub

O Triangulum é apresentado separadamente como Base de Engenharia de Software, pois reúne modelos, guias e exemplos. Os dados das coleções são gerados pelo sincronizador descrito em [catalog-sync.md](catalog-sync.md) e não devem ser mantidos manualmente no frontend.

## Referências de apresentação

- [Brittany Chiang](https://brittanychiang.com/): hierarquia e apresentação de projetos.
- [Lee Robinson](https://leerob.com/): conteúdo direto e legibilidade.
- [Josh W. Comeau](https://www.joshwcomeau.com/effective-portfolio/): curadoria e contexto de participação.

A direção visual segue as preferências expressas por Pedro: tema escuro, cores ligadas à foto, elementos de jogos/terminal e leitura simples. Não foram copiados layouts, textos ou imagens dessas referências.

## Manutenção

Conteúdo profissional em `frontend/src/data/profile.ts`, projetos em `projects.ts`, catálogo de coleções em `collections.generated.ts` e capturas em `projectMedia.ts`. O catálogo de coleções é gerado pelo sincronizador descrito em [catalog-sync.md](catalog-sync.md); suas mudanças são propostas por PR e nunca integradas automaticamente. Conferir evidências de cada projeto antes de alterar autoria, status ou atribuir resultados. A publicação usa a branch `master` e exige revisão humana e conferência do site público.
