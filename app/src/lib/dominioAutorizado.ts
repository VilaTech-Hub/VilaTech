import type { User } from 'firebase/auth';

/** Áreas internas (/admin e /financeiro) só aceitam contas Google Workspace do Instituto. */
export const DOMINIO_AUTORIZADO = 'vilatechub.com.br';
export const MENSAGEM_DOMINIO = `Acesso restrito a contas @${DOMINIO_AUTORIZADO}. Entre com o seu e-mail institucional.`;

export function emailAutorizado(user: Pick<User, 'email' | 'emailVerified'> | null | undefined): boolean {
  if (!user?.email || !user.emailVerified) return false;
  return user.email.toLowerCase().endsWith(`@${DOMINIO_AUTORIZADO}`);
}
