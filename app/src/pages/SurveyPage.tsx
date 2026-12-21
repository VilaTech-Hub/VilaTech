import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MessageCircle,
  Sparkles,
  User,
} from 'lucide-react';
import SEO from '../components/SEO';
import { siteConfig } from '../config';
import { sendEventOnce } from '../lib/leadAnalytics';
import {
  COMMUNITY_GROUPS,
  ECOSYSTEM_GOAL_OPTIONS,
  NOT_USED_OPTION,
  RATING_LABELS,
  SURVEY_SERVICES,
  SURVEY_STAGE_LABELS,
  type CommunityGroupId,
  type PersonType,
  type ServiceId,
} from '../data/surveyConfig';
import {
  hasSubmittedEmailLocally,
  normalizeEmail,
  submitSurveyResponse,
  type ServiceEvaluation,
} from '../services/surveyService';

type StepKind =
  | { id: 'intro'; stage: 0 }
  | { id: 'person_type'; stage: 1 }
  | { id: 'services'; stage: 1 }
  | { id: 'top3_services'; stage: 2 }
  | { id: 'service_rating'; stage: 2; serviceId: ServiceId }
  | { id: 'service_q2'; stage: 2; serviceId: ServiceId }
  | { id: 'service_q3'; stage: 2; serviceId: ServiceId }
  | { id: 'ecosystem'; stage: 3 }
  | { id: 'nps'; stage: 3 }
  | { id: 'community'; stage: 4 }
  | { id: 'contact'; stage: 4 }
  | { id: 'done'; stage: 5 };

interface ServiceAnswerDraft {
  rating?: number;
  specificAnswers?: string[];
  improvementFeedback?: string;
}

const SERVICE_MAP = new Map(SURVEY_SERVICES.map((s) => [s.id, s]));

const STAGE_ACCENTS = [
  '#3fbdd8', // 1: Você (Teal Instituto)
  '#e83a79', // 2: Sua experiência (Pink Instituto)
  '#864896', // 3: Visão geral (Purple Instituto)
  '#25D366', // 4: Comunidade (WhatsApp Green)
] as const;

export default function SurveyPage() {
  const [searchParams] = useSearchParams();
  const origin = searchParams.get('origem') || searchParams.get('utm_source') || 'direto';

  const [stepIndex, setStepIndex] = useState(0);

  // Stage 1
  const [personType, setPersonType] = useState<PersonType | null>(null);
  const [companyName, setCompanyName] = useState('');
  const [segment, setSegment] = useState('');
  const [selectedServices, setSelectedServices] = useState<ServiceId[]>([]);

  // Stage 2
  const [top3Services, setTop3Services] = useState<ServiceId[]>([]);
  const [serviceAnswers, setServiceAnswers] = useState<Partial<Record<ServiceId, ServiceAnswerDraft>>>({});

  // Stage 3
  const [ecosystemGoals, setEcosystemGoals] = useState<string[]>([]);
  const [ecosystemOpenFeedback, setEcosystemOpenFeedback] = useState('');
  const [nps, setNps] = useState<number | null>(null);

  // Stage 4
  const [wantsCommunity, setWantsCommunity] = useState<boolean | null>(null);
  const [communityGroups, setCommunityGroups] = useState<CommunityGroupId[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const submissionIdRef = useRef<string | null>(null);

  const onlyNotUsed =
    selectedServices.length === 1 && selectedServices[0] === NOT_USED_OPTION.id;

  const evaluatedServices = useMemo<ServiceId[]>(() => {
    if (onlyNotUsed || selectedServices.length === 0) return [];
    if (selectedServices.length <= 3) return selectedServices;
    return top3Services;
  }, [onlyNotUsed, selectedServices, top3Services]);

  const steps = useMemo<StepKind[]>(() => {
    const list: StepKind[] = [
      { id: 'intro', stage: 0 },
      { id: 'person_type', stage: 1 },
      { id: 'services', stage: 1 },
    ];

    if (!onlyNotUsed && selectedServices.length > 0) {
      if (selectedServices.length > 3) {
        list.push({ id: 'top3_services', stage: 2 });
      }
      for (const sId of evaluatedServices) {
        list.push({ id: 'service_rating', stage: 2, serviceId: sId });
        list.push({ id: 'service_q2', stage: 2, serviceId: sId });
        list.push({ id: 'service_q3', stage: 2, serviceId: sId });
      }
    }

    // Etapa 3: primeiro Visão Geral do Ecossistema, depois NPS (0 a 10) bem antes da Etapa 4
    list.push({ id: 'ecosystem', stage: 3 });
    list.push({ id: 'nps', stage: 3 });
    list.push({ id: 'community', stage: 4 });
    list.push({ id: 'contact', stage: 4 });
    list.push({ id: 'done', stage: 5 });

    return list;
  }, [onlyNotUsed, selectedServices.length, evaluatedServices]);

  const currentStep = steps[Math.min(stepIndex, steps.length - 1)];

  useEffect(() => {
    if (currentStep.stage >= 1 && currentStep.stage <= 4) {
      const stageEvent = `survey_stage_${currentStep.stage}`;
      sendEventOnce(`survey:stage_${currentStep.stage}`, stageEvent, { origin });
    }
  }, [currentStep.stage, origin]);

  const topBarColor =
    currentStep.stage <= 1
      ? '#0c7c96'
      : currentStep.stage === 2
      ? '#e83a79'
      : currentStep.stage === 3
      ? '#864896'
      : '#16a34a';

  const goNext = () => {
    setErrorMessage(null);
    setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const goBack = () => {
    setErrorMessage(null);
    setStepIndex((prev) => Math.max(prev - 1, 0));
  };

  const toggleService = (id: ServiceId) => {
    setErrorMessage(null);
    if (id === NOT_USED_OPTION.id) {
      setSelectedServices((prev) =>
        prev.includes(NOT_USED_OPTION.id) ? [] : [NOT_USED_OPTION.id]
      );
      setTop3Services([]);
      return;
    }

    setSelectedServices((prev) => {
      const cleaned = prev.filter((item) => item !== NOT_USED_OPTION.id);
      const next = cleaned.includes(id)
        ? cleaned.filter((item) => item !== id)
        : [...cleaned, id];

      setTop3Services((prevTop) => prevTop.filter((item) => next.includes(item)));
      return next;
    });
  };

  const toggleTop3Service = (id: ServiceId) => {
    setErrorMessage(null);
    setTop3Services((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const updateServiceAnswer = (serviceId: ServiceId, patch: Partial<ServiceAnswerDraft>) => {
    setErrorMessage(null);
    setServiceAnswers((prev) => ({
      ...prev,
      [serviceId]: {
        ...(prev[serviceId] || {}),
        ...patch,
      },
    }));
  };

  const toggleServiceQuestion2Option = (
    serviceId: ServiceId,
    option: string,
    multiSelect?: boolean
  ) => {
    const current = serviceAnswers[serviceId]?.specificAnswers || [];
    if (!multiSelect) {
      updateServiceAnswer(serviceId, { specificAnswers: [option] });
      return;
    }
    const next = current.includes(option)
      ? current.filter((item) => item !== option)
      : [...current, option];
    updateServiceAnswer(serviceId, { specificAnswers: next });
  };

  const toggleEcosystemGoal = (goal: string) => {
    setErrorMessage(null);
    setEcosystemGoals((prev) => {
      if (prev.includes(goal)) return prev.filter((g) => g !== goal);
      if (prev.length >= 3) return prev;
      return [...prev, goal];
    });
  };

  const toggleCommunityGroup = (groupId: CommunityGroupId) => {
    setErrorMessage(null);
    setCommunityGroups((prev) =>
      prev.includes(groupId) ? prev.filter((g) => g !== groupId) : [...prev, groupId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = normalizeEmail(email);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setErrorMessage('Por favor, informe um e-mail válido.');
      return;
    }

    if (hasSubmittedEmailLocally(trimmedEmail)) {
      setErrorMessage('Já recebemos uma resposta com este e-mail. Obrigado por participar!');
      return;
    }

    if (!personType || nps === null) {
      setErrorMessage('Algumas perguntas obrigatórias ainda não foram respondidas.');
      return;
    }

    const evaluations: ServiceEvaluation[] = evaluatedServices.map((sId) => {
      const def = SERVICE_MAP.get(sId);
      const ans = serviceAnswers[sId] || {};
      return {
        serviceId: sId,
        serviceLabel: def?.label || sId,
        rating: ans.rating || 0,
        specificAnswer: (ans.specificAnswers || []).join(', '),
        improvementFeedback: ans.improvementFeedback?.trim() || undefined,
      };
    });

    submissionIdRef.current ??= crypto.randomUUID();

    setSubmitting(true);
    try {
      await submitSurveyResponse({
        origin,
        personType,
        companyName: personType === 'PJ' ? companyName.trim() || undefined : undefined,
        segment: personType === 'PJ' ? segment.trim() || undefined : undefined,
        selectedServices,
        evaluatedServices,
        serviceEvaluations: evaluations,
        nps,
        ecosystemGoals,
        ecosystemOpenFeedback: ecosystemOpenFeedback.trim() || undefined,
        wantsCommunity: Boolean(wantsCommunity),
        communityGroups: wantsCommunity ? communityGroups : [],
        name: name.trim() || undefined,
        email: trimmedEmail,
        phone: phone.trim() || undefined,
        marketingConsent,
        honeypot,
        submission_id: submissionIdRef.current,
        submitted_at: new Date().toISOString(),
      });

      sendEventOnce('survey:submit', 'survey_submit', {
        origin,
        person_type: personType,
        nps_score: nps,
        wants_community: Boolean(wantsCommunity),
      });

      const doneIdx = steps.findIndex((s) => s.id === 'done');
      setStepIndex(doneIdx >= 0 ? doneIdx : steps.length - 1);
    } catch (err) {
      if (err instanceof Error && err.message === 'DUPLICATE_EMAIL') {
        setErrorMessage('Já recebemos uma resposta com este e-mail. Obrigado por participar!');
      } else {
        setErrorMessage('Não foi possível enviar agora. Verifique sua conexão e tente novamente.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCommunityGroupObjects = COMMUNITY_GROUPS.filter((g) =>
    communityGroups.includes(g.id)
  );

  const canAdvance = (): boolean => {
    switch (currentStep.id) {
      case 'person_type':
        return personType !== null;
      case 'services':
        return selectedServices.length > 0;
      case 'top3_services':
        return top3Services.length > 0 && top3Services.length <= 3;
      case 'service_rating':
        return Boolean(serviceAnswers[currentStep.serviceId]?.rating);
      case 'service_q2':
        return (serviceAnswers[currentStep.serviceId]?.specificAnswers?.length || 0) > 0;
      case 'service_q3':
        return true;
      case 'ecosystem':
        return ecosystemGoals.length > 0;
      case 'nps':
        return nps !== null;
      case 'community':
        if (wantsCommunity === null) return false;
        if (wantsCommunity && communityGroups.length === 0) return false;
        return true;
      default:
        return true;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1d1d1b] flex flex-col relative overflow-hidden selection:bg-[#3fbdd8] selection:text-white">
      <SEO
        title="Pesquisa de Experiência | Vila Tech Hub"
        description="Conte pra gente como foi sua experiência no Vila Tech Hub e ajude a construir o futuro do ecossistema de inovação em Itu."
        url="https://www.vilatechub.com.br/pesquisa"
        noindex
      />

      {/* Ambient Instituto-inspired color blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-36 -left-24 w-[460px] h-[460px] rounded-full bg-[#3fbdd8]/15 blur-[110px]" />
        <div className="absolute top-1/3 -right-32 w-[420px] h-[420px] rounded-full bg-[#e83a79]/12 blur-[120px]" />
        <div className="absolute -bottom-36 left-1/3 w-[440px] h-[440px] rounded-full bg-[#864896]/12 blur-[120px]" />
      </div>

      {/* Minimal Header */}
      <header className="relative z-10 w-full max-w-2xl mx-auto px-5 pt-6 pb-3 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center px-3.5 py-2 rounded-full bg-[#1d1d1b] shadow-sm hover:opacity-90 transition-opacity"
        >
          <img src={siteConfig.logo} alt="Vila Tech Hub" className="h-5 w-auto" />
        </Link>
        {currentStep.stage >= 1 && currentStep.stage <= 4 && (
          <span className="text-xs font-syne font-bold uppercase tracking-widest text-slate-500">
            Etapa {currentStep.stage} de 4
          </span>
        )}
      </header>

      {/* 4-Stage Progress Bar */}
      {currentStep.stage >= 1 && currentStep.stage <= 4 && (
        <div className="relative z-10 w-full max-w-2xl mx-auto px-5 pb-4">
          <div className="grid grid-cols-4 gap-2">
            {SURVEY_STAGE_LABELS.map((label, idx) => {
              const stageNum = idx + 1;
              const isDone = currentStep.stage > stageNum;
              const isCurrent = currentStep.stage === stageNum;
              const color = STAGE_ACCENTS[idx];
              return (
                <div key={label} className="space-y-1.5">
                  <div
                    className="h-2 rounded-full transition-all duration-300 bg-slate-200 overflow-hidden"
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: isDone || isCurrent ? '100%' : '0%',
                        backgroundColor: isDone || isCurrent ? color : 'transparent',
                      }}
                    />
                  </div>
                  <p
                    className={`text-[10px] sm:text-xs font-syne truncate ${
                      isCurrent
                        ? 'text-[#1d1d1b] font-bold'
                        : isDone
                        ? 'text-slate-600 font-semibold'
                        : 'text-slate-400'
                    }`}
                  >
                    {label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Conversational Stage */}
      <main className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-5 py-6 flex flex-col justify-center">
        <div className="bg-white border border-slate-200/90 rounded-3xl shadow-xl shadow-slate-200/70 overflow-hidden">
          {/* Top accent bar matching the current "Etapa x" label color */}
          <div
            className="h-1.5 w-full transition-colors duration-300"
            style={{ backgroundColor: topBarColor }}
          />

          <div className="p-6 sm:p-10">
            {/* INTRO */}
            {currentStep.id === 'intro' && (
              <div className="space-y-6 py-2">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#3fbdd8]/12 border border-[#3fbdd8]/30 text-[#0c7c96] text-xs font-syne font-bold uppercase tracking-widest">
                  <Sparkles size={14} /> Pesquisa Vila Tech Hub
                </div>
                <h1 className="text-3xl sm:text-4xl font-syne font-extrabold text-[#1d1d1b] leading-tight">
                  Você faz parte dessa história. Conta pra gente como foi.
                </h1>
                <p className="text-base sm:text-lg text-slate-600 font-sans leading-relaxed">
                  Se você já passou pelo Vila Tech Hub, a sua opinião ajuda a construir o que vem pela frente. Leva cerca de 2 minutos, e cada resposta é lida por gente de verdade.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    sendEventOnce('survey:start', 'survey_start', { origin });
                    goNext();
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-gradient-to-r from-[#3fbdd8] to-[#2ea4be] hover:brightness-105 text-white font-syne font-bold text-base shadow-lg shadow-[#3fbdd8]/25 transition-all hover:scale-[1.02]"
                >
                  Começar
                  <ArrowRight size={18} />
                </button>
              </div>
            )}

            {/* ETAPA 1: PERSON TYPE */}
            {currentStep.id === 'person_type' && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-syne font-bold uppercase tracking-widest text-[#0c7c96]">
                    Etapa 1 • Você
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-syne font-bold text-[#1d1d1b] mt-2">
                    Você responde como:
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    { id: 'PF' as PersonType, label: 'Pessoa física', desc: 'Profissional, estudante ou visitante', icon: User },
                    { id: 'PJ' as PersonType, label: 'Pessoa jurídica', desc: 'Empresa, equipe ou organização', icon: Building2 },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = personType === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setPersonType(opt.id);
                          setErrorMessage(null);
                        }}
                        className={`text-left p-5 rounded-2xl border-2 transition-all flex items-start gap-3.5 ${
                          active
                            ? 'bg-[#3fbdd8]/10 border-[#3fbdd8] shadow-md shadow-[#3fbdd8]/10'
                            : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            active ? 'bg-[#3fbdd8] text-white' : 'bg-white border border-slate-200 text-slate-500'
                          }`}
                        >
                          <Icon size={20} />
                        </div>
                        <div>
                          <p className="font-syne font-bold text-[#1d1d1b] text-base">{opt.label}</p>
                          <p className="text-xs text-slate-500 mt-0.5 font-sans">{opt.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {personType === 'PJ' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 animate-in fade-in duration-300">
                    <div>
                      <label htmlFor="survey-company" className="block text-xs font-sans font-medium text-slate-600 mb-1.5">
                        Nome da empresa (opcional)
                      </label>
                      <input
                        id="survey-company"
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Ex: Tech Itu Ltda"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-[#1d1d1b] placeholder:text-slate-400 focus:outline-none focus:border-[#3fbdd8] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="survey-segment" className="block text-xs font-sans font-medium text-slate-600 mb-1.5">
                        Segmento (opcional)
                      </label>
                      <input
                        id="survey-segment"
                        type="text"
                        value={segment}
                        onChange={(e) => setSegment(e.target.value)}
                        placeholder="Ex: Tecnologia, Serviços, Educação..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-[#1d1d1b] placeholder:text-slate-400 focus:outline-none focus:border-[#3fbdd8] focus:bg-white"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ETAPA 1: SERVICES */}
            {currentStep.id === 'services' && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-syne font-bold uppercase tracking-widest text-[#0c7c96]">
                    Etapa 1 • Você
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-syne font-bold text-[#1d1d1b] mt-2">
                    Quais serviços do Vila Tech Hub você já utilizou?
                  </h2>
                  <p className="text-sm text-slate-500 mt-1.5 font-sans">
                    Marque todas as opções que já experimentou.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SURVEY_SERVICES.map((service) => {
                    const active = selectedServices.includes(service.id);
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => toggleService(service.id)}
                        className={`p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 ${
                          active
                            ? 'bg-[#3fbdd8]/10 border-[#3fbdd8] text-[#1d1d1b]'
                            : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span className="font-syne font-semibold text-sm sm:text-base">{service.label}</span>
                        <span
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-[#3fbdd8] border-[#3fbdd8] text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {active && <Check size={14} />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => toggleService(NOT_USED_OPTION.id)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 ${
                    onlyNotUsed
                      ? 'bg-[#e83a79]/10 border-[#e83a79] text-[#1d1d1b]'
                      : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span className="font-sans text-sm sm:text-base font-medium">{NOT_USED_OPTION.label}</span>
                  <span
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      onlyNotUsed
                        ? 'bg-[#e83a79] border-[#e83a79] text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {onlyNotUsed && <Check size={14} />}
                  </span>
                </button>
              </div>
            )}

            {/* ETAPA 2: TOP 3 PICKER (if > 3 selected) */}
            {currentStep.id === 'top3_services' && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-syne font-bold uppercase tracking-widest text-[#e83a79]">
                    Etapa 2 • Sua experiência
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-syne font-bold text-[#1d1d1b] mt-2">
                    Escolha os 3 que você mais usou, para a gente aprofundar.
                  </h2>
                  <p className="text-sm text-slate-500 mt-1.5 font-sans">
                    Selecionados: {top3Services.length} de 3
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedServices.map((sId) => {
                    const def = SERVICE_MAP.get(sId);
                    if (!def) return null;
                    const active = top3Services.includes(sId);
                    const disabled = !active && top3Services.length >= 3;
                    return (
                      <button
                        key={sId}
                        type="button"
                        disabled={disabled}
                        onClick={() => toggleTop3Service(sId)}
                        className={`p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 ${
                          active
                            ? 'bg-[#e83a79]/10 border-[#e83a79] text-[#1d1d1b]'
                            : disabled
                            ? 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed'
                            : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span className="font-syne font-semibold text-base">{def.label}</span>
                        <span
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-[#e83a79] border-[#e83a79] text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {active && <Check size={14} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ETAPA 2: SERVICE RATING (1-5) */}
            {currentStep.id === 'service_rating' && (() => {
              const def = SERVICE_MAP.get(currentStep.serviceId);
              const currentRating = serviceAnswers[currentStep.serviceId]?.rating;
              return (
                <div className="space-y-6">
                  <div>
                    <span className="text-xs font-syne font-bold uppercase tracking-widest text-[#e83a79]">
                      Etapa 2 • {def?.label}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-syne font-bold text-[#1d1d1b] mt-2">
                      Como foi sua experiência com {def?.label}?
                    </h2>
                  </div>

                  <div className="grid grid-cols-5 gap-2.5">
                    {[1, 2, 3, 4, 5].map((num) => {
                      const active = currentRating === num;
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => updateServiceAnswer(currentStep.serviceId, { rating: num })}
                          className={`py-4 rounded-2xl border-2 font-syne font-bold text-xl transition-all ${
                            active
                              ? 'bg-[#e83a79] border-[#e83a79] text-white scale-105 shadow-lg shadow-[#e83a79]/25'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#e83a79]/50'
                          }`}
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 font-sans">
                    <span>1 = Precisa melhorar</span>
                    {currentRating && (
                      <span className="text-[#e83a79] font-bold">
                        {RATING_LABELS[currentRating]}
                      </span>
                    )}
                    <span>5 = Excelente</span>
                  </div>
                </div>
              );
            })()}

            {/* ETAPA 2: SERVICE SPECIFIC QUESTION 2 */}
            {currentStep.id === 'service_q2' && (() => {
              const def = SERVICE_MAP.get(currentStep.serviceId);
              const currentChoices = serviceAnswers[currentStep.serviceId]?.specificAnswers || [];
              if (!def) return null;
              return (
                <div className="space-y-6">
                  <div>
                    <span className="text-xs font-syne font-bold uppercase tracking-widest text-[#e83a79]">
                      Etapa 2 • {def.label}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-syne font-bold text-[#1d1d1b] mt-2">
                      {def.question2}
                    </h2>
                    {def.multiSelect && (
                      <p className="text-sm text-slate-500 mt-1.5 font-sans">
                        Você pode selecionar mais de uma opção.
                      </p>
                    )}
                  </div>

                  <div className={def.multiSelect ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5' : 'space-y-2.5'}>
                    {def.question2Options.map((option) => {
                      const active = currentChoices.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() =>
                            toggleServiceQuestion2Option(
                              currentStep.serviceId,
                              option,
                              def.multiSelect
                            )
                          }
                          className={`w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 ${
                            active
                              ? 'bg-[#e83a79]/10 border-[#e83a79] text-[#1d1d1b]'
                              : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <span className="font-sans text-sm sm:text-base font-medium">{option}</span>
                          <span
                            className={`w-5 h-5 ${def.multiSelect ? 'rounded-md' : 'rounded-full'} border-2 flex items-center justify-center shrink-0 ${
                              active
                                ? 'bg-[#e83a79] border-[#e83a79] text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {active && <Check size={12} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* ETAPA 2: SERVICE OPTIONAL FEEDBACK */}
            {currentStep.id === 'service_q3' && (() => {
              const def = SERVICE_MAP.get(currentStep.serviceId);
              const feedback = serviceAnswers[currentStep.serviceId]?.improvementFeedback || '';
              return (
                <div className="space-y-6">
                  <div>
                    <span className="text-xs font-syne font-bold uppercase tracking-widest text-[#e83a79]">
                      Etapa 2 • {def?.label} (opcional)
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-syne font-bold text-[#1d1d1b] mt-2">
                      O que a gente poderia melhorar em {def?.label}? Pode falar com franqueza.
                    </h2>
                  </div>

                  <textarea
                    rows={4}
                    value={feedback}
                    onChange={(e) =>
                      updateServiceAnswer(currentStep.serviceId, {
                        improvementFeedback: e.target.value,
                      })
                    }
                    placeholder="Escreva aqui sua sugestão, crítica ou elogio (opcional)..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm sm:text-base text-[#1d1d1b] placeholder:text-slate-400 focus:outline-none focus:border-[#e83a79] focus:bg-white resize-none"
                  />
                </div>
              );
            })()}

            {/* ETAPA 3: ECOSYSTEM GOALS (agora vem antes do NPS) */}
            {currentStep.id === 'ecosystem' && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-syne font-bold uppercase tracking-widest text-[#864896]">
                    Etapa 3 • Visão geral
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-syne font-bold text-[#1d1d1b] mt-2">
                    {personType === 'PJ'
                      ? 'Como o ecossistema do Vila Tech pode impulsionar a sua empresa?'
                      : 'Como o ecossistema do Vila Tech pode impulsionar a sua vida pessoal e profissional?'}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1.5 font-sans">
                    Escolha até 3 opções ({ecosystemGoals.length}/3):
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {ECOSYSTEM_GOAL_OPTIONS.map((goal) => {
                    const active = ecosystemGoals.includes(goal);
                    const disabled = !active && ecosystemGoals.length >= 3;
                    return (
                      <button
                        key={goal}
                        type="button"
                        disabled={disabled}
                        onClick={() => toggleEcosystemGoal(goal)}
                        className={`px-4 py-2.5 rounded-full border-2 text-sm font-syne font-semibold transition-all flex items-center gap-2 ${
                          active
                            ? 'bg-[#864896] border-[#864896] text-white shadow-sm'
                            : disabled
                            ? 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#864896]/50'
                        }`}
                      >
                        {active && <Check size={14} />}
                        {goal}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label htmlFor="ecosystem-open" className="block text-xs font-sans font-medium text-slate-600 mb-2">
                    Quer contar mais algum detalhe ou ideia? (opcional)
                  </label>
                  <textarea
                    id="ecosystem-open"
                    rows={3}
                    value={ecosystemOpenFeedback}
                    onChange={(e) => setEcosystemOpenFeedback(e.target.value)}
                    placeholder="Escreva livremente..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-[#1d1d1b] placeholder:text-slate-400 focus:outline-none focus:border-[#864896] focus:bg-white resize-none"
                  />
                </div>
              </div>
            )}

            {/* ETAPA 3: NPS (agora bem antes da Etapa 4 Comunidade) */}
            {currentStep.id === 'nps' && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-syne font-bold uppercase tracking-widest text-[#864896]">
                    Etapa 3 • Visão geral
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-syne font-bold text-[#1d1d1b] mt-2">
                    De 0 a 10, o quanto você recomendaria o Vila Tech Hub a um amigo ou colega?
                  </h2>
                </div>

                <div className="grid grid-cols-6 sm:grid-cols-11 gap-2">
                  {Array.from({ length: 11 }, (_, num) => {
                    const active = nps === num;
                    const activeColor =
                      num <= 6
                        ? 'bg-rose-500 border-rose-500 text-white'
                        : num <= 8
                        ? 'bg-[#ef7d00] border-[#ef7d00] text-white'
                        : 'bg-[#25D366] border-[#25D366] text-white';
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => {
                          setNps(num);
                          setErrorMessage(null);
                        }}
                        className={`py-3.5 rounded-xl border-2 font-syne font-bold text-base transition-all ${
                          active
                            ? `${activeColor} scale-105 shadow-md`
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#864896]/50'
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 font-sans">
                  <span>0 = Não recomendaria</span>
                  <span>10 = Com certeza recomendaria</span>
                </div>
              </div>
            )}

            {/* ETAPA 4: COMMUNITY */}
            {currentStep.id === 'community' && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-syne font-bold uppercase tracking-widest text-[#16a34a]">
                    Etapa 4 • Comunidade
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-syne font-bold text-[#1d1d1b] mt-2">
                    Aceita participar da nossa comunidade no WhatsApp?
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      setWantsCommunity(true);
                      if (communityGroups.length === 0) {
                        setCommunityGroups(['geral']);
                      }
                      setErrorMessage(null);
                    }}
                    className={`p-5 rounded-2xl border-2 text-left transition-all ${
                      wantsCommunity === true
                        ? 'bg-[#25D366]/10 border-[#25D366] text-[#1d1d1b]'
                        : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <p className="font-syne font-bold text-base flex items-center gap-2">
                      <MessageCircle size={18} className="text-[#16a34a]" />
                      Sim, quero entrar!
                    </p>
                    <p className="text-xs text-slate-500 mt-1 font-sans">
                      Escolha os grupos do seu interesse abaixo.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setWantsCommunity(false);
                      setCommunityGroups([]);
                      setErrorMessage(null);
                    }}
                    className={`p-5 rounded-2xl border-2 text-left transition-all ${
                      wantsCommunity === false
                        ? 'bg-slate-200/70 border-slate-400 text-[#1d1d1b]'
                        : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <p className="font-syne font-bold text-base">Agora não</p>
                    <p className="text-xs text-slate-500 mt-1 font-sans">
                      Seguir apenas com o envio da pesquisa.
                    </p>
                  </button>
                </div>

                {wantsCommunity === true && (
                  <div className="space-y-3 pt-3 border-t border-slate-100 animate-in fade-in duration-300">
                    <p className="text-xs font-syne font-bold uppercase tracking-wider text-slate-500">
                      Selecione os grupos que deseja acessar ao final:
                    </p>
                    {COMMUNITY_GROUPS.map((group) => {
                      const active = communityGroups.includes(group.id);
                      return (
                        <button
                          key={group.id}
                          type="button"
                          onClick={() => toggleCommunityGroup(group.id)}
                          className={`w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 ${
                            active
                              ? 'bg-[#25D366]/10 border-[#25D366] text-[#1d1d1b]'
                              : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <div>
                            <p className="font-syne font-bold text-sm sm:text-base">{group.label}</p>
                            <p className="text-xs text-slate-500 font-sans mt-0.5">{group.description}</p>
                          </div>
                          <span
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              active
                                ? 'bg-[#25D366] border-[#25D366] text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {active && <Check size={14} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ETAPA 4: CONTACT & SUBMIT */}
            {currentStep.id === 'contact' && (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <span className="text-xs font-syne font-bold uppercase tracking-widest text-[#16a34a]">
                    Etapa 4 • Último passo
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-syne font-bold text-[#1d1d1b] mt-2">
                    Seus dados
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1.5 font-sans">
                    Usamos seus dados apenas para contato do Vila Tech Hub, conforme a LGPD.
                  </p>
                </div>

                {/* Honeypot anti-spam */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="survey-website">Website</label>
                  <input
                    id="survey-website"
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="survey-email" className="block text-xs font-sans font-medium text-slate-700 mb-1.5">
                      E-mail *
                    </label>
                    <input
                      id="survey-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrorMessage(null);
                      }}
                      placeholder="voce@exemplo.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[#1d1d1b] placeholder:text-slate-400 focus:outline-none focus:border-[#3fbdd8] focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="survey-name" className="block text-xs font-sans font-medium text-slate-600 mb-1.5">
                        Nome (opcional)
                      </label>
                      <input
                        id="survey-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Como prefere ser chamado(a)"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[#1d1d1b] placeholder:text-slate-400 focus:outline-none focus:border-[#3fbdd8] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="survey-phone" className="block text-xs font-sans font-medium text-slate-600 mb-1.5">
                        WhatsApp (opcional)
                      </label>
                      <input
                        id="survey-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(11) 99999-9999"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[#1d1d1b] placeholder:text-slate-400 focus:outline-none focus:border-[#3fbdd8] focus:bg-white"
                      />
                    </div>
                  </div>

                  <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={marketingConsent}
                      onChange={(e) => setMarketingConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#3fbdd8]"
                    />
                    <span className="text-xs text-slate-600 font-sans leading-relaxed">
                      Concordo em receber novidades, convites para eventos e comunicações do Vila Tech Hub por e-mail ou WhatsApp.
                    </span>
                  </label>
                </div>

                {errorMessage && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-sans">
                    {errorMessage}
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={goBack}
                    className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full border border-slate-200 text-slate-600 hover:text-[#1d1d1b] hover:bg-slate-50 font-syne font-semibold text-sm transition-colors"
                  >
                    <ArrowLeft size={16} />
                    Voltar
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#25D366] hover:bg-[#1fb858] text-white font-syne font-bold text-sm sm:text-base shadow-lg shadow-[#25D366]/25 transition-all disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        Enviar resposta
                        <CheckCircle2 size={18} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* FINAL SCREEN */}
            {currentStep.id === 'done' && (
              <div className="space-y-6 py-4 text-center">
                <div className="w-16 h-16 rounded-full bg-[#25D366]/15 border border-[#25D366]/30 text-[#16a34a] flex items-center justify-center mx-auto">
                  <CheckCircle2 size={34} />
                </div>

                <div className="space-y-2">
                  <h2 className="text-3xl sm:text-4xl font-syne font-extrabold text-[#1d1d1b]">
                    Obrigado por fazer parte dessa história.
                  </h2>
                  <p className="text-base text-slate-600 font-sans max-w-md mx-auto">
                    Sua resposta já está com a gente.
                    {selectedCommunityGroupObjects.length > 0
                      ? ' Se aceitou a comunidade, entre agora nos grupos escolhidos:'
                      : ' Seguimos juntos construindo o ecossistema de inovação em Itu.'}
                  </p>
                </div>

                {selectedCommunityGroupObjects.length > 0 && (
                  <div className="space-y-3 pt-2 max-w-md mx-auto">
                    {selectedCommunityGroupObjects.map((group) => (
                      <a
                        key={group.id}
                        href={group.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full p-4 rounded-2xl bg-[#25D366] hover:bg-[#1fb858] text-white font-syne font-bold text-sm sm:text-base flex items-center justify-between gap-3 transition-all hover:scale-[1.02] shadow-lg shadow-[#25D366]/25"
                      >
                        <span className="flex items-center gap-2.5">
                          <MessageCircle size={20} />
                          Entrar: {group.label}
                        </span>
                        <ExternalLink size={17} />
                      </a>
                    ))}
                  </div>
                )}

                <div className="pt-4">
                  <Link
                    to="/"
                    className="inline-flex items-center gap-2 text-xs font-syne font-semibold uppercase tracking-widest text-slate-500 hover:text-[#1d1d1b] transition-colors"
                  >
                    Conhecer mais sobre o Vila Tech Hub →
                  </Link>
                </div>
              </div>
            )}

            {/* Shared Footer Navigation (Steps 1 to Community) */}
            {currentStep.id !== 'intro' &&
              currentStep.id !== 'contact' &&
              currentStep.id !== 'done' && (
                <div className="flex items-center justify-between gap-3 pt-8 mt-6 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={goBack}
                    className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full border border-slate-200 text-slate-600 hover:text-[#1d1d1b] hover:bg-slate-50 font-syne font-semibold text-sm transition-colors"
                  >
                    <ArrowLeft size={16} />
                    Voltar
                  </button>

                  <button
                    type="button"
                    disabled={!canAdvance()}
                    onClick={goNext}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#1d1d1b] hover:bg-[#333330] text-white font-syne font-bold text-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-sm"
                  >
                    {currentStep.id === 'service_q3' &&
                    !(serviceAnswers[currentStep.serviceId]?.improvementFeedback || '').trim()
                      ? 'Pular'
                      : 'Continuar'}
                    <ArrowRight size={16} />
                  </button>
                </div>
              )}
          </div>
        </div>
      </main>
    </div>
  );
}
