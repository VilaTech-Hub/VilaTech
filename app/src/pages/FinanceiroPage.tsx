import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import type { ChartConfiguration } from 'chart.js';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { SEO } from '../components/SEO';
import { DOMINIO_AUTORIZADO, MENSAGEM_DOMINIO, emailAutorizado } from '../lib/dominioAutorizado';
import { CENARIOS, ESCOPO_SHEETS, ErroAcesso, carregarDados, projetar } from './financeiro/dados';
import { GOOGLE_CLIENT_ID, entrarComGoogle, sairDoGoogle } from './financeiro/googleLogin';
import type { CenarioId, Dados } from './financeiro/dados';
import './financeiro/financeiro.css';

// ---------- formatação ----------
const brl0 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const brl2 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 });
const pct1 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const sinal = (s: string, v: number) => (v < 0 ? '−' + s.replace('-', '').replace('−', '') : s);
const m0 = (v: number) => sinal(brl0.format(v || 0), v || 0);
const m2 = (v: number) => sinal(brl2.format(v || 0), v || 0);
const cel = (v: number) => (Number.isFinite(v) && v !== 0 ? m2(v) : '—');
const pc = (v: number) => `${pct1.format(v)}%`;
const dataBR = (d: Date) => d.toLocaleDateString('pt-BR');

const COR = { ink: '#111110', muted: '#77766f', green: '#023b33', green2: '#0c6b5d', pink: '#e83a79', orange: '#f39200', cyan: '#3fbdd8', lime: '#c8d400', purple: '#864896', plano: '#d9d5ca', azul: '#9dc4ff' };
const PALETA_CENTROS = ['#023b33', '#e83a79', '#f39200', '#3fbdd8', '#864896', '#c8d400', '#d88000', '#5dbeb5', '#9b35ae', '#a5ad19', '#6b4494', '#ef7d00'];

Chart.defaults.font.family = 'Inter, Arial, sans-serif';
Chart.defaults.font.size = 11;
Chart.defaults.color = COR.muted;

const eixos = (horizontal = false) => {
  const valor = { grid: { display: true, color: '#ebe7dd' }, border: { display: false }, ticks: { color: COR.muted, callback: (v: string | number) => brl0.format(Number(v)) } };
  const cat = { grid: { display: false, color: '#e8e3d8' }, border: { display: false }, ticks: { color: COR.muted } };
  return horizontal ? { x: valor, y: cat } : { x: cat, y: valor };
};
const tooltipMoeda = { callbacks: { label: (c: any) => `${c.dataset.label || c.label}: ${m2(c.parsed.y ?? c.parsed.x ?? c.parsed)}` } };

const FONTES_URL = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@400;500;600;700;800&display=swap';
function useFontes() {
  useEffect(() => {
    if (document.querySelector(`link[href="${FONTES_URL}"]`)) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = FONTES_URL;
    document.head.appendChild(link);
  }, []);
}

function Grafico({ config, className = 'chart-wrap' }: { config: ChartConfiguration; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const c = new Chart(ref.current, { ...config, options: { responsive: true, maintainAspectRatio: false, ...config.options } } as ChartConfiguration);
    return () => c.destroy();
  }, [config]);
  return <div className={className}><canvas ref={ref} /></div>;
}

function Logo() {
  return <div className="brand-logo"><img src="/images/instituto/Logos_IVT_branco.png" alt="Instituto Cultural e Educacional Vila Tech" /></div>;
}

function Kpi({ label, valor, sub, accent, classe }: { label: string; valor: string; sub: string; accent: string; classe?: string }) {
  return (
    <div className="kpi" style={{ ['--accent' as string]: accent }}>
      <div className="kpi-label">{label}</div>
      <div className={`kpi-value ${classe || ''}`}>{valor}</div>
      <div className="kpi-sub">{sub}</div>
    </div>
  );
}

type Aba = 'geral' | 'plano' | 'capital' | 'cenarios';
const ABAS: { id: Aba; nome: string }[] = [
  { id: 'geral', nome: 'Visão geral' },
  { id: 'plano', nome: 'Plano x realizado' },
  { id: 'capital', nome: 'Capital & receitas' },
  { id: 'cenarios', nome: 'Simulação de cenários' },
];

// ---------- abas ----------
function VisaoGeral({ d }: { d: Dados }) {
  const k = d.kpis;
  const ultimo = d.meses[d.meses.length - 1];
  const cfgBarras = useMemo<ChartConfiguration>(() => ({
    type: 'bar',
    data: { labels: d.meses.map((m) => m.rotulo), datasets: [
      { label: 'Receita', data: d.meses.map((m) => m.receita), backgroundColor: COR.cyan, borderRadius: 7 },
      { label: 'Custos & despesas', data: d.meses.map((m) => m.custos), backgroundColor: COR.pink, borderRadius: 7 },
    ] },
    options: { plugins: { legend: { display: false }, tooltip: tooltipMoeda }, scales: eixos() as any },
  }), [d]);
  const cfgResultado = useMemo<ChartConfiguration>(() => ({
    type: 'line',
    data: { labels: d.meses.map((m) => m.rotulo), datasets: [{ label: 'Resultado', data: d.meses.map((m) => m.resultado), borderColor: COR.orange, backgroundColor: '#f3920022', fill: true, tension: 0.35, pointRadius: 3 }] },
    options: { plugins: { legend: { display: false }, tooltip: tooltipMoeda }, scales: eixos() as any },
  }), [d]);
  const cfgCentros = useMemo<ChartConfiguration>(() => ({
    type: 'doughnut',
    data: { labels: d.centros.map((c) => c.nome), datasets: [{ data: d.centros.map((c) => c.valor), backgroundColor: PALETA_CENTROS, borderColor: '#fffdf8', borderWidth: 3 }] },
    options: { cutout: '58%', plugins: { legend: { display: true, position: 'right', labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, pointStyle: 'rect' } }, tooltip: { callbacks: { label: (c: any) => `${c.label}: ${m2(c.parsed)} (${pc((c.parsed / d.kpis.custos) * 100)})` } } } },
  }), [d]);
  const sinais = [
    `Ocupação responde por ${pc(k.ocupacaoPct)} dos custos.`,
    ultimo && d.plano.find((p) => p.chave === ultimo.chave)?.status === 'Parcial' ? `${ultimo.rotulo} é parcial, com dados até ${dataBR(d.dataAte)}.` : '',
    d.emRevisao ? `${d.emRevisao} lançamentos aguardam revisão de classificação.` : '',
  ].filter(Boolean);
  return (
    <>
      <div className="section-head">
        <div><h2 className="section-title">A operação em uma leitura</h2><p className="section-desc">O essencial para decidir onde o caixa precisa ganhar tração.</p></div>
        <span className="badge">Atualizado em {dataBR(d.dataAte)}</span>
      </div>
      <div className="kpis">
        <Kpi label="Receita operacional" valor={m0(k.receita)} sub="Recebimentos reconhecidos no DRE" accent={COR.cyan} />
        <Kpi label="Custos & despesas" valor={m0(k.custos)} sub={`${pc(k.ocupacaoPct)} concentrados em ocupação`} accent={COR.pink} />
        <Kpi label="Resultado operacional" valor={m2(k.resultado)} sub="Antes de depreciação" accent={COR.orange} classe={k.resultado < 0 ? 'negative' : 'positive'} />
        <Kpi label="Aportes financeiros" valor={m0(k.aportes)} sub="Financiam déficit e implantação" accent={COR.lime} />
      </div>
      {d.conciliacao.diferencas.some((x) => Math.abs(x) > 0.01) && (
        <div className="data-state">A aba Conciliação mostra diferença entre extrato e planilha. Os números abaixo podem estar incompletos até a conciliação.</div>
      )}
      <div className="grid">
        <div className="card span-8">
          <div className="card-head">
            <div><h3 className="card-title">Receita x custos e despesas</h3><div className="card-kicker">Movimento mensal realizado em regime de caixa</div></div>
            <div className="legend-inline"><span><i className="dot" style={{ background: COR.cyan }} />Receita</span><span><i className="dot" style={{ background: COR.pink }} />Custos & despesas</span></div>
          </div>
          <Grafico config={cfgBarras} />
        </div>
        <div className="card span-4">
          <div className="card-head"><div><h3 className="card-title">Resultado operacional</h3><div className="card-kicker">Mensal, antes de depreciação</div></div></div>
          <Grafico config={cfgResultado} />
        </div>
      </div>
      <div className="grid">
        <div className="card span-8">
          <div className="card-head"><div><h3 className="card-title">Custos e despesas por centro de custo</h3><div className="card-kicker">Centro de custo e participação no período</div></div></div>
          <Grafico config={cfgCentros} className="chart-wrap tall" />
        </div>
        <div className="span-4">
          <div className="callout">
            <div className="eyebrow">Leitura executiva</div>
            <h3>{k.receita > (d.meses[d.meses.length - 3]?.receita ?? 0) ? 'Receita em rampa.' : 'Receita em construção.'}<br />{k.resultado < 0 ? 'Caixa ainda em implantação.' : 'Operação no azul.'}</h3>
            <p>{k.resultado < 0 ? 'A operação comercial avança, mas o resultado acumulado ainda exige disciplina de caixa e acompanhamento dos aportes.' : 'A receita operacional já cobre custos e despesas no acumulado.'}</p>
            <div className="insight"><strong>{sinais.length} {sinais.length === 1 ? 'sinal' : 'sinais'} para acompanhar</strong><br />{sinais.join(' ')}</div>
          </div>
        </div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-head"><div><h3 className="card-title">Resumo de caixa e operação</h3><div className="card-kicker">Indicadores calculados a partir dos lançamentos conciliados</div></div></div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Indicador</th><th className="num">Valor</th><th>Leitura</th><th>Nota</th></tr></thead>
            <tbody>
              <tr><td>Variação líquida do banco</td><td className="num">{m2(k.variacaoBanco)}</td><td>{Math.abs(k.variacaoBanco - d.conciliacao.fonte) < 0.01 ? 'Concilia com o extrato' : 'Divergente do extrato'}</td><td>Saldo final bancário</td></tr>
              <tr><td>CAPEX e caução</td><td className="num">{m2(k.capex)}</td><td>Saídas fora do DRE</td><td>Revisar e validar contabilidade</td></tr>
              <tr><td>Movimentações conciliadas</td><td className="num">{d.totalLancamentos}</td><td>Identificadas e classificadas</td><td>Dados até {dataBR(d.dataAte)}</td></tr>
              <tr><td>Em revisão de classificação</td><td className="num">{d.emRevisao}</td><td>Classificação provisória</td><td>Confirmar com a gestão</td></tr>
              <tr><td>Adiantamentos de clientes</td><td className="num">{m2(k.adiantamentos)}</td><td>Fora da receita operacional</td><td>Monitorar reconhecimento</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function PlanoRealizado({ d }: { d: Dados }) {
  const fechados = d.plano.filter((m) => m.status === 'Fechado');
  const soma = (f: (m: (typeof fechados)[number]) => number) => fechados.reduce((s, m) => s + (Number.isFinite(f(m)) ? f(m) : 0), 0);
  const rec = soma((m) => m.receita), recP = soma((m) => m.receitaPrevista);
  const cus = soma((m) => m.custos), cusP = soma((m) => m.custosPrevistos);
  const res = soma((m) => m.resultado), resP = soma((m) => m.resultadoPrevisto);
  const cap = soma((m) => m.capex), capP = soma((m) => m.capexPrevisto);
  const parcial = d.plano.find((m) => m.status === 'Parcial');
  const cfgReceita = useMemo<ChartConfiguration>(() => ({
    type: 'bar',
    data: { labels: d.plano.map((m) => m.rotulo), datasets: [
      { label: 'Plano', data: d.plano.map((m) => m.receitaPrevista), backgroundColor: COR.plano, borderRadius: 6 },
      { label: 'Realizado', data: d.plano.map((m) => (Number.isFinite(m.receita) ? m.receita : null)), backgroundColor: COR.cyan, borderRadius: 6 },
    ] },
    options: { plugins: { legend: { display: false }, tooltip: tooltipMoeda }, scales: eixos() as any },
  }), [d]);
  const cfgResultado = useMemo<ChartConfiguration>(() => ({
    type: 'line',
    data: { labels: d.plano.map((m) => m.rotulo), datasets: [
      { label: 'Plano', data: d.plano.map((m) => m.resultadoPrevisto), borderColor: COR.green, borderDash: [4, 4], borderWidth: 3, tension: 0.3, pointRadius: 2 },
      { label: 'Realizado', data: d.plano.map((m) => (Number.isFinite(m.resultado) ? m.resultado : null)), borderColor: COR.pink, backgroundColor: '#e83a7918', fill: true, tension: 0.3, pointRadius: 3 },
    ] },
    options: { plugins: { legend: { display: false }, tooltip: tooltipMoeda }, scales: eixos() as any },
  }), [d]);
  return (
    <>
      <div className="section-head">
        <div><h2 className="section-title">Plano alinhado x realizado</h2><p className="section-desc">Leitura operacional desde o início efetivo do faturamento.{parcial ? ` ${parcial.rotulo} segue separado como mês parcial até ${dataBR(d.dataAte)}.` : ''}</p></div>
        <span className="badge">Meses encerrados: {fechados.length}</span>
      </div>
      <div className="kpis">
        <Kpi label="Receita vs plano" valor={recP ? pc((rec / recP) * 100) : '—'} sub={`${m0(rec)} realizados / ${m0(recP)} previstos`} accent={COR.cyan} classe="positive" />
        <Kpi label="Custos vs plano" valor={cusP ? pc((cus / cusP) * 100) : '—'} sub={`${m0(cus)} realizados / ${m0(cusP)} previstos`} accent={COR.lime} classe="positive" />
        <Kpi label="Resultado vs plano" valor={m2(res - resP)} sub={res - resP < 0 ? 'Abaixo do resultado previsto' : 'Acima do resultado previsto'} accent={COR.orange} classe={res - resP < 0 ? 'negative' : 'positive'} />
        <Kpi label="CAPEX executado" valor={capP ? pc((cap / capP) * 100) : m0(cap)} sub={capP ? `${m0(cap)} realizados / ${m0(capP)} previstos` : 'Plano de CAPEX não informado na fonte'} accent={COR.pink} />
      </div>
      <div className="grid">
        <div className="card span-6">
          <div className="card-head">
            <div><h3 className="card-title">Receita operacional</h3><div className="card-kicker">Plano alinhado x realizado por competência</div></div>
            <div className="legend-inline"><span><i className="dot" style={{ background: COR.plano }} />Plano</span><span><i className="dot" style={{ background: COR.cyan }} />Realizado</span></div>
          </div>
          <Grafico config={cfgReceita} />
        </div>
        <div className="card span-6">
          <div className="card-head">
            <div><h3 className="card-title">Resultado operacional</h3><div className="card-kicker">Plano alinhado x realizado por competência</div></div>
            <div className="legend-inline"><span><i className="dot" style={{ background: COR.green }} />Plano</span><span><i className="dot" style={{ background: COR.pink }} />Realizado</span></div>
          </div>
          <Grafico config={cfgResultado} />
        </div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-head"><div><h3 className="card-title">Evolução mensal</h3><div className="card-kicker">Meses futuros ficam visíveis como horizonte, sem misturar com o realizado.</div></div></div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Competência</th><th className="num">Receita prevista</th><th className="num">Receita realizada</th><th className="num">Custos previstos</th><th className="num">Custos realizados</th><th className="num">Resultado previsto</th><th className="num">Resultado realizado</th><th>Status</th></tr></thead>
            <tbody>
              {d.plano.map((m) => (
                <tr key={m.chave}>
                  <td>{m.rotulo}</td>
                  <td className="num">{cel(m.receitaPrevista)}</td><td className="num">{cel(m.receita)}</td>
                  <td className="num">{cel(m.custosPrevistos)}</td><td className="num">{cel(m.custos)}</td>
                  <td className="num">{cel(m.resultadoPrevisto)}</td>
                  <td className={`num ${m.resultado < 0 ? 'negative' : ''}`}>{cel(m.resultado)}</td>
                  <td><span className={`status ${m.status === 'Fechado' ? 'good' : m.status === 'Parcial' ? 'partial' : 'future'}`}>{m.statusTexto}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="data-note">A leitura separa meses encerrados, mês parcial e horizonte futuro. O mês parcial não é anualizado e não entra nos indicadores acima.</div>
      </div>
    </>
  );
}

function CapitalReceitas({ d }: { d: Dados }) {
  const c = d.capital;
  const naoFin = c.bens + c.intelectual;
  const cfgPart = useMemo<ChartConfiguration>(() => ({
    type: 'doughnut',
    data: { labels: ['Sócios principais', 'Participação condicional', 'Disponível para captação'], datasets: [{ data: d.capital.participacao, backgroundColor: [COR.green, COR.orange, COR.pink], borderColor: '#fffdf8', borderWidth: 3 }] },
    options: { cutout: '62%', plugins: { legend: { display: true, position: 'bottom', labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true } }, tooltip: { callbacks: { label: (x: any) => `${x.label}: ${pc(x.parsed)}` } } } },
  }), [d]);
  const cfgPilares = useMemo<ChartConfiguration>(() => ({
    type: 'bar',
    data: { labels: d.pilares.map((p) => p.nome), datasets: [{ label: 'Receita realizada', data: d.pilares.map((p) => p.valor), backgroundColor: [COR.cyan, COR.lime, COR.purple, COR.orange, COR.pink], borderRadius: 8 }] },
    options: { indexAxis: 'y', plugins: { legend: { display: false }, tooltip: { callbacks: { label: (x: any) => m2(x.parsed.x) } } }, scales: eixos(true) as any },
  }), [d]);
  return (
    <>
      <div className="section-head">
        <div><h2 className="section-title">Capital & pilares de arrecadação</h2><p className="section-desc">Separação entre caixa comprovado, contribuições não financeiras e compromissos futuros.</p></div>
        <span className="badge">Sem exposição de nomes</span>
      </div>
      <div className="kpis">
        <Kpi label="Compromisso declarado" valor={m0(c.compromisso)} sub="Base declarada pela gestão" accent={COR.green2} />
        <Kpi label="Caixa realizado" valor={m0(c.caixaRealizado)} sub="Aportes financeiros comprovados no extrato" accent={COR.cyan} />
        <Kpi label="Não financeiro" valor={m0(naoFin)} sub="Bens + capital intelectual declarados" accent={COR.lime} />
        <Kpi label="Disponível para captação" valor={c.participacao[2] != null ? pc(c.participacao[2]) : '—'} sub="Estrutura de participação informada" accent={COR.pink} />
      </div>
      <div className="grid">
        <div className="card span-5">
          <div className="card-head"><div><h3 className="card-title">Estrutura de participação</h3><div className="card-kicker">Consolidada, condicional e disponível</div></div></div>
          <Grafico config={cfgPart} />
        </div>
        <div className="card span-7">
          <div className="card-head"><div><h3 className="card-title">Origem das receitas realizadas</h3><div className="card-kicker">Receita operacional por pilar de arrecadação</div></div></div>
          <Grafico config={cfgPilares} />
        </div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-head"><div><h3 className="card-title">Composição de capital e compromissos</h3><div className="card-kicker">Valores agregados, sem nomear pessoas ou empresas</div></div></div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Componente</th><th className="num">Valor</th><th>Participação / status</th><th>Leitura</th></tr></thead>
            <tbody>
              <tr><td>Caixa realizado</td><td className="num">{m2(c.caixaRealizado)}</td><td>Financeiro comprovado</td><td>Extrato bancário</td></tr>
              <tr><td>Bens e equipamentos declarados</td><td className="num">{m2(c.bens)}</td><td>Não financeiro</td><td>Valor declarado</td></tr>
              <tr><td>Capital intelectual declarado</td><td className="num">{m2(c.intelectual)}</td><td>Não financeiro</td><td>Valor declarado</td></tr>
              <tr><td>Compromisso futuro</td><td className="num">{m2(c.futuro)}</td><td>Condicionado</td><td>Parcelas e serviços</td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-head"><div><h3 className="card-title">Pilares de arrecadação</h3><div className="card-kicker">Receita operacional realizada no período: {m2(d.kpis.receita)}</div></div></div>
        <div className="pillar-grid">
          {d.pilares.map((p) => (
            <div className="pillar" key={p.nome}>
              <div className="pillar-name">{p.nome}</div>
              <div className="pillar-val">{m2(p.valor)}</div>
              <div className="pillar-note">{pc(p.pct)} da receita operacional</div>
            </div>
          ))}
        </div>
        <div className="data-note">Os pilares seguem os grupos de receita da DRE. Compromissos, bens e capital intelectual são valores declarados pela gestão e não representam reconhecimento contábil automático.</div>
      </div>
    </>
  );
}

function Cenarios({ d }: { d: Dados }) {
  const [id, setId] = useState<CenarioId>('realista');
  const proj = useMemo(() => ({ realista: projetar(d, 'realista'), otimista: projetar(d, 'otimista') }), [d]);
  const p = proj[id];
  const cfgCenario = useMemo<ChartConfiguration>(() => ({
    type: 'bar',
    data: { labels: proj[id].meses.map((m) => m.rotulo), datasets: [
      { label: 'Receita', data: proj[id].meses.map((m) => m.receita), backgroundColor: COR.azul, borderRadius: 7 },
      { label: 'Custos & despesas', data: proj[id].meses.map((m) => m.custos), backgroundColor: COR.pink, borderRadius: 7 },
      { label: 'Resultado', type: 'line', data: proj[id].meses.map((m) => m.resultado), borderColor: COR.green, backgroundColor: '#023b3318', fill: true, tension: 0.3, pointRadius: 4 } as any,
    ] },
    options: { plugins: { legend: { display: true, position: 'bottom', labels: { boxWidth: 10, usePointStyle: true } }, tooltip: tooltipMoeda }, scales: eixos() as any },
  }), [proj, id]);
  const cfgFluxo = useMemo<ChartConfiguration>(() => ({
    type: 'line',
    data: { labels: proj.realista.meses.map((m) => m.rotulo), datasets: [
      { label: 'Realista', data: proj.realista.meses.map((m) => m.acumulado), borderColor: COR.green, backgroundColor: '#023b3318', fill: true, tension: 0.3, pointRadius: 4 },
      { label: 'Otimista', data: proj.otimista.meses.map((m) => m.acumulado), borderColor: COR.pink, backgroundColor: '#e83a7914', fill: true, tension: 0.3, pointRadius: 4 },
    ] },
    options: { plugins: { legend: { display: false }, tooltip: tooltipMoeda }, scales: eixos() as any },
  }), [proj]);
  const k = d.kpis;
  const riscos = [
    { nivel: k.aportes > k.receita ? 'high' : 'medium', titulo: 'Dependência de aportes', texto: `Aportes somam ${m0(k.aportes)}, contra ${m0(k.receita)} de receita operacional no período.` },
    { nivel: k.ocupacaoPct > 50 ? 'medium' : 'low', titulo: 'Concentração de ocupação', texto: `Ocupação responde por ${pc(k.ocupacaoPct)} dos custos e deve ser monitorada contra a receita recorrente.` },
    ...(d.emRevisao ? [{ nivel: 'low', titulo: 'Classificações em revisão', texto: `${d.emRevisao} lançamentos têm classificação provisória e podem mudar a DRE.` }] : []),
  ];
  const nomeNivel: Record<string, string> = { high: 'alto', medium: 'médio', low: 'baixo' };
  return (
    <>
      <div className="section-head">
        <div><h2 className="section-title">Simulação de cenários</h2><p className="section-desc">Cenários orientativos derivados do plano da gestão, não orçamento aprovado.</p></div>
        <span className="badge">Base: plano da gestão</span>
      </div>
      <div className="kpis">
        <Kpi label="Receita no horizonte" valor={m0(p.receita)} sub={`Cenário ${CENARIOS[id].nome.toLowerCase()} · ${p.meses.length} meses`} accent={COR.cyan} />
        <Kpi label="Resultado operacional" valor={m2(p.resultado)} sub={`Custos projetados: ${m0(p.custos)}`} accent={COR.pink} classe={p.resultado < 0 ? 'negative' : 'positive'} />
        <Kpi label="Necessidade de caixa" valor={m0(p.necessidadeCaixa)} sub="Aporte adicional para cobrir o resultado" accent={COR.orange} />
        <Kpi label="Ponto de atenção" valor={m2(p.desvioReceita)} sub="Desvio de receita vs plano" accent={COR.lime} classe={p.desvioReceita < 0 ? 'negative' : 'positive'} />
      </div>
      <div className="grid">
        <div className="card span-8">
          <div className="card-head">
            <div><h3 className="card-title">Receita, custos e resultado projetados</h3><div className="card-kicker">O seletor altera a leitura do cenário sem modificar a base histórica.</div></div>
            <div className="scenario-switch">
              {(Object.keys(CENARIOS) as CenarioId[]).map((c) => <button key={c} className={c === id ? 'active' : ''} onClick={() => setId(c)}>{CENARIOS[c].nome}</button>)}
            </div>
          </div>
          <Grafico config={cfgCenario} className="chart-wrap tall" />
        </div>
        <div className="card span-4">
          <div className="card-head"><div><h3 className="card-title">Como ler a simulação</h3><div className="card-kicker">Premissas transparentes para decisão</div></div></div>
          <div className="assumption"><strong>Realista</strong>{CENARIOS.realista.descricao}</div>
          <div className="assumption pink"><strong>Otimista</strong>{CENARIOS.otimista.descricao}</div>
          <div className="data-note">O fluxo operacional projetado não representa saldo bancário final; deve ser combinado com aportes, CAPEX, caução e compromissos.</div>
        </div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-head">
          <div><h3 className="card-title">Projeção de fluxo de caixa — próximos meses</h3><div className="card-kicker">Resultado operacional acumulado no horizonte do plano.</div></div>
          <div className="legend-inline"><span><i className="dot" style={{ background: COR.green }} />Realista</span><span><i className="dot" style={{ background: COR.pink }} />Otimista</span></div>
        </div>
        <Grafico config={cfgFluxo} />
        <div className="data-note">Valores abaixo de zero indicam consumo operacional acumulado.</div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-head"><div><h3 className="card-title">Tabela de simulação</h3><div className="card-kicker">Valores em R$; resultado = receita menos custos e despesas operacionais.</div></div></div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Cenário</th><th className="num">Receita</th><th className="num">Custos</th><th className="num">Resultado</th><th className="num">Margem operacional</th><th className="num">Desvio de receita vs plano</th></tr></thead>
            <tbody>
              {(Object.keys(CENARIOS) as CenarioId[]).map((c) => (
                <tr key={c}>
                  <td><strong>{CENARIOS[c].nome}</strong></td>
                  <td className="num">{m2(proj[c].receita)}</td><td className="num">{m2(proj[c].custos)}</td>
                  <td className={`num ${proj[c].resultado < 0 ? 'negative' : 'positive'}`}>{m2(proj[c].resultado)}</td>
                  <td className="num">{pc(proj[c].margem)}</td>
                  <td className={`num ${proj[c].desvioReceita < 0 ? 'negative' : 'positive'}`}>{m2(proj[c].desvioReceita)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="grid">
        <div className="card span-6">
          <div className="card-head"><div><h3 className="card-title">Possíveis riscos</h3><div className="card-kicker">Sinais calculados a partir dos dados realizados.</div></div></div>
          <div className="risk-list">
            {riscos.map((r) => (
              <div className="risk" key={r.titulo}>
                <span className={`risk-mark ${r.nivel === 'medium' ? '' : r.nivel}`} />
                <div><strong>{r.titulo}</strong><p>{r.texto}</p></div>
                <span className={`risk-level ${r.nivel === 'medium' ? '' : r.nivel}`}>{nomeNivel[r.nivel]}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card span-6">
          <div className="card-head"><div><h3 className="card-title">Gatilhos de gestão</h3><div className="card-kicker">Ações preventivas sugeridas.</div></div></div>
          <div className="risk-list">
            <div className="risk"><span className="risk-mark high" /><div><strong>Receita abaixo do plano</strong><p>Revisar a rampa comercial se a realização ficar abaixo do previsto por dois ciclos.</p></div><span /></div>
            <div className="risk"><span className="risk-mark" /><div><strong>Custo acima do plano</strong><p>Revisar despesas discricionárias quando a execução superar o plano.</p></div><span /></div>
          </div>
        </div>
      </div>
    </>
  );
}

// ---------- página ----------
type Fase = 'inicio' | 'entrando' | 'carregando' | 'pronto' | 'erro';

export default function FinanceiroPage() {
  useFontes();
  const [fase, setFase] = useState<Fase>('inicio');
  const [erro, setErro] = useState<{ texto: string; link?: string } | null>(null);
  const [dados, setDados] = useState<Dados | null>(null);
  const [aba, setAba] = useState<Aba>('geral');
  const [email, setEmail] = useState('');
  const token = useRef<string | null>(null);
  const [temToken, setTemToken] = useState(false);

  const carregar = useCallback(async () => {
    if (!token.current) return;
    setFase('carregando');
    try {
      setDados(await carregarDados(token.current));
      setFase('pronto');
    } catch (e) {
      const err = e as ErroAcesso;
      if (err.tipo === 'token') { token.current = null; setTemToken(false); setDados(null); setFase('inicio'); setErro({ texto: err.message }); return; }
      if (err.tipo === 'sem-acesso' && auth && !GOOGLE_CLIENT_ID) await signOut(auth).catch(() => {});
      setErro({ texto: err.message || 'Não foi possível ler a planilha.', link: err.link });
      setFase('erro');
    }
  }, []);

  const entrar = async () => {
    if (GOOGLE_CLIENT_ID) {
      setErro(null);
      setFase('entrando');
      try {
        const r = await entrarComGoogle();
        token.current = r.token;
        setTemToken(true);
        setEmail(r.email);
        await carregar();
      } catch (e: any) {
        setErro({ texto: e?.message || 'Não foi possível entrar com o Google.' });
        setFase('inicio');
      }
      return;
    }
    if (!auth) { setErro({ texto: 'Login indisponível: configuração do Firebase ausente.' }); setFase('erro'); return; }
    setErro(null);
    setFase('entrando');
    try {
      const provider = new GoogleAuthProvider();
      provider.addScope(ESCOPO_SHEETS);
      provider.setCustomParameters({ hd: DOMINIO_AUTORIZADO, prompt: 'select_account' });
      const res = await signInWithPopup(auth, provider);
      if (!emailAutorizado(res.user)) {
        await signOut(auth);
        setErro({ texto: MENSAGEM_DOMINIO });
        setFase('inicio');
        return;
      }
      token.current = GoogleAuthProvider.credentialFromResult(res)?.accessToken || null;
      setTemToken(!!token.current);
      setEmail(res.user.email || '');
      await carregar();
    } catch (e: any) {
      const codigo: string = e?.code || '';
      const textos: Record<string, string> = {
        'auth/popup-closed-by-user': 'Login cancelado.',
        'auth/cancelled-popup-request': 'Login cancelado.',
        'auth/popup-blocked': 'O navegador bloqueou a janela de login do Google. Permita pop-ups para este site e tente de novo.',
        'auth/unauthorized-domain': `Este endereço (${window.location.hostname}) ainda não está autorizado no Firebase. Inclua-o em Authentication → Settings → Authorized domains.`,
      };
      setErro({ texto: textos[codigo] || `Não foi possível entrar com o Google${codigo ? ` (${codigo})` : ''}.` });
      setFase('inicio');
    }
  };

  const sair = async () => {
    if (GOOGLE_CLIENT_ID) sairDoGoogle(token.current);
    token.current = null;
    setTemToken(false);
    setDados(null);
    if (auth) await signOut(auth).catch(() => {});
    setFase('inicio');
  };

  const seo = <SEO title="Gestão financeira & DRE — Vila Tech" description="Área interna." noindex />;

  if (fase !== 'pronto' || !dados) {
    return (
      <div className="vthfin">
        {seo}
        <div className="app">
          {fase === 'carregando' || fase === 'entrando' ? (
            <div style={{ textAlign: 'center' }}><div className="spinner" /><div className="meta-note">{fase === 'entrando' ? 'Aguardando o login do Google…' : 'Lendo a planilha financeira…'}</div></div>
          ) : (
            <div className="gate">
              <div className="card">
                <Logo />
                <div className="eyebrow">Instituto Cultural e Educacional Vila Tech</div>
                <h1>Gestão financeira <span style={{ color: 'var(--pink)' }}>& DRE</span></h1>
                <p>Área interna. Entre com a sua conta <strong>@{DOMINIO_AUTORIZADO}</strong> que tem acesso à planilha financeira. Os números são lidos da planilha a cada acesso.</p>
                {erro && <div className="data-state" style={{ textAlign: 'left' }}>{erro.texto}{erro.link && <> <a href={erro.link} target="_blank" rel="noreferrer">Abrir no Google Cloud</a></>}</div>}
                <button className="btn" onClick={entrar}>Entrar com Google</button>
                {fase === 'erro' && temToken && <div style={{ marginTop: 10 }}><button className="btn ghost" onClick={() => carregar()}>Tentar de novo</button></div>}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const d = dados;
  return (
    <div className="vthfin">
      {seo}
      <div className="app">
        <header className="header">
          <div className="brand">
            <Logo />
            <div>
              <div className="eyebrow">Instituto Cultural e Educacional Vila Tech</div>
              <h1 className="title">Gestão financeira<br /><em>& DRE</em></h1>
              <div className="subtitle">Visão executiva do ecossistema Vila Tech Hub: caixa, operação, plano e pilares de arrecadação.</div>
            </div>
          </div>
          <div className="header-meta">
            <div className="period">Dados gerenciais até {dataBR(d.dataAte)}</div>
            <div className="meta-note">Regime gerencial de caixa · lido da planilha-mãe neste acesso</div>
            <div className="meta-note">{email} · <button onClick={() => carregar()}>Atualizar</button> · <button onClick={sair}>Sair</button></div>
          </div>
        </header>
        {erro && <div className="data-state" style={{ marginTop: 16 }}>{erro.texto}</div>}
        <nav className="nav" aria-label="Seções do dashboard">
          {ABAS.map((a) => <button key={a.id} className={a.id === aba ? 'active' : ''} onClick={() => setAba(a.id)}>{a.nome}</button>)}
        </nav>
        {aba === 'geral' && <VisaoGeral d={d} />}
        {aba === 'plano' && <PlanoRealizado d={d} />}
        {aba === 'capital' && <CapitalReceitas d={d} />}
        {aba === 'cenarios' && <Cenarios d={d} />}
        <footer className="footer">
          <span>Fonte: Vila Tech — Gestão Financeira e DRE Base · {d.totalLancamentos} lançamentos · dados até {dataBR(d.dataAte)}</span>
          <span>Instituto Cultural e Educacional Vila Tech · Ecossistema Vila Tech Hub</span>
        </footer>
      </div>
    </div>
  );
}
