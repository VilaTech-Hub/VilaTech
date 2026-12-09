import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { routes, sitemapRoutes, generateStaticSEO } from '../scripts/postbuild-seo.js';
import { canonicalUrl } from '../src/lib/seo-url.ts';
import { faqJsonLd } from '../src/lib/structuredData.ts';

const ORIGIN = 'https://www.vilatechub.com.br';

test('canonical metadata consolidates protocol, host, query, fragment and slash variants', () => {
  for (const input of [
    'http://vilatechub.com.br/coworking/?gclid=example#cotacao',
    'https://preview.vercel.app/coworking?utm_source=test',
    'http://localhost:5173/coworking/', '/coworking',
  ]) assert.equal(canonicalUrl(input), 'https://www.vilatechub.com.br/coworking');
  assert.equal(canonicalUrl('https://vilatechub.com.br/?gclid=example#home'), 'https://www.vilatechub.com.br/');
});

test('every public route ships distinct metadata and a matching sitemap without JS', () => {
  const distDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vth-seo-'));
  const base = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  try {
    fs.writeFileSync(path.join(distDir, 'index.html'), base);
    generateStaticSEO(distDir);
    const sitemap = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
    const unescape = s => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>');
    const htmlRoutes = [...fs.readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8').matchAll(/<Route path="([^"*]+)"/g)]
      .map(m => m[1]).filter(p => p.startsWith('/') && !p.startsWith('/admin'));
    assert.deepEqual(routes.map(r => r.path).sort(), htmlRoutes.sort());
    for (const route of routes) {
      const canonical = ORIGIN + (route.canonicalPath || route.path);
      const html = fs.readFileSync(path.join(distDir, route.path.slice(1), 'index.html'), 'utf8');
      const metas = [...html.matchAll(/<meta (name|property)="([^"]+)" content="([^"]*)"/g)];
      for (const [name, value] of [['description', route.description], ['og:description', route.description], ['twitter:description', route.description], ['og:url', canonical]]) {
        const found = metas.filter(m => m[2] === name);
        assert.equal(found.length, 1, route.path + ': ' + name);
        assert.equal(unescape(found[0][3]), value);
      }
      assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
      assert.ok(html.includes(`<link rel="canonical" href="${canonical}" />`), route.path + ': canonical');
      assert.equal(html.match(/<script>[\s\S]*?<\/script>/)[0], base.match(/<script>[\s\S]*?<\/script>/)[0], 'Tracking remains unchanged');
      const bodyOut = html.slice(html.indexOf('<body>'));
      const bodyBase = base.slice(base.indexOf('<body>'));
      if (route.staticBody) {
        // Static content only fills the empty #root; React replaces it on mount.
        assert.equal(bodyOut.replace(/<div id="root">[\s\S]*?<\/main><\/div>/, '<div id="root"></div>'), bodyBase, route.path + ': only #root changes');
        assert.ok(bodyOut.includes('<h1 style="font-size:32px;line-height:1.2;margin:0 0 16px">' + route.staticBody.h1.replaceAll('&', '&amp;') + '</h1>'), route.path + ': static h1');
        assert.equal((bodyOut.match(/<h1\b/g) || []).length, 1, route.path + ': one static h1');
        assert.ok(bodyOut.includes('data-static-fallback'), route.path + ': fallback marker');
      } else {
        assert.equal(bodyOut, bodyBase, 'Visible app remains unchanged');
      }
      if (route.noindex) {
        assert.ok(html.includes('<meta name="robots" content="noindex, follow" />'), route.path + ': noindex');
        assert.ok(!sitemap.includes(`<loc>${ORIGIN}${route.path}</loc>`), route.path + ': fora do sitemap');
      } else {
        assert.ok(!html.includes('noindex'), route.path + ': indexável');
      }
      if (!route.noindex && !route.canonicalPath) {
        assert.ok(sitemap.includes(`<loc>${ORIGIN}${route.path}</loc>`), route.path + ': no sitemap');
      }
      const imagePreloads = [...html.matchAll(/<link rel="preload" as="image" href="([^"]+)"/g)].map((match) => match[1]);
      assert.deepEqual(imagePreloads, route.heroPreload ? [encodeURI(route.heroPreload)] : [], route.path + ': preload');
      if (route.heroPreload) {
        assert.ok(fs.existsSync(new URL('../public' + route.heroPreload, import.meta.url)), route.path + ': preload existe');
      }
      if (route.heroPreloadSrcset) {
        assert.ok(html.includes(`imagesrcset="${route.heroPreloadSrcset}"`), route.path + ': imagesrcset');
        for (const candidate of route.heroPreloadSrcset.split(',').map(c => c.trim().split(' ')[0])) {
          assert.ok(fs.existsSync(new URL('../public' + decodeURI(candidate), import.meta.url)), route.path + ': ' + candidate);
        }
      }
      // A organização vem do index.html e aparece uma vez em toda página.
      assert.equal((html.match(/"@id": "https:\/\/www\.vilatechub\.com\.br\/#organizacao"/g) || []).length, 1, route.path + ': organização');
      for (const block of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(block[1]);
    }
    assert.ok(!sitemap.includes('/admin'));
    for (const hidden of ['/doacao-sucesso', '/doacao-cancelada', '/pesquisa', '/calendario', '/plano-aberto']) {
      assert.ok(!sitemap.includes(`<loc>${ORIGIN}${hidden}</loc>`), hidden + ' fora do sitemap');
    }
    for (const listed of ['/', '/coworking', '/cursos', '/instituto', '/doar', '/fiti', '/plano-sequencia', '/coworking/salas-de-reuniao', '/coworking/auditorio', '/coworking/endereco-fiscal']) {
      assert.ok(sitemap.includes(`<loc>${ORIGIN}${listed}</loc>`), listed + ' no sitemap');
    }
    assert.equal(sitemapRoutes.length, (sitemap.match(/<url>/g) || []).length);
  } finally { fs.rmSync(distDir, { recursive: true, force: true }); }
});

test('main landing pages ship readable HTML without JavaScript', () => {
  const required = ['/', '/coworking', '/coworking/estacoes-de-trabalho', '/coworking/salas-de-reuniao', '/coworking/auditorio',
    '/coworking/endereco-fiscal', '/cursos', '/doar', '/fiti', '/instituto', '/plano-sequencia', '/plano-aberto'];
  for (const p of required) {
    const route = routes.find(r => r.path === p);
    assert.ok(route?.staticBody, p + ': staticBody');
    assert.ok(route.staticBody.h1 && route.staticBody.intro && route.staticBody.items.length >= 3 && route.staticBody.ctaHref, p + ': conteúdo completo');
  }
  // FITI e Plano Sequência: nenhum valor em R$; captação descrita como futura inscrição, nunca como aprovada.
  for (const p of ['/fiti', '/plano-sequencia']) {
    const text = JSON.stringify(routes.find(r => r.path === p).staticBody);
    assert.ok(!text.includes('R$'), p + ': sem valores em R$');
    assert.ok(text.includes('será inscrito em mecanismos públicos de incentivo à cultura'), p + ': linha de captação');
    assert.ok(!/aprovad/i.test(text), p + ': não dizer aprovado');
  }
  assert.ok(JSON.stringify(routes.find(r => r.path === '/plano-sequencia').staticBody).includes('120 h: 96 h em sete módulos'));
  // O endereço antigo do Plano Sequência aponta a canônica para o novo.
  assert.equal(routes.find(r => r.path === '/plano-aberto').canonicalPath, '/plano-sequencia');
  // A home não pré-carrega imagem (abre com vídeo); o coworking declara o LocalBusiness.
  assert.equal(routes.find(r => r.path === '/').heroPreload, undefined);
  assert.equal(routes.find(r => r.path === '/coworking').jsonLd[0]['@type'], 'LocalBusiness');
});

test('sitemap has a single source (postbuild), not a stale public copy', () => {
  assert.ok(!fs.existsSync(new URL('../public/sitemap.xml', import.meta.url)));
  assert.ok(!fs.existsSync(new URL('../public/project-detail.html', import.meta.url)));
});

test('static titles match the titles set by each page in React', () => {
  const pages = {
    '/coworking': 'pages/CoworkingPage.tsx',
    '/coworking/estacoes-de-trabalho': 'pages/coworking/WorkstationsLandingPage.tsx',
    '/coworking/salas-de-reuniao': 'pages/coworking/MeetingRoomsLandingPage.tsx',
    '/coworking/auditorio': 'pages/coworking/AuditoriumLandingPage.tsx',
    '/coworking/endereco-fiscal': 'pages/coworking/FiscalAddressLandingPage.tsx',
    '/cursos': 'pages/CoursesLandingPage.tsx',
    '/doar': 'pages/DonationPage.tsx',
    '/fiti': 'pages/FitiPage.tsx',
    '/plano-sequencia': 'pages/PlanoAbertoPage.tsx',
    '/instituto': 'pages/InstitutePage.tsx',
  };
  for (const [p, file] of Object.entries(pages)) {
    const source = fs.readFileSync(new URL('../src/' + file, import.meta.url), 'utf8');
    const seo = source.slice(source.indexOf('<SEO'));
    const title = seo.match(/title="([^"]+)"/)[1];
    assert.equal(routes.find(r => r.path === p).title, title, p + ': título igual ao do componente');
  }
});

test('JSON-LD da organização lista os perfis oficiais', () => {
  const base = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const org = JSON.parse(base.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(org.sameAs, [
    'https://www.instagram.com/instituto_cevt',
    'https://www.facebook.com/vilatechub',
    'https://www.youtube.com/@vilatechitu597',
  ]);
  const config = fs.readFileSync(new URL('../src/config.ts', import.meta.url), 'utf8');
  assert.ok(config.includes('{ icon: "facebook", label: "Facebook", href: "https://www.facebook.com/vilatechub" }'));
});

test('o site usa um único telefone/WhatsApp: (11) 99371-0652', () => {
  const roots = ['../src', '../public', '../scripts', '../index.html'].map((p) => new URL(p, import.meta.url).pathname);
  const textFile = /\.(tsx?|jsx?|cjs|mjs|json|txt|html|md|css)$/;
  const files = [];
  const walk = (p) => {
    const stat = fs.statSync(p);
    if (stat.isDirectory()) { for (const name of fs.readdirSync(p)) walk(path.join(p, name)); return; }
    if (textFile.test(p)) files.push(p);
  };
  roots.forEach(walk);
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    assert.ok(!/99732-?1522|wa\.link\//.test(text), `${file}: número ou link de WhatsApp antigo`);
    for (const m of text.matchAll(/wa\.me\/(\d+)|tel:\+?(\d+)/g)) {
      assert.equal(m[1] || m[2], '5511993710652', `${file}: ${m[0]}`);
    }
  }
});

test('FAQPage JSON-LD mirrors the questions shown on the page', () => {
  const data = faqJsonLd([{ q: 'Pergunta?', a: 'Resposta.' }]);
  assert.equal(data['@type'], 'FAQPage');
  assert.deepEqual(data.mainEntity, [{ '@type': 'Question', name: 'Pergunta?', acceptedAnswer: { '@type': 'Answer', text: 'Resposta.' } }]);
});
