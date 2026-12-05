import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Caminho para o diretório dist (onde ficam os arquivos gerados pelo build)
const DIST_DIR = path.resolve(__dirname, '../dist');

// Configuração das rotas e suas respectivas imagens e títulos para SEO
export const routes = [
  {
    path: '/',
    title: 'Vila Tech Hub | Ecossistema de Inovação, Coworking & Cursos em Itu',
    description: 'O coworking que conecta a comunidade da inovação, tecnologia e educação, com formações práticas em Inteligência Artificial, Gestão de Negócios, Audiovisual e Games.',
    image: 'https://www.vilatechub.com.br/images/imgs_coworking/recepcao-og.jpg'
  },
  {
    path: '/coworking',
    title: 'Coworking em Itu | Vila Tech Hub',
    description: 'Coworking, salas de reunião e auditório em Itu. Opções por hora, período, diária, pacote de horas, mês, semestre ou ano. Solicite uma cotação.',
    image: 'https://www.vilatechub.com.br/images/imgs_coworking/recepcao-og.jpg',
    heroPreload: '/images/imgs_coworking/hero-poster.webp'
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
      address: 'Rua Francisco José Ferreira Sampaio, 90 · Itu Novo Centro · Itu/SP',
      phone: true,
      ctaHref: 'https://wa.me/5511997321522',
      ctaLabel: 'Pedir cotação no WhatsApp'
    },
    image: 'https://www.vilatechub.com.br/images/imgs_coworking/recepcao-og.jpg',
    heroPreload: '/images/coworking/estacoes-geral.webp',
    heroPreloadSrcset: '/images/coworking/estacoes-geral-800.webp 800w, /images/coworking/estacoes-geral.webp 1600w',
    heroPreloadSizes: '(min-width: 1024px) 50vw, 100vw'
  },
  {
    path: '/coworking/salas-de-reuniao',
    title: 'Salas de Reunião em Itu | Vila Tech Hub',
description: 'Salas de reunião executivas em Itu com Smart TV, ambiente climatizado, Wi-Fi veloz e café cortesia. Locação por hora, meio período ou diária.',
    image: 'https://www.vilatechub.com.br/images/imgs_coworking/recepcao-og.jpg',
    heroPreload: '/images/coworking/reuniao-executiva-1.webp',
    heroPreloadSrcset: '/images/coworking/reuniao-executiva-1-800.webp 800w, /images/coworking/reuniao-executiva-1.webp 1600w',
    heroPreloadSizes: '(min-width: 1024px) 50vw, 100vw'
  },
  {
    path: '/coworking/auditorio',
    title: 'Auditório para Eventos em Itu | Vila Tech Hub',
    description: 'Auditório moderno em Itu para até 70 pessoas com projetor de alta definição, sonorização, microfones, área de coffee break e climatização.',
    image: 'https://www.vilatechub.com.br/images/imgs_coworking/recepcao-og.jpg',
    heroPreload: '/images/coworking/auditorio-plateia.webp',
    heroPreloadSrcset: '/images/coworking/auditorio-plateia-800.webp 800w, /images/coworking/auditorio-plateia.webp 1600w',
    heroPreloadSizes: '(min-width: 1024px) 50vw, 100vw'
  },
  {
    path: '/coworking/endereco-fiscal',
    title: 'Endereço Fiscal e Comercial em Itu | Vila Tech Hub',
    description: 'Abra ou transfira seu CNPJ para o melhor endereço comercial de Itu. Gestão de correspondências, redução de custos e conformidade contábil no Vila Tech Hub.',
    image: 'https://www.vilatechub.com.br/images/imgs_coworking/recepcao-og.jpg',
    heroPreload: '/images/coworking/recepcao-principal.webp',
    heroPreloadSrcset: '/images/coworking/recepcao-principal-800.webp 800w, /images/coworking/recepcao-principal.webp 1600w',
    heroPreloadSizes: '(min-width: 1024px) 50vw, 100vw'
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
    image: 'https://www.vilatechub.com.br/images/imgs_coworking/recepcao-og.jpg'
  },
  {
    path: '/politica-de-privacidade',
    title: 'Política de Privacidade | Instituto Cultural e Educacional Vila Tech',
    description: 'Esta política de privacidade descreve como o Instituto Cultural e Educacional Vila Tech coleta, usa e protege suas informações.',
    image: 'https://www.vilatechub.com.br/images/imgs_coworking/recepcao-og.jpg'
  },
  {
    path: '/termos-de-uso',
    title: 'Termos de Uso | Instituto Cultural e Educacional Vila Tech',
    description: 'Termos de uso do site do Instituto Cultural e Educacional Vila Tech.',
    image: 'https://www.vilatechub.com.br/images/imgs_coworking/recepcao-og.jpg'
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
      address: 'Rua Francisco José Ferreira Sampaio, 90 · Itu Novo Centro · Itu/SP',
      phone: false,
      ctaHref: '/doar',
      ctaLabel: 'Apoie com uma doação'
    },
    image: 'https://www.vilatechub.com.br/images/instituto/ecossistema.webp'
  },
  {
    path: '/cursos',
    title: 'Cursos de IA, Gestão e Criatividade em Itu | Vila Tech Educação',
    description: 'Formação prática em Inteligência Artificial, Gestão Executiva e Criatividade + Games. Presencial, online e In Company. Vila Tech Hub, Itu/SP.',
    image: 'https://www.vilatechub.com.br/images/plataforma_educacional/teclado-neon-og.jpg'
  },
  {
    path: '/plano-aberto',
    title: 'Plano Sequência | Academia de Cinema Popular Comunitário',
    description: 'Quando a cidade se conta, ela se enxerga. Formação audiovisual para jovens: aprendizado, criação, produção e exibição.',
    image: 'https://www.vilatechub.com.br/images/projeto_captacao/cinema.webp'
  },
  {
    path: '/fiti',
    title: 'FITI — O futuro encontra lugar em Itu',
    description: 'FITI — Festival de Inovação, Criatividade e Tecnologia de Itu. Uma cidade-campus para ideias, negócios e cultura.',
    image: 'https://www.vilatechub.com.br/images/fiti/bom-jesus-mapping.webp'
  },
  {
    path: '/calendario',
    title: 'Agenda Vila Tech Hub | Outubro e Novembro 2026',
    description: 'Ideias que movem. Encontros que transformam. Cursos e encontros presenciais no Vila Tech Hub para ampliar repertórios, conectar pessoas e impulsionar negócios.',
    image: 'https://www.vilatechub.com.br/images/agenda/evento-1.jpg'
  },
  {
    path: '/pesquisa',
    title: 'Pesquisa de Experiência | Vila Tech Hub',
    description: 'Conte pra gente como foi sua experiência no Vila Tech Hub e ajude a construir o futuro do ecossistema de inovação em Itu.',
    image: 'https://www.vilatechub.com.br/images/imgs_coworking/recepcao-og.jpg'
  }
];

const SITE_ORIGIN = 'https://www.vilatechub.com.br';
const escapeHtml = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// Conteúdo principal da página em HTML puro, para quem lê a página sem rodar JavaScript
// (robô de anúncios do Google, buscadores, conexões lentas). O React substitui este
// conteúdo ao montar a aplicação, então a página que a pessoa vê continua a mesma.
export function renderStaticBody(body) {
  const items = body.items.map((item) => `<li style="margin:0 0 8px">${escapeHtml(item)}</li>`).join('');
  const phone = body.phone
    ? `<p style="margin:16px 0 0">Telefone: <a href="tel:+5511993710652" style="color:#fff">(11) 99371-0652</a></p>`
    : '';
  return `<main data-static-fallback style="background:#0a0a0a;color:#fff;font-family:system-ui,sans-serif;min-height:100vh;padding:128px 24px 64px"><div style="max-width:720px;margin:0 auto">` +
    `<h1 style="font-size:32px;line-height:1.2;margin:0 0 16px">${escapeHtml(body.h1)}</h1>` +
    `<p style="font-size:18px;line-height:1.5;color:#d1d5db;margin:0 0 24px">${escapeHtml(body.intro)}</p>` +
    `<ul style="padding-left:20px;line-height:1.5;color:#e5e7eb;margin:0">${items}</ul>` +
    `<p style="margin:24px 0 0;color:#d1d5db">${escapeHtml(body.address)}</p>${phone}` +
    `<p style="margin:24px 0 0"><a href="${escapeHtml(body.ctaHref)}" style="display:inline-block;background:#378ADD;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:700">${escapeHtml(body.ctaLabel)}</a></p>` +
    `</div></main>`;
}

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
  }
  const setMeta = (name, value, attribute = 'name') => {
    const pattern = new RegExp(`<meta\\b[^>]*\\b${attribute}=["']${name}["'][^>]*>`, 'gi');
    html = html.replace(pattern, '');
    html = html.replace('</head>', `  <meta ${attribute}="${name}" content="${escapeHtml(value)}" />\n</head>`);
  };
  setMeta('description', route.description);
  setMeta('og:title', route.title, 'property');
  setMeta('og:description', route.description, 'property');
  setMeta('og:url', SITE_ORIGIN + route.path, 'property');
  setMeta('og:image', route.image, 'property');
  setMeta('twitter:title', route.title);
  setMeta('twitter:description', route.description);
  setMeta('twitter:image', route.image);
  if (route.staticBody) html = html.replace('<div id="root"></div>', `<div id="root">${renderStaticBody(route.staticBody)}</div>`);
  html = html.replace(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi, '');
  return html.replace('</head>', `  <link rel="canonical" href="${SITE_ORIGIN}${route.path}" />\n</head>`);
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
  // The sitemap uses exactly the same public routes as the generated metadata.
  // Admin and donation confirmation URLs are intentionally not listed.
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    routes.map(route => `  <url><loc>${SITE_ORIGIN}${route.path}</loc></url>`).join('\n') +
    '\n</urlset>\n';
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) generateStaticSEO();
