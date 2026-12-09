// Eventos de formulários (fora da cotação de coworking), doações e cliques de chamada.
// Os eventos de cotação (quoteAnalytics) e de agenda (agendaAnalytics) continuam como estão,
// porque já alimentam conversões do Google Ads. Ver docs/MEDICAO_EVENTOS_2026-12.md.

const analyticsDestination = 'G-0EJEFT2244';
const productionHosts = ['www.vilatechub.com.br', 'vilatechub.com.br'];
const storageKey = 'vth.lead.events';
const emitted = new Set<string>();

export type Projeto = 'instituto' | 'fiti' | 'plano-sequencia';
export const projetos: Projeto[] = ['instituto', 'fiti', 'plano-sequencia'];

export function parseProjeto(value: string | null | undefined): Projeto | null {
  return projetos.includes(value as Projeto) ? (value as Projeto) : null;
}

type Gtag = (...args: unknown[]) => void;
type AnalyticsWindow = Window & { gtag?: Gtag; dataLayer?: unknown[] };

/** Ambiente de teste: prévias da Vercel, localhost ou ?vth_test=1. O evento recebe o sufixo _test. */
export function isTestEnvironment(): boolean {
  if (typeof window === 'undefined') return true;
  return !productionHosts.includes(window.location.hostname)
    || new URLSearchParams(window.location.search).get('vth_test') === '1';
}

/**
 * Envia um evento ao GA4 respeitando a ordem de carregamento do gtag:
 * o index.html cria window.gtag como fila do dataLayer antes de a biblioteca chegar.
 * Se, por algum motivo, window.gtag não existir, o comando vai direto para a fila.
 */
export function sendEvent(name: string, parameters: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined') return;
  const eventName = isTestEnvironment() ? `${name}_test` : name;
  const payload = { send_to: analyticsDestination, page_path: window.location.pathname, ...parameters };
  try {
    const w = window as AnalyticsWindow;
    if (typeof w.gtag === 'function') {
      w.gtag('event', eventName, payload);
    } else {
      // Mesmo formato da fila criada no index.html: o gtag.js lê objetos "arguments".
      const dataLayer = (w.dataLayer = w.dataLayer || []);
      const queue = function (this: unknown) {
        // eslint-disable-next-line prefer-rest-params
        dataLayer.push(arguments);
      } as (...args: unknown[]) => void;
      queue('event', eventName, payload);
    }
  } catch { /* A medição nunca pode impedir o envio de um formulário ou a navegação. */ }
}

/** Envia o evento uma única vez por sessão do navegador para a chave informada. */
export function sendEventOnce(key: string, name: string, parameters: Record<string, unknown> = {}): boolean {
  if (emitted.has(key)) return false;
  let previous: string[] = [];
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(storageKey) || '[]');
    if (Array.isArray(stored)) previous = stored.filter((item): item is string => typeof item === 'string');
    if (previous.includes(key)) { emitted.add(key); return false; }
  } catch { /* O armazenamento do navegador pode estar indisponível. */ }
  sendEvent(name, parameters);
  emitted.add(key);
  try { sessionStorage.setItem(storageKey, JSON.stringify([...previous, key].slice(-100))); } catch { /* Opcional. */ }
  return true;
}

export interface LeadOptions {
  formId: string;
  projeto?: Projeto | string;
  interesse?: string;
}

/** generate_lead padronizado. Chamar SOMENTE depois que o envio ao /leads deu certo. */
export function trackLead({ formId, projeto, interesse }: LeadOptions): void {
  sendEvent('generate_lead', {
    form_id: formId,
    lead_source: 'website',
    ...(projeto ? { projeto } : {}),
    ...(interesse ? { interesse } : {}),
  });
}

/** Clique em chamada para ação (fiti_cta, plano_sequencia_cta). */
export function trackCta(name: 'fiti_cta' | 'plano_sequencia_cta', ctaId: string, destino?: string): void {
  sendEvent(name, { cta_id: ctaId, ...(destino ? { destino } : {}) });
}

// Doação em andamento: guardada antes de ir ao Stripe para a página de sucesso saber valor e projeto.
const pendingDonationKey = 'vth.doacao.pendente';

export interface PendingDonation { value: number; projeto: Projeto; recorrente: boolean }

export function savePendingDonation(donation: PendingDonation): void {
  try { sessionStorage.setItem(pendingDonationKey, JSON.stringify(donation)); } catch { /* Opcional. */ }
}

export function clearPendingDonation(): void {
  try { sessionStorage.removeItem(pendingDonationKey); } catch { /* Opcional. */ }
}

export function readPendingDonation(): PendingDonation | null {
  try {
    const data: unknown = JSON.parse(sessionStorage.getItem(pendingDonationKey) || 'null');
    if (!data || typeof data !== 'object') return null;
    const d = data as Record<string, unknown>;
    const projeto = parseProjeto(typeof d.projeto === 'string' ? d.projeto : null);
    if (typeof d.value !== 'number' || !Number.isFinite(d.value) || d.value <= 0 || !projeto) return null;
    return { value: d.value, projeto, recorrente: d.recorrente === true };
  } catch { return null; }
}
