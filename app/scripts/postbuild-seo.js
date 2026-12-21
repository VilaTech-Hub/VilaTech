import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { COWORKING_FAQ } from '../src/data/coworkingFaq.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Caminho para o diretório dist (onde ficam os arquivos gerados pelo build)
const DIST_DIR = path.resolve(__dirname, '../dist');

const SITE_ORIGIN = 'https://www.vilatechub.com.br';
const ENDERECO = 'Rua Francisco José Ferreira Sampaio, 90 · Itu Novo Centro · Itu/SP';
// Número único de telefone e WhatsApp do site: (11) 99371-0652.
const WHATSAPP_SITE = 'https://wa.me/5511993710652';
const OG_PADRAO = `${SITE_ORIGIN}/images/imgs_coworking/recepcao-og.jpg`;

const linksCoworking = [
  { label: 'Estações de trabalho', href: '/coworking/estacoes-de-trabalho' },
  { label: 'Salas de reunião', href: '/coworking/salas-de-reuniao' },
  { label: 'Auditório', href: '/coworking/auditorio' },
  { label: 'Endereço fiscal', href: '/coworking/endereco-fiscal' },
];

// Página do coworking como LocalBusiness (dados que já estão no site: endereço, telefone, mapa).
const coworkingJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${SITE_ORIGIN}/coworking#coworking`,
  name: 'Vila Tech Hub - Coworking em Itu',
  description: 'Coworking com estações de trabalho, salas de reunião, auditório para até 70 pessoas e endereço fiscal no Itu Novo Centro.',
  url: `${SITE_ORIGIN}/coworking`,
  image: OG_PADRAO,
  telephone: '+55-11-99371-0652',
  email: 'atendimento@vilatechub.com.br',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Rua Francisco José Ferreira Sampaio, 90 - Itu Novo Centro',
    addressLocality: 'Itu',
    addressRegion: 'SP',
    postalCode: '13303-536',
    addressCountry: 'BR',
  },
  geo: { '@type': 'GeoCoordinates', latitude: -23.2753375, longitude: -47.2889813 },
  parentOrganization: { '@id': `${SITE_ORIGIN}/#organizacao` },
};

// Perguntas frequentes da /coworking: mesma fonte do acordeão da página, para
// que a resposta vista pelo visitante e a lida pelo Google sejam a mesma.
// Mesma forma que src/lib/structuredData.ts gera para as outras páginas; aqui
// montada em JavaScript porque este script roda com node puro (ver o .js dos dados).
const coworkingFaqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${SITE_ORIGIN}/coworking#perguntas`,
  mainEntity: COWORKING_FAQ.map((faq) => ({
    '@type': 'Question',
    name: faq.q,
    acceptedAnswer: { '@type': 'Answer', text: faq.a },
  })),
};

// Configuração das rotas: título, descrição, imagem, pré-carregamento do herói,
// conteúdo estático (sem JavaScript), noindex e canônica.
export const routes = [
  {
    path: '/',
    title: 'Vila Tech Hub | Ecossistema de Inovação, Coworking & Cursos em Itu',
    description: 'O coworking que conecta a comunidade da inovação, tecnologia e educação, com formações práticas em Inteligência Artificial, Gestão de Negócios, Audiovisual e Games.',
    image: OG_PADRAO,
    staticBody: {
      h1: 'Coworking, cursos de tecnologia e inovação em Itu',
      intro: 'O Vila Tech Hub conecta a comunidade da inovação, tecnologia e educação em Itu: coworking, salas de reunião, auditório e formações práticas em Inteligência Artificial, Gestão de Negócios, Audiovisual e Games.',
      items: [
        'Coworking: estações de trabalho por hora, diária, mesa fixa ou pacote de horas.',
        'Salas de reunião equipadas e auditório para até 70 pessoas.',
        'Endereço fiscal e comercial no Itu Novo Centro.',
        'Cursos de IA, Gestão Executiva e Criatividade + Games: presencial, online e In Company.',
        'Instituto Vila Tech: projetos de inclusão e letramento digital, FITI e Plano Sequência.'
      ],
      links: [
        { label: 'Coworking', href: '/coworking' },
        { label: 'Cursos', href: '/cursos' },
        { label: 'Instituto', href: '/instituto' },
        { label: 'Agenda', href: '/agenda' },
        { label: 'Doe agora', href: '/doar' }
      ],
      address: ENDERECO,
      phone: true,
      ctaHref: WHATSAPP_SITE,
      ctaLabel: 'Falar no WhatsApp'
    }
  },
  {
    path: '/coworking',
    title: 'Coworking em Itu a partir de R$ 20/hora | Vila Tech Hub',
    description: 'Coworking em Itu a partir de R$ 20,00/hora: estações de trabalho, salas de reunião para até 8 pessoas e auditório no Itu Novo Centro. Por hora, dia ou mês, sem fidelidade.',
    image: OG_PADRAO,
    heroPreload: '/images/imgs_coworking/hero-poster.webp',
    jsonLd: [coworkingJsonLd, coworkingFaqJsonLd],
    staticBody: {
      h1: 'Coworking em Itu a partir de R$ 20,00 por hora',
      intro: 'Estações de trabalho, salas de reunião e auditório no Itu Novo Centro, para você e sua equipe. Por hora, por dia ou por mês, sem fidelidade. Escolha o espaço e solicite uma cotação para o período que precisa.',
      items: [
        'Estações de trabalho flexíveis e fixas, com internet de alta velocidade, armários individuais e acesso às áreas comuns.',
        'Salas de reunião com TV, projeção, internet dedicada e ambiente climatizado, para até 8 pessoas.',
        'Auditório para até 70 pessoas, com projetor profissional, sistema de som e área para coffee break.',
        'Endereço fiscal e comercial: registro de CNPJ, endereço comercial e recebimento de correspondências.',
        'Mesa fixa e equipes: posição exclusiva com gaveteiro privativo e cotação conforme número de pessoas e período.',
        'Opções por hora, período, diária, pacote de horas, mês, semestre ou ano.',
        'Day pass: um dia inteiro de acesso, sem fidelidade e sem burocracia, para conhecer o espaço antes de assinar.',
        'Incluso: Wi-Fi de alta velocidade, energia em todas as mesas, café especial à vontade, copa com micro-ondas e lounge.',
        'No Itu Novo Centro, a cerca de 11 minutos de Salto e 25 minutos de Sorocaba.'
      ],
      links: linksCoworking,
      address: ENDERECO,
      phone: true,
      ctaHref: WHATSAPP_SITE,
      ctaLabel: 'Pedir cotação no WhatsApp'
    }
  },
  {
    path: '/coworking/estacoes-de-trabalho',
    title: 'Coworking em Itu: Estações de Trabalho a partir de R$ 20/hora | Vila Tech Hub',
    description: 'Coworking em Itu com estações de trabalho a partir de R$ 20,00/hora: diária, mesa fixa ou pacote de horas no Itu Novo Centro. Internet veloz, café incluso. Solicite uma cotação.',
    staticBody: {
      h1: 'Coworking em Itu: estações de trabalho a partir de R$ 20,00/hora.',
      intro: 'Mesas compartilhadas e fixas no Itu Novo Centro. Conexão ultrarrápida redundante, café especial à vontade e ambiente climatizado projetado para seu foco diário.',
      items: [
        'Hot Desk Avulso: locação flexível por hora, 4 horas, diária (Day Pass) ou semana.',
        'Mesa Fixa Exclusiva: posição só sua, gaveteiro com chave e planos mensal, semestral ou anual.',
        'Flex 40h: franquia de 40 horas por mês para quem alterna home office e coworking.',
        'Incluso: Wi-Fi de alta velocidade, energia em todas as mesas, café especial, copa com micro-ondas e lounge.',
        'Sem fiador e sem burocracia.'
      ],
      address: ENDERECO,
      phone: true,
      ctaHref: WHATSAPP_SITE,
      ctaLabel: 'Pedir cotação no WhatsApp'
    },
    image: OG_PADRAO,
    heroPreload: '/images/coworking/estacoes-geral.webp',
    heroPreloadSrcset: '/images/coworking/estacoes-geral-800.webp 800w, /images/coworking/estacoes-geral.webp 1600w',
    heroPreloadSizes: '(min-width: 1024px) 50vw, 100vw'
  },
  {
    path: '/coworking/salas-de-reuniao',
    // Mesmo título do componente SEO da página (o mais descritivo).
    title: 'Salas de Reunião em Itu | Locação por Hora e Período | Vila Tech Hub',
    description: 'Alugue salas de reunião modernas e equipadas no Itu Novo Centro. Smart TV, ar-condicionado, Wi-Fi dedicado e café. Reserve por hora ou período no WhatsApp.',
    image: OG_PADRAO,
    heroPreload: '/images/coworking/reuniao-executiva-1.webp',
    heroPreloadSrcset: '/images/coworking/reuniao-executiva-1-800.webp 800w, /images/coworking/reuniao-executiva-1.webp 1600w',
    heroPreloadSizes: '(min-width: 1024px) 50vw, 100vw',
    staticBody: {
      h1: 'Sala de reunião em Itu, moderna e equipada para seus clientes.',
      intro: 'Espaços climatizados com Smart TV, internet veloz e café especial no Itu Novo Centro. Locação rápida por hora, período de 4h, diária ou franquia de 40h/mês.',
      items: [
        'Salas para 2, 4, 6 e até 8 pessoas.',
        'Smart TV para apresentação e videoconferência, internet dedicada e Wi-Fi redundante.',
        'Ambiente climatizado, recepção para seus convidados e café especial.',
        'Locação por hora, meio período (4h), diária (8h) ou franquia mensal de 40 horas.'
      ],
      address: ENDERECO,
      phone: true,
      ctaHref: WHATSAPP_SITE,
      ctaLabel: 'Consultar disponibilidade no WhatsApp'
    }
  },
  {
    path: '/coworking/auditorio',
    title: 'Auditório para Eventos e Workshops em Itu | Até 70 Pessoas | Vila Tech Hub',
    description: 'Alugue auditório moderno para palestras, workshops e eventos corporativos em Itu. Capacidade para 70 pessoas, projetor, som e área para coffee break. Consulte datas!',
    image: OG_PADRAO,
    heroPreload: '/images/coworking/auditorio-plateia.webp',
    heroPreloadSrcset: '/images/coworking/auditorio-plateia-800.webp 800w, /images/coworking/auditorio-plateia.webp 1600w',
    heroPreloadSizes: '(min-width: 1024px) 50vw, 100vw',
    staticBody: {
      h1: 'Auditório em Itu para eventos corporativos e workshops.',
      intro: 'Capacidade modular para até 70 pessoas no Itu Novo Centro. Telão, projetor de alta definição, sonorização profissional e área integrada para coffee break.',
      items: [
        'Formato plateia para até 70 pessoas: palestras, painéis, conferências e lançamentos.',
        'Formato com mesas para até 56 pessoas: workshops e cursos com notebooks.',
        'Projetor e telão de alta definição, microfones sem fio e sonorização.',
        'Climatização, iluminação ajustável e espaço anexo para coffee break.'
      ],
      address: ENDERECO,
      phone: true,
      ctaHref: WHATSAPP_SITE,
      ctaLabel: 'Consultar datas no WhatsApp'
    }
  },
  {
    path: '/coworking/endereco-fiscal',
    title: 'Endereço Fiscal e Comercial em Itu | Vila Tech Hub',
    description: 'Abra ou transfira seu CNPJ para o melhor endereço comercial de Itu. Gestão de correspondências, redução de custos e conformidade contábil no Vila Tech Hub.',
    image: OG_PADRAO,
    heroPreload: '/images/coworking/recepcao-principal.webp',
    heroPreloadSrcset: '/images/coworking/recepcao-principal-800.webp 800w, /images/coworking/recepcao-principal.webp 1600w',
    heroPreloadSizes: '(min-width: 1024px) 50vw, 100vw',
    staticBody: {
      h1: 'Endereço fiscal e comercial em Itu para o seu CNPJ.',
      intro: 'Abra sua empresa ou transfira sua sede com endereço fiscal no Itu Novo Centro, com gestão de correspondências.',
      items: [
        'Endereço fiscal aceito na Receita Federal, JUCESP e Prefeitura para emissão de CNPJ, alvará e notas fiscais.',
        'Endereço comercial para divulgar no site, redes sociais, cartões e propostas.',
        'Recebimento de correspondências com aviso por WhatsApp ou e-mail.',
        'Sem IPTU, condomínio, fiador ou contas de consumo.',
        'Desconto na locação de salas de reunião.'
      ],
      address: ENDERECO,
      phone: true,
      ctaHref: WHATSAPP_SITE,
      ctaLabel: 'Falar no WhatsApp'
    }
  },
  {
    path: '/agenda',
    title: 'Agenda Vila Tech Hub | Eventos, Cursos de IA & Tecnologia em Itu',
    description: 'Acompanhe o calendário de atividades do Vila Tech Hub em Itu, SP. Palestras, cursos de Inteligência Artificial, workshops de tecnologia e eventos corporativos gratuitos e pagos.',
    image: 'https://www.vilatechub.com.br/images/agenda/evento-1.jpg'
  },
  {
    path: '/doar',
    title: 'Faça sua Doação | Instituto Vila Tech',
    description: 'Apoie o Instituto Vila Tech e transforme o futuro de jovens em vulnerabilidade social através de educação e tecnologia.',
    image: OG_PADRAO,
    staticBody: {
      h1: 'Doe para o Instituto Vila Tech',
      intro: 'O Instituto Cultural e Educacional Vila Tech é uma associação sem fins lucrativos. Sua doação viabiliza bolsas de estudo, infraestrutura e inclusão digital de jovens em Itu, SP.',
      items: [
        'Pix (CNPJ): 58.473.428/0001-31 · Instituto Cultural e Educacional Vila Tech.',
        'Cartão: doação única ou mensal, com pagamento seguro.',
        'Destino: Instituto (onde for mais necessário), FITI ou Plano Sequência.',
        'Empresas: patrocínio e investimento social; contrapartidas e visibilidade são apresentadas em conversa com a equipe do Instituto.'
      ],
      links: [
        { label: 'FITI', href: '/fiti' },
        { label: 'Plano Sequência', href: '/plano-sequencia' },
        { label: 'Instituto', href: '/instituto' }
      ],
      address: ENDERECO,
      phone: true,
      ctaHref: WHATSAPP_SITE,
      ctaLabel: 'Falar com o Instituto no WhatsApp'
    }
  },
  {
    path: '/politica-de-privacidade',
    title: 'Política de Privacidade | Instituto Cultural e Educacional Vila Tech',
    description: 'Esta política de privacidade descreve como o Instituto Cultural e Educacional Vila Tech coleta, usa e protege suas informações.',
    image: OG_PADRAO
  },
  {
    path: '/termos-de-uso',
    title: 'Termos de Uso | Instituto Cultural e Educacional Vila Tech',
    description: 'Termos de uso do site do Instituto Cultural e Educacional Vila Tech.',
    image: OG_PADRAO
  },
  {
    path: '/instituto',
    title: 'Instituto Vila Tech | Inclusão e Letramento Digital em Itu, SP',
    description: 'Projetos de inclusão e letramento digital do Instituto Cultural e Educacional Vila Tech em Itu, SP: bolsas de formação gratuitas para alunos de escolas públicas e comunidades de baixa renda e trilhas práticas em tecnologia.',
    staticBody: {
      h1: 'Instituto Vila Tech: inclusão e letramento digital em Itu.',
      intro: 'O Instituto Cultural e Educacional Vila Tech promove inclusão digital e inserção no mercado de trabalho por meio de experiências que conectam educação, criatividade, tecnologia, arte e cultura.',
      items: [
        'Bolsas de formação gratuitas para alunos de escolas públicas e comunidades de baixa renda.',
        'Trilhas de aprendizado práticas e acessíveis em tecnologia, inteligência artificial, audiovisual e games.',
        '+26 trilhas de formação, +150 alunos presenciais por mês e +900 pessoas impactadas.',
        'Sua doação mantém bolsas de estudo, equipamentos e infraestrutura.'
      ],
      links: [
        { label: 'FITI', href: '/fiti' },
        { label: 'Plano Sequência', href: '/plano-sequencia' }
      ],
      address: ENDERECO,
      phone: false,
      ctaHref: '/doar',
      ctaLabel: 'Apoie com uma doação'
    },
    image: 'https://www.vilatechub.com.br/images/instituto/ecossistema.webp',
    heroPreload: '/images/instituto/ecossistema.webp'
  },
  {
    path: '/cursos',
    title: 'Cursos de IA, Gestão e Criatividade | Vila Tech Educação',
    description: 'Formação prática em Inteligência Artificial, Gestão Executiva e Criatividade + Games. Hoje em turmas in company; cursos online com inscrição aberta em 2027. Vila Tech Hub, Itu/SP.',
    image: 'https://www.vilatechub.com.br/images/plataforma_educacional/teclado-neon-og.jpg',
    heroPreload: '/images/plataforma_educacional/teclado-neon-1600.webp',
    staticBody: {
      h1: 'Cursos de aplicação prática de Inteligência Artificial conduzidos com inteligência humana',
      intro: 'Plataforma de cursos ágeis do Vila Tech Hub com formação prática em três pilares. Hoje a formação acontece em turmas in company, montadas com a empresa; os cursos online com inscrição aberta ao público entram no ar em 2027.',
      items: [
        'Disponível hoje: turmas in company, com os módulos, o formato e a data definidos junto com a empresa.',
        'Em 2027: cursos online com inscrição aberta ao público. Ainda sem data de abertura e sem inscrição disponível.',
        'AcademIA: ferramentas de IA para negócios, do nível iniciante à IA avançada agêntica, em 6 módulos.',
        'Escola de Gestão: formação executiva em estratégia e continuidade, pessoas e cultura, governança e crescimento.',
        'Criatividade + Games: edição de vídeo com IA, animação, games e projetos audiovisuais.',
        'Formatos: presencial no Vila Tech Hub em Itu, online e na sua empresa.'
      ],
      links: [
        { label: 'O que está no ar hoje', href: '/cursos#status' },
        { label: 'AcademIA', href: '/cursos#academia-ia' },
        { label: 'Escola de Gestão', href: '/cursos#escola-de-gestao' },
        { label: 'Criatividade + Games', href: '/cursos#criatividade-games' },
        { label: 'Turmas in company', href: '/cursos#empresas' }
      ],
      address: ENDERECO,
      phone: false,
      ctaHref: WHATSAPP_SITE,
      ctaLabel: 'Falar com a equipe no WhatsApp'
    }
  },
  {
    path: '/plano-sequencia',
    title: 'Plano Sequência | Academia de Cinema Popular Comunitário',
    description: 'Quando a cidade se conta, ela se enxerga. Formação audiovisual para jovens: aprendizado, criação, produção e exibição.',
    image: 'https://www.vilatechub.com.br/images/projeto_captacao/cinema.webp',
    heroPreload: '/images/projeto_captacao/cinema.webp',
    staticBody: {
      h1: 'Plano Sequência: quando o território entra em cena.',
      intro: 'Academia de cinema popular comunitário do Instituto Vila Tech. Um projeto de educação ágil para formação e capacitação em audiovisual e cinema.',
      items: [
        'Trilha prática de 120 h: 96 h em sete módulos (olhar, pesquisa, roteiro, câmera, som e luz, produção, edição e circulação) + 24 h de produção final orientada.',
        'Piloto de 12 meses (preparar, formar, produzir, circular) com 3 turmas de 20 jovens e encontros presenciais.',
        'Formação gratuita, sem exigência de experiência; pelo menos 75% das vagas para jovens de baixa renda ou inscritos no CadÚnico. Ninguém fica de fora por falta de equipamento.',
        'Metas do piloto: obras de 3 a 8 minutos, 6 encontros de carreira e banco de talentos.',
        'Como apoiar: doação direta ou, para empresas, patrocinador âncora, empresas apoiadoras e encontros de carreira, com contrapartidas combinadas em conversa com a equipe.',
        'Em captação por apoio direto; será inscrito em mecanismos públicos de incentivo à cultura (Lei Rouanet/PRONAC e ProAC ICMS).'
      ],
      links: [
        { label: 'Quero doar', href: '/doar?projeto=plano-sequencia' },
        { label: 'Quero patrocinar', href: '/doar?projeto=plano-sequencia#empresas' },
        { label: 'Instituto Vila Tech', href: '/instituto' }
      ],
      address: ENDERECO,
      phone: false,
      ctaHref: '/doar?projeto=plano-sequencia',
      ctaLabel: 'Apoie o Plano Sequência'
    }
  },
  {
    // Endereço antigo do mesmo projeto: continua funcionando, com canônica para /plano-sequencia.
    path: '/plano-aberto',
    canonicalPath: '/plano-sequencia',
    title: 'Plano Sequência | Academia de Cinema Popular Comunitário',
    description: 'Quando a cidade se conta, ela se enxerga. Formação audiovisual para jovens: aprendizado, criação, produção e exibição.',
    image: 'https://www.vilatechub.com.br/images/projeto_captacao/cinema.webp',
    heroPreload: '/images/projeto_captacao/cinema.webp',
    staticBodyFrom: '/plano-sequencia'
  },
  {
    path: '/fiti',
    title: 'FITI — O futuro encontra lugar em Itu',
    description: 'FITI — Festival de Inovação, Criatividade e Tecnologia de Itu. Uma cidade-campus para ideias, negócios e cultura.',
    image: 'https://www.vilatechub.com.br/images/fiti/bom-jesus-mapping.webp',
    heroPreload: '/images/fiti/bom-jesus-mapping.webp',
    staticBody: {
      h1: 'FITI · Festival de Inovação, Criatividade e Tecnologia de Itu',
      intro: 'Um festival distribuído por fábricas históricas, museus, hubs, praças, parques e mesas da cidade, com uma agenda única. Realização: Instituto Vila Tech.',
      items: [
        'Metas: 4 dias (quinta a domingo: Abrir, Conectar, Ocupar, Celebrar), 8 espaços, 70 atividades, 6 mil pessoas, 10 obras comissionadas e 40 rodadas de negócios.',
        'Três circuitos: FITI Conversa, FITI Viva e FITI Negócios.',
        'Acesso e formação (metas): pelo menos 80% da oferta cultural gratuita, 500 vagas para estudantes e educadores, 12 oficinas e masterclasses com 240 vagas, atividades com Libras, legenda e audiodescrição.',
        'Como apoiar: doação direta ou, para empresas, patrocínio, expositores, ativações e experiências de marca, apoio em bens ou serviços e rodadas de negócios. Contrapartidas e visibilidade são definidas em conversa com a equipe.',
        'Em captação por apoio direto; será inscrito em mecanismos públicos de incentivo à cultura (Lei Rouanet/PRONAC e ProAC ICMS).'
      ],
      links: [
        { label: 'Seja marca parceira do FITI', href: '/doar?projeto=fiti#empresas' },
        { label: 'Faça sua contribuição', href: '/doar?projeto=fiti' },
        { label: 'Instituto Vila Tech', href: '/instituto' }
      ],
      address: ENDERECO,
      phone: false,
      ctaHref: '/doar?projeto=fiti#empresas',
      ctaLabel: 'Seja marca parceira do FITI'
    }
  },
  {
    // Programação de outubro e novembro de 2026 já encerrada: fora do Google e do sitemap.
    path: '/calendario',
    noindex: true,
    title: 'Agenda Vila Tech Hub | Outubro e Novembro 2026',
    description: 'Ideias que movem. Encontros que transformam. Cursos e encontros presenciais no Vila Tech Hub para ampliar repertórios, conectar pessoas e impulsionar negócios.',
    image: 'https://www.vilatechub.com.br/images/agenda/evento-1.jpg'
  },
  {
    path: '/pesquisa',
    noindex: true,
    title: 'Pesquisa de Experiência | Vila Tech Hub',
    description: 'Conte pra gente como foi sua experiência no Vila Tech Hub e ajude a construir o futuro do ecossistema de inovação em Itu.',
    image: OG_PADRAO
  },
  {
    path: '/doacao-sucesso',
    noindex: true,
    title: 'Doação Confirmada | Instituto Vila Tech',
    description: 'Obrigado por sua contribuição ao Instituto Vila Tech.',
    image: OG_PADRAO
  },
  {
    path: '/doacao-cancelada',
    noindex: true,
    title: 'Doação Cancelada | Instituto Vila Tech',
    description: 'Sua doação não foi concluída.',
    image: OG_PADRAO
  }
];

for (const route of routes) {
  if (route.staticBodyFrom) route.staticBody = routes.find((r) => r.path === route.staticBodyFrom).staticBody;
}

/** Rotas que entram no sitemap (todas as públicas, menos as marcadas com noindex e as que apontam a canônica para outra URL). */
export const sitemapRoutes = routes.filter((route) => !route.noindex && !route.canonicalPath);

const escapeHtml = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// Conteúdo principal da página em HTML puro, para quem lê a página sem rodar JavaScript
// (robô de anúncios do Google, buscadores, conexões lentas). O React substitui este
// conteúdo ao montar a aplicação, então a página que a pessoa vê continua a mesma.
export function renderStaticBody(body) {
  const items = body.items.map((item) => `<li style="margin:0 0 8px">${escapeHtml(item)}</li>`).join('');
  const links = body.links && body.links.length
    ? `<p style="margin:24px 0 0;line-height:1.8">${body.links.map((link) => `<a href="${escapeHtml(link.href)}" style="color:#fff;margin-right:16px">${escapeHtml(link.label)}</a>`).join('')}</p>`
    : '';
  const phone = body.phone
    ? `<p style="margin:16px 0 0">Telefone: <a href="tel:+5511993710652" style="color:#fff">(11) 99371-0652</a></p>`
    : '';
  return `<main data-static-fallback style="background:#0a0a0a;color:#fff;font-family:system-ui,sans-serif;min-height:100vh;padding:128px 24px 64px"><div style="max-width:720px;margin:0 auto">` +
    `<h1 style="font-size:32px;line-height:1.2;margin:0 0 16px">${escapeHtml(body.h1)}</h1>` +
    `<p style="font-size:18px;line-height:1.5;color:#d1d5db;margin:0 0 24px">${escapeHtml(body.intro)}</p>` +
    `<ul style="padding-left:20px;line-height:1.5;color:#e5e7eb;margin:0">${items}</ul>${links}` +
    `<p style="margin:24px 0 0;color:#d1d5db">${escapeHtml(body.address)}</p>${phone}` +
    `<p style="margin:24px 0 0"><a href="${escapeHtml(body.ctaHref)}" style="display:inline-block;background:#378ADD;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:700">${escapeHtml(body.ctaLabel)}</a></p>` +
    `</div></main>`;
}

const DEFAULT_PRELOAD = /\s*<link\b[^>]*rel="preload"[^>]*href="\/images\/instituto\/ecossistema\.webp"[^>]*>/;

// Match tag attributes, never the previous marketing copy. That copy changes often.
export function renderSeoHtml(baseHtml, route) {
  let html = baseHtml.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);
  if (route.heroPreload) {
    // Responsive preload: the browser fetches the same file the <img srcset> will use.
    const responsive = route.heroPreloadSrcset
      ? ` imagesrcset="${escapeHtml(route.heroPreloadSrcset)}" imagesizes="${escapeHtml(route.heroPreloadSizes || '100vw')}"`
      : '';
    html = html.replace(
      'href="/images/instituto/ecossistema.webp"',
      `href="${escapeHtml(encodeURI(route.heroPreload))}"${responsive}`
    );
  } else {
    // Sem imagem de destaque definida, nada é pré-carregado (inclusive na página inicial, que abre com vídeo).
    html = html.replace(DEFAULT_PRELOAD, '');
  }
  const setMeta = (name, value, attribute = 'name') => {
    const pattern = new RegExp(`<meta\\b[^>]*\\b${attribute}=["']${name}["'][^>]*>`, 'gi');
    html = html.replace(pattern, '');
    html = html.replace('</head>', `  <meta ${attribute}="${name}" content="${escapeHtml(value)}" />\n</head>`);
  };
  const canonical = SITE_ORIGIN + (route.canonicalPath || route.path);
  setMeta('description', route.description);
  setMeta('og:title', route.title, 'property');
  setMeta('og:description', route.description, 'property');
  setMeta('og:url', canonical, 'property');
  setMeta('og:image', route.image, 'property');
  setMeta('twitter:title', route.title);
  setMeta('twitter:description', route.description);
  setMeta('twitter:image', route.image);
  if (route.noindex) setMeta('robots', 'noindex, follow');
  for (const data of route.jsonLd || []) {
    const json = JSON.stringify(data).replaceAll('<', '\\u003c');
    html = html.replace('</head>', `  <script type="application/ld+json">${json}</script>\n</head>`);
  }
  if (route.staticBody) html = html.replace('<div id="root"></div>', `<div id="root">${renderStaticBody(route.staticBody)}</div>`);
  html = html.replace(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi, '');
  return html.replace('</head>', `  <link rel="canonical" href="${canonical}" />\n</head>`);
}

export function renderSitemap() {
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    sitemapRoutes.map(route => `  <url><loc>${SITE_ORIGIN}${route.path}</loc></url>`).join('\n') +
    '\n</urlset>\n';
}

export function generateStaticSEO(distDir = DIST_DIR) {
  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) throw new Error('index.html não encontrado. Rode o build primeiro.');
  const baseHtml = fs.readFileSync(indexPath, 'utf-8');
  for (const route of routes) {
    const routeDir = path.join(distDir, route.path.substring(1));
    fs.mkdirSync(routeDir, { recursive: true });
    fs.writeFileSync(path.join(routeDir, 'index.html'), renderSeoHtml(baseHtml, route));
    console.log(`SEO estático gerado para: ${route.path}`);
  }
  // Fonte única do sitemap: as mesmas rotas públicas dos metadados acima.
  // Admin, confirmações de doação, pesquisa e agenda vencida ficam de fora.
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), renderSitemap());
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) generateStaticSEO();
