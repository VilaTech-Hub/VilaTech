import { useEffect, useMemo, useState } from 'react';
import { Download, MessageSquare, RefreshCw, Star, Trash2, Users } from 'lucide-react';
import { deleteSurveyResponse, fetchSurveyResponses, type SurveyRecord } from '../../services/surveyService';
import { SURVEY_SERVICES } from '../../data/surveyConfig';

function calculateNps(items: SurveyRecord[]): {
  score: number;
  promoters: number;
  passives: number;
  detractors: number;
} {
  if (items.length === 0) return { score: 0, promoters: 0, passives: 0, detractors: 0 };
  let promoters = 0;
  let passives = 0;
  let detractors = 0;
  for (const item of items) {
    if (item.nps >= 9) promoters += 1;
    else if (item.nps >= 7) passives += 1;
    else detractors += 1;
  }
  const score = Math.round(((promoters - detractors) / items.length) * 100);
  return { score, promoters, passives, detractors };
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '').replaceAll('"', '""');
  return `"${str}"`;
}

export default function SurveyAdminPage() {
  const [records, setRecords] = useState<SurveyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [endpointUnavailable, setEndpointUnavailable] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (record: SurveyRecord) => {
    const label = record.name || record.email;
    if (!window.confirm(`Remover a avaliação de "${label}"? Essa ação não pode ser desfeita.`)) {
      return;
    }
    setDeletingId(record.id);
    try {
      await deleteSurveyResponse(record.id);
      setRecords((prev) => prev.filter((item) => item.id !== record.id));
    } catch {
      alert('Não foi possível remover esta avaliação.');
    } finally {
      setDeletingId(null);
    }
  };

  const load = async () => {
    setLoading(true);
    setEndpointUnavailable(false);
    try {
      const data = await fetchSurveyResponses();
      setRecords(data);
    } catch {
      setEndpointUnavailable(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const npsStats = useMemo(() => calculateNps(records), [records]);

  const serviceAverages = useMemo(() => {
    return SURVEY_SERVICES.map((service) => {
      const evals = records.flatMap((r) =>
        (r.serviceEvaluations || []).filter((e) => e.serviceId === service.id && e.rating > 0)
      );
      const avg =
        evals.length > 0
          ? (evals.reduce((sum, e) => sum + e.rating, 0) / evals.length).toFixed(1)
          : '—';
      return {
        id: service.id,
        label: service.label,
        count: evals.length,
        average: avg,
      };
    });
  }, [records]);

  const exportCsv = () => {
    const headers = [
      'Data',
      'Origem',
      'Perfil',
      'Empresa',
      'Segmento',
      'Nome',
      'Email',
      'WhatsApp',
      'NPS',
      'Servicos',
      'Objetivos',
      'Feedback Ecossistema',
      'Comunidade',
      'Consentimento',
      'Avaliacoes Detalhadas',
    ];

    const rows = records.map((r) => [
      r.submitted_at || r.created_at || '',
      r.origin,
      r.personType,
      r.companyName || '',
      r.segment || '',
      r.name || '',
      r.email,
      r.phone || '',
      r.nps,
      (r.selectedServices || []).join('; '),
      (r.ecosystemGoals || []).join('; '),
      r.ecosystemOpenFeedback || '',
      (r.communityGroups || []).join('; '),
      r.marketingConsent ? 'Sim' : 'Não',
      (r.serviceEvaluations || [])
        .map(
          (e) =>
            `${e.serviceLabel}: ${e.rating}/5 | ${e.specificAnswer}${
              e.improvementFeedback ? ` (${e.improvementFeedback})` : ''
            }`
        )
        .join(' || '),
    ]);

    const csvContent =
      '\uFEFF' +
      [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pesquisa-vilatech-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 text-white">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Pesquisa de Satisfação (NPS)</h1>
          <p className="text-neutral-500 text-sm">
            Acompanhe notas, avaliações por serviço e comentários recebidos em /pesquisa.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-xs font-bold uppercase tracking-wider text-neutral-300"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Atualizar
          </button>
          <button
            type="button"
            disabled={records.length === 0}
            onClick={exportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-black hover:bg-neutral-200 text-xs font-bold uppercase tracking-wider disabled:opacity-40"
          >
            <Download size={14} />
            Exportar CSV
          </button>
        </div>
      </div>

      {endpointUnavailable && (
        <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-sm">
          O endpoint <code className="font-mono text-xs">GET /api/survey</code> ainda não respondeu no backend configurado. Assim que a rota de pesquisa estiver ativa no backend, as respostas aparecerão automaticamente aqui.
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-[#111111] p-6 rounded-3xl border border-neutral-800">
          <p className="text-xs text-neutral-500 font-bold uppercase tracking-widest">Total de Respostas</p>
          <h3 className="text-3xl font-black text-white mt-2 flex items-center gap-2">
            <Users className="w-6 h-6 text-[#378ADD]" />
            {records.length}
          </h3>
        </div>
        <div className="bg-[#111111] p-6 rounded-3xl border border-neutral-800">
          <p className="text-xs text-neutral-500 font-bold uppercase tracking-widest">NPS Geral</p>
          <h3 className="text-3xl font-black text-[#25D366] mt-2">{npsStats.score}</h3>
          <p className="text-xs text-neutral-500 mt-1">
            {npsStats.promoters} promotores • {npsStats.passives} neutros • {npsStats.detractors} detratores
          </p>
        </div>
        <div className="bg-[#111111] p-6 rounded-3xl border border-neutral-800">
          <p className="text-xs text-neutral-500 font-bold uppercase tracking-widest">Pessoa Física / Jurídica</p>
          <h3 className="text-2xl font-black text-white mt-2">
            {records.filter((r) => r.personType === 'PF').length} PF /{' '}
            {records.filter((r) => r.personType === 'PJ').length} PJ
          </h3>
        </div>
        <div className="bg-[#111111] p-6 rounded-3xl border border-neutral-800">
          <p className="text-xs text-neutral-500 font-bold uppercase tracking-widest">Entraram na Comunidade</p>
          <h3 className="text-3xl font-black text-[#ef7d00] mt-2">
            {records.filter((r) => r.wantsCommunity).length}
          </h3>
        </div>
      </div>

      {/* Service Averages */}
      <div className="bg-[#111111] p-6 rounded-3xl border border-neutral-800">
        <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <Star size={18} className="text-[#ef7d00]" />
          Média por Serviço (1 a 5)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {serviceAverages.map((s) => (
            <div key={s.id} className="p-4 rounded-2xl bg-neutral-900/70 border border-neutral-800">
              <p className="text-xs text-neutral-400 truncate">{s.label}</p>
              <p className="text-2xl font-black text-white mt-1">{s.average}</p>
              <p className="text-[11px] text-neutral-500">{s.count} avaliações</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Feedbacks */}
      <div className="bg-[#111111] p-6 rounded-3xl border border-neutral-800 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <MessageSquare size={18} className="text-[#378ADD]" />
          Respostas Recentes
        </h2>

        {records.length === 0 ? (
          <p className="text-sm text-neutral-500">Nenhuma resposta registrada ainda.</p>
        ) : (
          <div className="space-y-3">
            {records.slice(0, 30).map((r) => (
              <div key={r.id} className="p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{r.name || r.email}</span>
                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-neutral-300">
                      {r.personType}{r.companyName ? ` • ${r.companyName}` : ''}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#378ADD]/15 text-[#378ADD]">
                      origem: {r.origin}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-[#25D366]">NPS: {r.nps}</span>
                    <button
                      type="button"
                      disabled={deletingId === r.id}
                      onClick={() => handleDelete(r)}
                      title="Remover avaliação"
                      className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors disabled:opacity-40"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {r.serviceEvaluations?.length > 0 && (
                  <div className="flex flex-wrap gap-2 text-xs text-neutral-300">
                    {r.serviceEvaluations.map((ev) => (
                      <span key={ev.serviceId} className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/5">
                        <strong>{ev.serviceLabel}:</strong> {ev.rating}/5 ({ev.specificAnswer})
                        {ev.improvementFeedback ? ` — "${ev.improvementFeedback}"` : ''}
                      </span>
                    ))}
                  </div>
                )}

                {r.ecosystemOpenFeedback && (
                  <p className="text-xs text-neutral-400 italic">
                    Ecossistema: "{r.ecosystemOpenFeedback}"
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
