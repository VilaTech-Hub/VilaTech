import type { CommunityGroupId, PersonType, ServiceId } from '../data/surveyConfig';
import api from './api';

export interface ServiceEvaluation {
  serviceId: ServiceId;
  serviceLabel: string;
  rating: number;
  specificAnswer: string;
  improvementFeedback?: string;
}

export interface SurveySubmissionPayload {
  origin: string;
  personType: PersonType;
  companyName?: string;
  segment?: string;
  selectedServices: ServiceId[];
  evaluatedServices: ServiceId[];
  serviceEvaluations: ServiceEvaluation[];
  nps: number;
  ecosystemGoals: string[];
  ecosystemOpenFeedback?: string;
  wantsCommunity: boolean;
  communityGroups: CommunityGroupId[];
  name?: string;
  email: string;
  phone?: string;
  marketingConsent: boolean;
  honeypot?: string;
  submission_id: string;
  submitted_at: string;
}

export interface SurveyRecord extends SurveySubmissionPayload {
  id: string;
  created_at?: string;
}

const SUBMITTED_EMAILS_KEY = 'vth.survey.submitted_emails';

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function hasSubmittedEmailLocally(email: string): boolean {
  if (typeof window === 'undefined') return false;
  const normalized = normalizeEmail(email);
  if (!normalized) return false;
  try {
    const raw = localStorage.getItem(SUBMITTED_EMAILS_KEY);
    if (!raw) return false;
    const list: unknown = JSON.parse(raw);
    return Array.isArray(list) && list.includes(normalized);
  } catch {
    return false;
  }
}

export function markEmailSubmittedLocally(email: string): void {
  if (typeof window === 'undefined') return;
  const normalized = normalizeEmail(email);
  if (!normalized) return;
  try {
    const raw = localStorage.getItem(SUBMITTED_EMAILS_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(list)) {
      localStorage.setItem(SUBMITTED_EMAILS_KEY, JSON.stringify([normalized]));
      return;
    }
    if (!list.includes(normalized)) {
      localStorage.setItem(SUBMITTED_EMAILS_KEY, JSON.stringify([...list, normalized].slice(-50)));
    }
  } catch {
    /* Storage is optional in restricted browsing */
  }
}

export async function submitSurveyResponse(payload: SurveySubmissionPayload): Promise<void> {
  // Honeypot check: silently pretend success to bots
  if (payload.honeypot && payload.honeypot.trim().length > 0) {
    return;
  }

  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
  const response = await fetch(`${apiBase}/survey`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (response.status === 409) {
    throw new Error('DUPLICATE_EMAIL');
  }

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  markEmailSubmittedLocally(payload.email);
}

export async function fetchSurveyResponses(): Promise<SurveyRecord[]> {
  const response = await api.get('/survey');
  const data = response.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

export async function deleteSurveyResponse(id: string): Promise<void> {
  await api.delete(`/survey/${encodeURIComponent(id)}`);
}
