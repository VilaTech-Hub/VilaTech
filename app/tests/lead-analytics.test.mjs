import test from 'node:test';
import assert from 'node:assert/strict';
import { trackLead, sendEvent, sendEventOnce, parseProjeto, savePendingDonation, readPendingDonation, clearPendingDonation } from '../src/lib/leadAnalytics.ts';

const events = [];
const storage = new Map();
const location = { hostname: 'www.vilatechub.com.br', search: '', pathname: '/doar' };
globalThis.window = { location, gtag: (...args) => events.push(args) };
globalThis.sessionStorage = {
  getItem: key => storage.get(key) || null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key),
};

const reset = () => { events.length = 0; storage.clear(); location.hostname = 'www.vilatechub.com.br'; location.search = ''; };

test('generate_lead padronizado com form_id, page_path e projeto, só para o GA4', () => {
  reset();
  trackLead({ formId: 'patrocinio_empresa', projeto: 'fiti' });
  assert.deepEqual(events, [['event', 'generate_lead', {
    send_to: 'G-0EJEFT2244', page_path: '/doar', form_id: 'patrocinio_empresa', lead_source: 'website', projeto: 'fiti',
  }]]);
});

test('prévias e ?vth_test=1 recebem o sufixo _test', () => {
  reset();
  location.hostname = 'vila-tech-git-feat.vercel.app';
  sendEvent('doacao_pix_copiado', { projeto: 'instituto' });
  location.hostname = 'www.vilatechub.com.br';
  location.search = '?vth_test=1';
  sendEvent('begin_checkout', { value: 50, currency: 'BRL' });
  assert.deepEqual(events.map(e => e[1]), ['doacao_pix_copiado_test', 'begin_checkout_test']);
});

test('doacao_concluida dispara uma vez por sessão', () => {
  reset();
  assert.equal(sendEventOnce('doacao_concluida:cs_1', 'doacao_concluida', { projeto: 'fiti' }), true);
  assert.equal(sendEventOnce('doacao_concluida:cs_1', 'doacao_concluida', { projeto: 'fiti' }), false);
  assert.equal(events.length, 1);
});

test('sem window.gtag o evento vai para a fila do dataLayer', () => {
  reset();
  const gtag = window.gtag;
  delete window.gtag;
  sendEvent('fiti_cta', { cta_id: 'contribuicao' });
  window.gtag = gtag;
  assert.equal(window.dataLayer.length, 1);
  assert.equal(window.dataLayer[0][0], 'event');
  assert.equal(window.dataLayer[0][1], 'fiti_cta');
  delete window.dataLayer;
});

test('projeto validado e doação pendente guardada para a página de sucesso', () => {
  reset();
  assert.equal(parseProjeto('plano-sequencia'), 'plano-sequencia');
  assert.equal(parseProjeto('qualquer'), null);
  savePendingDonation({ value: 100, projeto: 'fiti', recorrente: false });
  assert.deepEqual(readPendingDonation(), { value: 100, projeto: 'fiti', recorrente: false });
  clearPendingDonation();
  assert.equal(readPendingDonation(), null, 'limpa depois de contar a doação');
  storage.set('vth.doacao.pendente', JSON.stringify({ value: -1, projeto: 'fiti' }));
  assert.equal(readPendingDonation(), null);
});
