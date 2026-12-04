import { Request, Response } from 'express';
import { db } from '../config/firebase';

const COLLECTION = 'surveys';

function normalizeEmail(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

export const submitSurvey = async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};

    // Honeypot anti-spam: silently succeed without storing
    if (typeof body.honeypot === 'string' && body.honeypot.trim().length > 0) {
      res.status(200).json({ status: 'ok' });
      return;
    }

    const email = normalizeEmail(body.email);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ status: 'error', message: 'E-mail inválido.' });
      return;
    }

    const personType = body.personType === 'PJ' ? 'PJ' : body.personType === 'PF' ? 'PF' : null;
    const nps = typeof body.nps === 'number' && body.nps >= 0 && body.nps <= 10 ? body.nps : null;
    if (!personType || nps === null) {
      res.status(400).json({ status: 'error', message: 'Campos obrigatórios ausentes.' });
      return;
    }

    const submissionId = typeof body.submission_id === 'string' ? body.submission_id.trim() : '';

    // Prevent duplicate submissions by normalized email
    const existingSnap = await db.collection(COLLECTION).where('email', '==', email).limit(1).get();
    if (!existingSnap.empty) {
      const existing = existingSnap.docs[0].data();
      if (submissionId && existing?.submission_id === submissionId) {
        res.status(200).json({ status: 'ok', id: existingSnap.docs[0].id, replayed: true });
        return;
      }
      res.status(409).json({ status: 'error', message: 'Já recebemos uma resposta com este e-mail.' });
      return;
    }

    const now = new Date().toISOString();
    const record = {
      origin: typeof body.origin === 'string' ? body.origin.slice(0, 120) : 'direto',
      personType,
      companyName: typeof body.companyName === 'string' ? body.companyName.trim().slice(0, 160) : null,
      segment: typeof body.segment === 'string' ? body.segment.trim().slice(0, 160) : null,
      selectedServices: Array.isArray(body.selectedServices) ? body.selectedServices : [],
      evaluatedServices: Array.isArray(body.evaluatedServices) ? body.evaluatedServices : [],
      serviceEvaluations: Array.isArray(body.serviceEvaluations) ? body.serviceEvaluations : [],
      nps,
      ecosystemGoals: Array.isArray(body.ecosystemGoals) ? body.ecosystemGoals : [],
      ecosystemOpenFeedback:
        typeof body.ecosystemOpenFeedback === 'string' ? body.ecosystemOpenFeedback.trim().slice(0, 2000) : null,
      wantsCommunity: Boolean(body.wantsCommunity),
      communityGroups: Array.isArray(body.communityGroups) ? body.communityGroups : [],
      name: typeof body.name === 'string' ? body.name.trim().slice(0, 160) : null,
      email,
      phone: typeof body.phone === 'string' ? body.phone.trim().slice(0, 40) : null,
      marketingConsent: Boolean(body.marketingConsent),
      submission_id: submissionId || null,
      submitted_at: typeof body.submitted_at === 'string' ? body.submitted_at : now,
      created_at: now,
    };

    const docRef = await db.collection(COLLECTION).add(record);
    res.status(201).json({ status: 'ok', id: docRef.id });
  } catch (error) {
    console.error('Error saving survey response:', error);
    res.status(500).json({ status: 'error', message: 'Não foi possível salvar a pesquisa.' });
  }
};

export const listSurveys = async (_req: Request, res: Response): Promise<void> => {
  try {
    const snapshot = await db
      .collection(COLLECTION)
      .orderBy('created_at', 'desc')
      .limit(500)
      .get();

    const items = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json({ items });
  } catch (error) {
    console.error('Error fetching survey responses:', error);
    res.status(500).json({ status: 'error', message: 'Erro ao carregar pesquisas.' });
  }
};

export const deleteSurvey = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!id) {
      res.status(400).json({ status: 'error', message: 'ID inválido.' });
      return;
    }

    const docRef = db.collection(COLLECTION).doc(id);
    const snap = await docRef.get();
    if (!snap.exists) {
      res.status(404).json({ status: 'error', message: 'Resposta não encontrada.' });
      return;
    }

    await docRef.delete();
    res.json({ status: 'ok', id });
  } catch (error) {
    console.error('Error deleting survey response:', error);
    res.status(500).json({ status: 'error', message: 'Erro ao remover resposta.' });
  }
};
