import { Request, Response, NextFunction } from 'express';
import * as admin from 'firebase-admin';

export const authMiddleware = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({ error: 'No token provided' });
    return;
  }

  // Extrair o token removendo 'Bearer ' se presente
  const token = authHeader.startsWith('Bearer ') ? authHeader.split('Bearer ')[1] : authHeader;

  // 1. Verificar se é o token estático (para leads do site público)
  if (token === process.env.API_TOKEN) {
    return next();
  }

  // 2. Tentar verificar como Firebase ID Token
  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    // Área interna: só contas @vilatechub.com.br com e-mail verificado.
    const email = String(decodedToken.email || '').toLowerCase();
    if (!decodedToken.email_verified || !email.endsWith('@vilatechub.com.br')) {
      res.status(403).json({ error: 'Acesso restrito a contas @vilatechub.com.br' });
      return;
    }
    (req as any).user = decodedToken;
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized' });
  }
};
