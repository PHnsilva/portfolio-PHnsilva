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

Seis projetos com captura real, resumo curto e até três tecnologias no cartão. Os filtros separam projetos pessoais e em equipe. A autoria e o status detalhado são preservados nas páginas de cada projeto.

| Projeto       | Razão da seleção                                                   |
| ------------- | ------------------------------------------------------------------ |
| APAC Feminina | Domínio real, estoque farmacêutico e desenvolvimento em equipe     |
| CalendarMate  | Aplicação pessoal com agendamentos e integrações                   |
| Meritum       | Autenticação, persistência e testes de API em um projeto acadêmico |
| PsiHub        | Aplicação web/mobile, qualidade e trabalho em equipe               |
| SlothBridge   | API reutilizável, isolamento de dados e sincronização de marketplaces |
| SlothSignal   | Serviço reutilizável de notificações Web Push                      |

As imagens e seus limites estão registrados em [project-images.md](project-images.md). Capturas de login mostram a interface de acesso, não comprovam a operação de funcionalidades internas. Dados clínicos e sessões autenticadas não são incluídos.

## Coleções do GitHub

A seção “Explore por coleção” aparece antes dos projetos em destaque. Ela apresenta links para as cinco categorias e para o acervo de engenharia Triangulum; abaixo, cada categoria expande seus projetos públicos agrupados nas subseções editoriais do catálogo. Cada item mostra o nome, o repositório e a participação individual ou em equipe, com resumo localizado em português e inglês. O catálogo não substitui a seleção independente dos seis projetos em destaque. Os dados da coleção são gerados; não devem ser mantidos manualmente no frontend.

## Referências de apresentação

- [Brittany Chiang](https://brittanychiang.com/): hierarquia e apresentação de projetos.
- [Lee Robinson](https://leerob.com/): conteúdo direto e legibilidade.
- [Josh W. Comeau](https://www.joshwcomeau.com/effective-portfolio/): curadoria e contexto de participação.

A direção visual segue as preferências expressas por Pedro: tema escuro, cores ligadas à foto, elementos de jogos/terminal e leitura simples. Não foram copiados layouts, textos ou imagens dessas referências.

## Manutenção

Conteúdo profissional em `frontend/src/data/profile.ts`, projetos em `projects.ts`, catálogo de coleções em `collections.generated.ts` e capturas em `projectMedia.ts`. O catálogo de coleções é gerado pelo sincronizador descrito em [catalog-sync.md](catalog-sync.md); suas mudanças são propostas por PR e nunca integradas automaticamente. Conferir evidências de cada projeto antes de alterar autoria, status ou atribuir resultados. A publicação usa a branch `master` e exige revisão humana e conferência do site público.
