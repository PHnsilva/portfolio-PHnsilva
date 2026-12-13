export type CatalogProject = {
  repository: string;
  url: string;
  name: string;
  nameEn: string;
  summary: string;
  summaryEn: string;
  icon: string;
  teamProject: boolean;
};

export type CatalogSubcategory = {
  id: string;
  name: string;
  nameEn: string;
  icon: string;
  projects: CatalogProject[];
};

export type PublicCollection = {
  id: string;
  name: string;
  nameEn: string;
  url: string;
  icon: string;
  subcategories: CatalogSubcategory[];
};

/** Generated from PHnsilva/RepoAtlas/catalog/repositories.json. Do not edit manually. */
export const publicCollections = JSON.parse(
  String.raw`[
  {
    "id": "applications",
    "name": "Aplicações",
    "nameEn": "Applications",
    "url": "https://github.com/PHnsilva/Aplicacoes",
    "icon": "🧩",
    "subcategories": [
      {
        "id": "digital_products",
        "name": "Produtos digitais",
        "nameEn": "Digital products",
        "icon": "🌐",
        "projects": [
          {
            "repository": "PHnsilva/CalendarMate",
            "url": "https://github.com/PHnsilva/CalendarMate",
            "name": "CalendarMate",
            "nameEn": "CalendarMate",
            "summary": "Agenda de serviços locais com disponibilidade e confirmações.",
            "summaryEn": "Local service scheduling with availability and confirmations.",
            "icon": "📅",
            "teamProject": false
          }
        ]
      },
      {
        "id": "academic_systems",
        "name": "Sistemas acadêmicos",
        "nameEn": "Academic systems",
        "icon": "🎓",
        "projects": [
          {
            "repository": "PHnsilva/Meritum",
            "url": "https://github.com/PHnsilva/Meritum",
            "name": "Meritum",
            "nameEn": "Meritum",
            "summary": "Sistema de mérito estudantil com moeda virtual.",
            "summaryEn": "Student merit system using a virtual currency.",
            "icon": "🪙",
            "teamProject": true
          },
          {
            "repository": "PHnsilva/ICEIBank",
            "url": "https://github.com/PHnsilva/ICEIBank",
            "name": "ICEIBank",
            "nameEn": "ICEIBank",
            "summary": "Sistema bancário distribuído com três agências e cliente Flutter.",
            "summaryEn": "Distributed banking system with three branches and a Flutter client.",
            "icon": "🏦",
            "teamProject": false
          },
          {
            "repository": "PHnsilva/VrummAutomoveis",
            "url": "https://github.com/PHnsilva/VrummAutomoveis",
            "name": "VrummAutomoveis",
            "nameEn": "Vrumm Automóveis",
            "summary": "Sistema web para solicitações e acompanhamento de aluguel ou financiamento de veículos.",
            "summaryEn": "Web system for vehicle rental or financing requests and tracking.",
            "icon": "🚘",
            "teamProject": true
          },
          {
            "repository": "PHnsilva/RegistryLab-EF",
            "url": "https://github.com/PHnsilva/RegistryLab-EF",
            "name": "RegistryLab-EF",
            "nameEn": "RegistryLab-EF",
            "summary": "API acadêmica de cadastro de usuários com ASP.NET Core e EF Core InMemory.",
            "summaryEn": "Academic user registration API built with ASP.NET Core and EF Core InMemory.",
            "icon": "🏷️",
            "teamProject": false
          },
          {
            "repository": "PHnsilva/RegistryLab-Mongo",
            "url": "https://github.com/PHnsilva/RegistryLab-Mongo",
            "name": "RegistryLab-Mongo",
            "nameEn": "RegistryLab-Mongo",
            "summary": "API acadêmica de cadastro de usuários com ASP.NET Core e MongoDB.",
            "summaryEn": "Academic user registration API built with ASP.NET Core and MongoDB.",
            "icon": "🍃",
            "teamProject": false
          },
          {
            "repository": "PHnsilva/nubo-scheduling-system",
            "url": "https://github.com/PHnsilva/nubo-scheduling-system",
            "name": "nubo-scheduling-system",
            "nameEn": "Nubo",
            "summary": "Modelagem acadêmica de uma plataforma de contratação e agendamento de serviços locais.",
            "summaryEn": "Academic model for a local service booking and scheduling platform.",
            "icon": "🗓️",
            "teamProject": false
          },
          {
            "repository": "GpNonato/sistema-gestao-olimpiadas",
            "url": "https://github.com/GpNonato/sistema-gestao-olimpiadas",
            "name": "sistema-gestao-olimpiadas",
            "nameEn": "Olympics Management System",
            "summary": "Modelagem UML de competições, inscrições, locais e resultados olímpicos.",
            "summaryEn": "UML model of Olympic competitions, registrations, venues and results.",
            "icon": "📐",
            "teamProject": true
          }
        ]
      },
      {
        "id": "personal_finance",
        "name": "Finanças pessoais",
        "nameEn": "Personal finance",
        "icon": "💰",
        "projects": [
          {
            "repository": "PHnsilva/Payday",
            "url": "https://github.com/PHnsilva/Payday",
            "name": "Payday",
            "nameEn": "Payday",
            "summary": "Aplicação local para consultar dados PicPay e acompanhar o fluxo financeiro.",
            "summaryEn": "Local application for consulting PicPay data and tracking financial flows.",
            "icon": "💸",
            "teamProject": false
          }
        ]
      }
    ]
  },
  {
    "id": "services_and_integrations",
    "name": "Serviços e Integrações",
    "nameEn": "Services & Integrations",
    "url": "https://github.com/PHnsilva/Servicos-e-Integracoes",
    "icon": "🔌",
    "subcategories": [
      {
        "id": "reusable_apis",
        "name": "APIs e serviços reutilizáveis",
        "nameEn": "Reusable APIs & services",
        "icon": "🌐",
        "projects": [
          {
            "repository": "PHnsilva/SlothBridge",
            "url": "https://github.com/PHnsilva/SlothBridge",
            "name": "SlothBridge",
            "nameEn": "SlothBridge",
            "summary": "API para integrar marketplaces e sincronizar vendas entre sistemas.",
            "summaryEn": "API for integrating marketplaces and synchronizing sales across systems.",
            "icon": "🛍️",
            "teamProject": false
          },
          {
            "repository": "PHnsilva/SlothSignal",
            "url": "https://github.com/PHnsilva/SlothSignal",
            "name": "SlothSignal",
            "nameEn": "SlothSignal",
            "summary": "Serviço independente de notificações Web Push para aplicações consumidoras.",
            "summaryEn": "Independent Web Push notification service for consuming applications.",
            "icon": "🔔",
            "teamProject": false
          },
          {
            "repository": "PHnsilva/SlothGeo",
            "url": "https://github.com/PHnsilva/SlothGeo",
            "name": "SlothGeo",
            "nameEn": "SlothGeo",
            "summary": "API planejada para análise geométrica de terrenos com ferramentas geoespaciais e o agente de Cálculo.",
            "summaryEn": "Planned API for land geometry analysis using geospatial tools and the Calculation Agent.",
            "icon": "📐",
            "teamProject": false
          }
        ]
      }
    ]
  },
  {
    "id": "tools",
    "name": "Ferramentas",
    "nameEn": "Tools",
    "url": "https://github.com/PHnsilva/Ferramentas",
    "icon": "🧰",
    "subcategories": [
      {
        "id": "diagrams",
        "name": "Diagramas",
        "nameEn": "Diagrams",
        "icon": "📐",
        "projects": [
          {
            "repository": "PHnsilva/Nodiagramn",
            "url": "https://github.com/PHnsilva/Nodiagramn",
            "name": "Nodiagranm",
            "nameEn": "Nodiagranm",
            "summary": "CLI local que transforma dados estruturados em diagramas PNG de software.",
            "summaryEn": "Local CLI that turns structured input into software diagram PNGs.",
            "icon": "🗺️",
            "teamProject": false
          }
        ]
      },
      {
        "id": "project_organization",
        "name": "Organização de projetos",
        "nameEn": "Project organization",
        "icon": "🗂️",
        "projects": [
          {
            "repository": "PHnsilva/Draftus",
            "url": "https://github.com/PHnsilva/Draftus",
            "name": "Draftus",
            "nameEn": "Draftus",
            "summary": "Organiza GitHub Projects entre repositórios e organizações.",
            "summaryEn": "Organizes GitHub Projects across repositories and organizations.",
            "icon": "📋",
            "teamProject": false
          }
        ]
      },
      {
        "id": "documentation_prototyping",
        "name": "Documentação e prototipagem",
        "nameEn": "Documentation & prototyping",
        "icon": "📝",
        "projects": [
          {
            "repository": "PHnsilva/Dodocx",
            "url": "https://github.com/PHnsilva/Dodocx",
            "name": "Dodocx",
            "nameEn": "Dodocx",
            "summary": "Estrutura e revisa documentação em Markdown, PDF e outros formatos.",
            "summaryEn": "Structures and reviews documentation in Markdown, PDF and other formats.",
            "icon": "📚",
            "teamProject": false
          },
          {
            "repository": "PHnsilva/Prototypa",
            "url": "https://github.com/PHnsilva/Prototypa",
            "name": "Prototypa",
            "nameEn": "Prototypa",
            "summary": "Transforma requisitos e fluxos em wireframes revisáveis.",
            "summaryEn": "Turns requirements and user flows into reviewable wireframes.",
            "icon": "🧱",
            "teamProject": false
          }
        ]
      },
      {
        "id": "local_utilities",
        "name": "Utilitários locais",
        "nameEn": "Local utilities",
        "icon": "🧩",
        "projects": [
          {
            "repository": "PHnsilva/MyTools",
            "url": "https://github.com/PHnsilva/MyTools",
            "name": "MyTools",
            "nameEn": "MyTools",
            "summary": "Central local para selecionar ferramentas e copiar instruções de uso.",
            "summaryEn": "Local hub for selecting tools and copying their usage instructions.",
            "icon": "🧰",
            "teamProject": false
          }
        ]
      }
    ]
  },
  {
    "id": "applied_ai",
    "name": "IA Aplicada",
    "nameEn": "Applied AI",
    "url": "https://github.com/PHnsilva/IA-Aplicada",
    "icon": "🤖",
    "subcategories": [
      {
        "id": "personal_assistant",
        "name": "Assistente pessoal",
        "nameEn": "Personal assistant",
        "icon": "🗣️",
        "projects": [
          {
            "repository": "PHnsilva/Sofiee",
            "url": "https://github.com/PHnsilva/Sofiee",
            "name": "Sofiee",
            "nameEn": "Sofiee",
            "summary": "Assistente pessoal por texto e voz, com ações em dispositivos e aplicações.",
            "summaryEn": "Personal assistant for text and voice, with actions across devices and applications.",
            "icon": "✨",
            "teamProject": false
          }
        ]
      },
      {
        "id": "general_capability_agents",
        "name": "Agentes de capacidades gerais",
        "nameEn": "General capability agents",
        "icon": "🧠",
        "projects": [
          {
            "repository": "PHnsilva/sofiee-agent-communication",
            "url": "https://github.com/PHnsilva/sofiee-agent-communication",
            "name": "sofiee-agent-communication",
            "nameEn": "Communication Agent",
            "summary": "Agente de comunicação por texto e voz em português brasileiro e inglês.",
            "summaryEn": "Text and voice communication agent for Brazilian Portuguese and English.",
            "icon": "💬",
            "teamProject": false
          },
          {
            "repository": "PHnsilva/sofiee-agent-calculation",
            "url": "https://github.com/PHnsilva/sofiee-agent-calculation",
            "name": "sofiee-agent-calculation",
            "nameEn": "Calculation Agent",
            "summary": "Agente matemático para fórmulas e resultados numéricos ou simbólicos.",
            "summaryEn": "Mathematical agent for formulas and numerical or symbolic results.",
            "icon": "🧮",
            "teamProject": false
          },
          {
            "repository": "PHnsilva/sofiee-agent-validation",
            "url": "https://github.com/PHnsilva/sofiee-agent-validation",
            "name": "sofiee-agent-validation",
            "nameEn": "Validation Agent",
            "summary": "Agente para validar informações, formulários e dados com evidências adequadas.",
            "summaryEn": "Agent for validating information, forms and data using appropriate evidence.",
            "icon": "✅",
            "teamProject": false
          },
          {
            "repository": "PHnsilva/sofiee-agent-search",
            "url": "https://github.com/PHnsilva/sofiee-agent-search",
            "name": "sofiee-agent-search",
            "nameEn": "Search Agent",
            "summary": "Agente de busca com filtros e ordenação conforme o pedido.",
            "summaryEn": "Search agent with filters and sorting that follow the user's request.",
            "icon": "🔎",
            "teamProject": false
          }
        ]
      },
      {
        "id": "software_engineering_agent",
        "name": "Agente de engenharia de software",
        "nameEn": "Software engineering agent",
        "icon": "🛠️",
        "projects": [
          {
            "repository": "PHnsilva/SlothEngineer",
            "url": "https://github.com/PHnsilva/SlothEngineer",
            "name": "SlothEngineer",
            "nameEn": "SlothEngineer",
            "summary": "Agente especializado em engenharia de software, com foco principal em DevOps.",
            "summaryEn": "Software engineering agent focused primarily on DevOps.",
            "icon": "🧑‍💻",
            "teamProject": false
          }
        ]
      }
    ]
  },
  {
    "id": "games",
    "name": "Jogos",
    "nameEn": "Games",
    "url": "https://github.com/PHnsilva/Jogos",
    "icon": "🎮",
    "subcategories": [
      {
        "id": "noncommercial_projects",
        "name": "Projetos não comerciais",
        "nameEn": "Non-commercial projects",
        "icon": "🕹️",
        "projects": [
          {
            "repository": "PHnsilva/league-of-legends",
            "url": "https://github.com/PHnsilva/league-of-legends",
            "name": "league-of-legends",
            "nameEn": "League of Legends",
            "summary": "Projeto não comercial de League of Legends; a versão atual consulta campeões pela Data Dragon.",
            "summaryEn": "Non-commercial League of Legends project; the current version reads champion data from Data Dragon.",
            "icon": "⚔️",
            "teamProject": false
          },
          {
            "repository": "PHnsilva/pokedex",
            "url": "https://github.com/PHnsilva/pokedex",
            "name": "pokedex",
            "nameEn": "Pokédex",
            "summary": "Projeto não comercial de Pokémon; a versão atual é uma Pokédex Flutter com dados da PokéAPI.",
            "summaryEn": "Non-commercial Pokémon project; the current version is a Flutter Pokédex using PokéAPI data.",
            "icon": "🔴",
            "teamProject": false
          }
        ]
      }
    ]
  }
]`,
) as PublicCollection[];
