/**
 * Login do dashboard financeiro direto com o Google (Google Identity Services), sem Firebase.
 *
 * GOOGLE_CLIENT_ID é o "ID do cliente OAuth" (valor público, não é segredo) criado no Google Cloud
 * pela conta do Instituto, com tela de consentimento "Interna" — o que já limita o login às contas
 * @vilatechub.com.br no próprio Google. Enquanto estiver vazio, a página usa o login do Firebase.
 */
import { DOMINIO_AUTORIZADO, MENSAGEM_DOMINIO } from '../../lib/dominioAutorizado';
import { ESCOPO_SHEETS } from './dados';

export const GOOGLE_CLIENT_ID = '287005119644-em5v8bb1iqim9appng8ov61thlqa5bq1.apps.googleusercontent.com';

interface TokenResponse { access_token?: string; error?: string; error_description?: string }
interface TokenClient { requestAccessToken: (o?: { prompt?: string }) => void }
declare global {
  interface Window {
    google?: { accounts: { oauth2: { initTokenClient: (cfg: Record<string, unknown>) => TokenClient; revoke: (t: string, cb?: () => void) => void } } };
  }
}

let carregando: Promise<void> | null = null;
function carregarGis(): Promise<void> {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (!carregando) {
    carregando = new Promise((ok, falha) => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.onload = () => ok();
      s.onerror = () => { carregando = null; falha(new Error('Não foi possível carregar o login do Google. Verifique a conexão ou bloqueadores.')); };
      document.head.appendChild(s);
    });
  }
  return carregando;
}

/** Abre o login do Google e devolve o token de leitura e o e-mail, já conferido contra o domínio. */
export async function entrarComGoogle(): Promise<{ token: string; email: string }> {
  await carregarGis();
  const token = await new Promise<string>((ok, falha) => {
    const cliente = window.google!.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: `openid email profile ${ESCOPO_SHEETS}`,
      hd: DOMINIO_AUTORIZADO,
      callback: (r: TokenResponse) => (r.access_token ? ok(r.access_token) : falha(new Error(r.error_description || r.error || 'Login cancelado.'))),
      error_callback: (e: { type?: string }) => falha(new Error(e?.type === 'popup_closed' ? 'Login cancelado.' : e?.type === 'popup_failed_to_open' ? 'O navegador bloqueou a janela de login do Google. Permita pop-ups para este site.' : 'Não foi possível entrar com o Google.')),
    });
    cliente.requestAccessToken({ prompt: 'select_account' });
  });
  const info = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json());
  const email = String(info?.email || '').toLowerCase();
  if (!info?.email_verified || !email.endsWith(`@${DOMINIO_AUTORIZADO}`)) {
    window.google?.accounts.oauth2.revoke(token);
    throw new Error(MENSAGEM_DOMINIO);
  }
  return { token, email };
}

export function sairDoGoogle(token: string | null) {
  if (token) window.google?.accounts.oauth2.revoke(token);
}
