/**
 * Dados do dashboard financeiro.
 *
 * Fonte: planilha-mãe "Vila Tech - Gestão Financeira e DRE Base", lida ao vivo pela API do
 * Google Sheets com o token da própria pessoa logada (escopo somente leitura). Quem não tem
 * acesso à planilha recebe 403 e não vê nada. Nenhum dado fica gravado no site.
 *
 * Só são lidas colunas sem identificação de pessoas ou empresas: datas, valores e classificações.
 */

export const PLANILHA_ID = '1mfH4DcEsNiP3JYVw6axIS9FVEDR3gG5TC4GRJo4NiTI';
export const ESCOPO_SHEETS = 'https://www.googleapis.com/auth/spreadsheets.readonly';

const RANGES = {
  ids: "'Lançamentos'!A6:C",          // ID, data, competência
  valor: "'Lançamentos'!G6:G",        // valor líquido
  dre: "'Lançamentos'!M6:N",          // escopo DRE, grupo DRE
  centro: "'Lançamentos'!Q6:Q",       // centro de custo
  natureza: "'Lançamentos'!T6:T",     // natureza
  status: "'Lançamentos'!X6:X",       // status da classificação
  plano: "'Previsto x Realizado'!A17:M40",
  capital: "'Capital e Receitas'!C14:G14", // totais agregados (sem nomes)
  participacao: "'Capital e Receitas'!B19:B21",
  conciliacao: "'Conciliação'!B6:D10",
} as const;

// Cenários orientativos aplicados ao plano da gestão (não são orçamento aprovado).
export const CENARIOS = {
  realista: { nome: 'Realista', receita: 0.85, custos: 1.0, descricao: 'Receita 15% abaixo do plano da gestão; custos iguais ao plano.' },
  otimista: { nome: 'Otimista', receita: 1.15, custos: 1.05, descricao: 'Receita 15% acima do plano; custos 5% acima, pelo esforço comercial adicional.' },
} as const;
export type CenarioId = keyof typeof CENARIOS;

export const PILARES = [
  { nome: 'Coworking', grupo: 'Receitas de cessão de espaços e coworking' },
  { nome: 'Educação', grupo: 'Receitas de educação e cursos' },
  { nome: 'Eventos corporativos e auditório', grupo: 'Receitas de eventos corporativos e cessão do auditório' },
  { nome: 'Clube e eventos', grupo: 'Receitas de clube e eventos' },
  { nome: 'Parcerias', grupo: 'Receitas de parcerias e serviços' },
];

export type TipoErro = 'sem-acesso' | 'token' | 'api-desativada' | 'outro';
export class ErroAcesso extends Error {
  tipo: TipoErro;
  link?: string;
  constructor(tipo: TipoErro, message: string, link?: string) {
    super(message);
    this.tipo = tipo;
    this.link = link;
  }
}

type Linha = (string | number | boolean | null)[];

async function lerPlanilha(token: string): Promise<Record<keyof typeof RANGES, Linha[]>> {
  const chaves = Object.keys(RANGES) as (keyof typeof RANGES)[];
  const params = new URLSearchParams({ valueRenderOption: 'UNFORMATTED_VALUE', dateTimeRenderOption: 'SERIAL_NUMBER' });
  chaves.forEach((k) => params.append('ranges', RANGES[k]));
  const resp = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${PLANILHA_ID}/values:batchGet?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!resp.ok) {
    const corpo = await resp.json().catch(() => ({}));
    const msg: string = corpo?.error?.message || `HTTP ${resp.status}`;
    if (resp.status === 401) throw new ErroAcesso('token', 'A sessão do Google expirou. Entre de novo.');
    if (resp.status === 403 && /has not been used|is disabled|SERVICE_DISABLED/i.test(JSON.stringify(corpo))) {
      const link = (msg.match(/https:\/\/console\.developers\.google\.com\S+/) || [])[0];
      throw new ErroAcesso('api-desativada', 'A API do Google Sheets ainda não está ativada no projeto Google do site.', link);
    }
    if (resp.status === 403 || resp.status === 404) throw new ErroAcesso('sem-acesso', 'Esta conta Google não tem acesso à planilha financeira do Instituto.');
    throw new ErroAcesso('outro', msg);
  }
  const json = await resp.json();
  const out = {} as Record<keyof typeof RANGES, Linha[]>;
  chaves.forEach((k, i) => { out[k] = (json.valueRanges?.[i]?.values as Linha[]) || []; });
  return out;
}

// ---------- utilidades ----------
const num = (v: unknown) => (typeof v === 'number' ? v : 0);
const txt = (v: unknown) => (v == null ? '' : String(v));
/** Data serial do Sheets (base 30/12/1899) → Date local. */
export const serialParaData = (s: number) => new Date(Math.round((s - 25569) * 86400000) + new Date().getTimezoneOffset() * 60000);
const chaveMes = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const rotuloMes = (chave: string) => `${MESES[Number(chave.slice(5, 7)) - 1]}/${chave.slice(2, 4)}`;
const proximoMes = (chave: string) => {
  const a = Number(chave.slice(0, 4)), m = Number(chave.slice(5, 7));
  return m === 12 ? `${a + 1}-01` : `${a}-${String(m + 1).padStart(2, '0')}`;
};
const r2 = (v: number) => Math.round(v * 100) / 100;

export interface Mes { chave: string; rotulo: string; receita: number; custos: number; resultado: number; capex: number; foraDre: number }
export interface MesPlano extends Mes {
  receitaPrevista: number; custosPrevistos: number; resultadoPrevisto: number; capexPrevisto: number;
  status: 'Fechado' | 'Parcial' | 'Futuro'; statusTexto: string;
}
export interface Dados {
  dataAte: Date;
  totalLancamentos: number;
  emRevisao: number;
  kpis: { receita: number; custos: number; resultado: number; aportes: number; capex: number; adiantamentos: number; variacaoBanco: number; ocupacaoPct: number; reembolsos: number };
  conciliacao: { fonte: number; planilha: number; diferencas: number[] };
  meses: Mes[];
  centros: { nome: string; valor: number }[];
  plano: MesPlano[];
  capital: { compromisso: number; caixaRealizado: number; bens: number; intelectual: number; futuro: number; participacao: number[] };
  pilares: { nome: string; valor: number; pct: number }[];
}

export async function carregarDados(token: string): Promise<Dados> {
  const r = await lerPlanilha(token);
  const n = r.ids.length;
  let dataMax = 0;
  const meses = new Map<string, Mes>();
  const centros = new Map<string, number>();
  const pilares = new Map<string, number>();
  const k = { receita: 0, custos: 0, aportes: 0, capex: 0, adiantamentos: 0, variacaoBanco: 0, ocupacao: 0, reembolsos: 0 };
  let total = 0, emRevisao = 0;

  for (let i = 0; i < n; i++) {
    const id = txt(r.ids[i]?.[0]);
    if (!/^VTH-\d+/.test(id)) continue;
    total++;
    const data = num(r.ids[i]?.[1]);
    const comp = num(r.ids[i]?.[2]) || data;
    const valor = num(r.valor[i]?.[0]);
    const grupo = txt(r.dre[i]?.[1]);
    const centro = txt(r.centro[i]?.[0]) || 'Outros';
    const natureza = txt(r.natureza[i]?.[0]);
    if (txt(r.status[i]?.[0]) === 'Revisar') emRevisao++;
    dataMax = Math.max(dataMax, data);
    k.variacaoBanco += valor;

    const chave = chaveMes(serialParaData(comp));
    const m = meses.get(chave) || { chave, rotulo: rotuloMes(chave), receita: 0, custos: 0, resultado: 0, capex: 0, foraDre: 0 };
    if (natureza === 'Receita operacional') {
      m.receita += valor; k.receita += valor;
      const pilar = PILARES.find((p) => p.grupo === grupo)?.nome;
      if (pilar) pilares.set(pilar, (pilares.get(pilar) || 0) + valor);
    } else if (natureza === 'OPEX') {
      m.custos -= valor; k.custos -= valor;
      centros.set(centro, (centros.get(centro) || 0) - valor);
      if (centro === 'Ocupação') k.ocupacao -= valor;
    } else if (natureza === 'CAPEX' || natureza === 'Ativo/caução') {
      m.capex -= valor; k.capex -= valor;
    } else {
      m.foraDre += valor;
      if (natureza === 'Aporte/financiamento') k.aportes += valor;
      if (natureza === 'Adiantamento de cliente') k.adiantamentos += valor;
      if (natureza === 'Reembolso/estorno') k.reembolsos += valor;
    }
    meses.set(chave, m);
  }
  if (!total) throw new ErroAcesso('outro', 'A planilha não retornou lançamentos.');

  const dataAte = serialParaData(dataMax);
  const mesAtual = chaveMes(dataAte);
  const ultimoDia = new Date(dataAte.getFullYear(), dataAte.getMonth() + 1, 0).getDate() === dataAte.getDate();

  // Série mensal contínua, do primeiro mês com movimento até o mês dos dados.
  const chaves = [...meses.keys()].sort();
  const serie: Mes[] = [];
  for (let c = chaves[0]; c <= mesAtual; c = proximoMes(c)) {
    const m = meses.get(c) || { chave: c, rotulo: rotuloMes(c), receita: 0, custos: 0, resultado: 0, capex: 0, foraDre: 0 };
    m.receita = r2(m.receita); m.custos = r2(m.custos); m.capex = r2(m.capex); m.resultado = r2(m.receita - m.custos);
    serie.push(m);
  }

  const status = (c: string): Pick<MesPlano, 'status' | 'statusTexto'> => {
    if (c < mesAtual || (c === mesAtual && ultimoDia)) return { status: 'Fechado', statusTexto: 'Fechado' };
    if (c === mesAtual) return { status: 'Parcial', statusTexto: `Parcial até ${String(dataAte.getDate()).padStart(2, '0')}/${String(dataAte.getMonth() + 1).padStart(2, '0')}` };
    return { status: 'Futuro', statusTexto: 'Futuro' };
  };

  const plano: MesPlano[] = r.plano
    .filter((l) => typeof l[0] === 'number')
    .map((l) => {
      const c = chaveMes(serialParaData(num(l[0])));
      const real = serie.find((s) => s.chave === c);
      const st = status(c);
      const temReal = st.status !== 'Futuro' && !!real;
      return {
        chave: c, rotulo: rotuloMes(c),
        receita: temReal ? real!.receita : NaN, custos: temReal ? real!.custos : NaN,
        resultado: temReal ? real!.resultado : NaN, capex: temReal ? real!.capex : NaN, foraDre: 0,
        receitaPrevista: num(l[1]), custosPrevistos: num(l[5]), resultadoPrevisto: num(l[9]), capexPrevisto: num(l[12]),
        ...st,
      };
    });

  const cap = r.capital[0] || [];
  const custos = r2(k.custos);
  return {
    dataAte, totalLancamentos: total, emRevisao,
    kpis: {
      receita: r2(k.receita), custos, resultado: r2(k.receita - k.custos), aportes: r2(k.aportes), capex: r2(k.capex),
      adiantamentos: r2(k.adiantamentos), variacaoBanco: r2(k.variacaoBanco), reembolsos: r2(k.reembolsos),
      ocupacaoPct: custos ? (k.ocupacao / custos) * 100 : 0,
    },
    conciliacao: {
      fonte: num(r.conciliacao[2]?.[0]), planilha: num(r.conciliacao[2]?.[1]),
      diferencas: r.conciliacao.map((l) => num(l?.[2])),
    },
    meses: serie,
    centros: [...centros.entries()].map(([nome, valor]) => ({ nome, valor: r2(valor) })).filter((c) => c.valor > 0).sort((a, b) => b.valor - a.valor),
    plano,
    capital: {
      compromisso: num(cap[0]), caixaRealizado: r2(k.aportes), bens: num(cap[2]), intelectual: num(cap[3]), futuro: num(cap[4]),
      participacao: r.participacao.map((l) => num(l?.[0]) * (num(l?.[0]) <= 1 ? 100 : 1)),
    },
    pilares: PILARES.map((p) => {
      const valor = r2(pilares.get(p.nome) || 0);
      return { nome: p.nome, valor, pct: k.receita ? (valor / k.receita) * 100 : 0 };
    }),
  };
}

/** Projeção por cenário sobre os meses do plano a partir do mês corrente (até 6 meses). */
export function projetar(d: Dados, id: CenarioId) {
  const f = CENARIOS[id];
  const horizonte = d.plano.filter((m) => m.status !== 'Fechado').slice(0, 6);
  let acumulado = 0;
  const meses = horizonte.map((m) => {
    const receita = r2(m.receitaPrevista * f.receita);
    const custos = r2(m.custosPrevistos * f.custos);
    const resultado = r2(receita - custos);
    acumulado = r2(acumulado + resultado);
    return { rotulo: m.rotulo, receita, custos, resultado, acumulado };
  });
  const receita = meses.reduce((s, m) => s + m.receita, 0);
  const custos = meses.reduce((s, m) => s + m.custos, 0);
  const receitaPlano = horizonte.reduce((s, m) => s + m.receitaPrevista, 0);
  const menorAcumulado = Math.min(0, ...meses.map((m) => m.acumulado));
  return {
    meses, receita: r2(receita), custos: r2(custos), resultado: r2(receita - custos),
    margem: receita ? ((receita - custos) / receita) * 100 : 0,
    necessidadeCaixa: r2(Math.abs(menorAcumulado)), desvioReceita: r2(receita - receitaPlano),
  };
}
