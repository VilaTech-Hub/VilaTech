export type PersonType = 'PF' | 'PJ';

export type ServiceId =
  | 'coworking'
  | 'cursos'
  | 'auditorio_eventos'
  | 'sala_reuniao'
  | 'cafe_vinil'
  | 'nao_utilizei';

export type CommunityGroupId = 'geral' | 'coworking' | 'cursos_eventos';

export interface ServiceOption {
  id: ServiceId;
  label: string;
  shortLabel: string;
  question2: string;
  question2Options: string[];
  multiSelect?: boolean;
}

export interface CommunityGroupOption {
  id: CommunityGroupId;
  label: string;
  description: string;
  url: string;
}

export const SURVEY_SERVICES: ServiceOption[] = [
  {
    id: 'coworking',
    label: 'Coworking',
    shortLabel: 'Coworking',
    question2: 'O que é mais importante para você em um coworking?',
    multiSelect: true,
    question2Options: [
      'Ambiente e estrutura',
      'Networking',
      'Localização',
      'Custo-benefício',
      'Internet',
      'Flexibilidade de planos',
    ],
  },
  {
    id: 'cursos',
    label: 'Cursos',
    shortLabel: 'Cursos',
    question2: 'O curso entregou o que você buscava?',
    multiSelect: false,
    question2Options: ['Superou', 'Atendeu', 'Em parte', 'Não atendeu'],
  },
  {
    id: 'auditorio_eventos',
    label: 'Auditório / Eventos',
    shortLabel: 'Auditório / Eventos',
    question2: 'Como avalia a estrutura (som, imagem, conforto)?',
    multiSelect: false,
    question2Options: ['Excelente', 'Boa', 'Regular', 'Precisa melhorar'],
  },
  {
    id: 'sala_reuniao',
    label: 'Sala de reunião',
    shortLabel: 'Sala de reunião',
    question2: 'Como foi reservar e usar a sala?',
    multiSelect: false,
    question2Options: ['Muito fácil', 'Fácil', 'Tive dificuldades'],
  },
  {
    id: 'cafe_vinil',
    label: 'Café & Clube do Vinil',
    shortLabel: 'Café & Vinil',
    question2: 'O que você mais valoriza ou achou mais interessante no Café & Clube do Vinil?',
    multiSelect: true,
    question2Options: [
      'Café',
      'Alimentação e lanches',
      'Atendimento',
      'Música e acervo de vinil',
      'Ambiente para conversar',
      'Preço',
      'Encontros e comunidade',
    ],
  },
];

export const NOT_USED_OPTION = {
  id: 'nao_utilizei' as ServiceId,
  label: 'Ainda não utilizei, mas conheço o Vila Tech Hub',
};

export const ECOSYSTEM_GOAL_OPTIONS: string[] = [
  'Networking',
  'Capacitação e cursos',
  'Espaço para trabalhar e receber',
  'Eventos',
  'Parcerias e oportunidades',
  'Visibilidade',
  'Tecnologia e IA',
];

export const COMMUNITY_GROUPS: CommunityGroupOption[] = [
  {
    id: 'geral',
    label: 'Comunidade Geral',
    description: 'Novidades do ecossistema, encontros e conexões do hub.',
    url: 'https://chat.whatsapp.com/JdeP1hSCezI26Im27fCCN2',
  },
  {
    id: 'coworking',
    label: 'Grupo Coworking',
    description: 'Avisos do espaço, benefícios para membros e dia a dia.',
    url: 'https://chat.whatsapp.com/KbBcxL3Y48V7xkLSCPkUr3',
  },
  {
    id: 'cursos_eventos',
    label: 'Cursos e Eventos',
    description: 'Agenda em primeira mão, workshops, palestras e FITI.',
    url: 'https://chat.whatsapp.com/C1IGOHfkthN460Ux1d6ttM',
  },
];

export const SURVEY_STAGE_LABELS = [
  'Você',
  'Sua experiência',
  'Visão geral',
  'Comunidade',
] as const;

export const RATING_LABELS: Record<number, string> = {
  1: 'Precisa melhorar',
  2: 'Regular',
  3: 'Boa',
  4: 'Muito boa',
  5: 'Excelente',
};
