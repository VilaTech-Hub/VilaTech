import { useState } from 'react';
import { Check, CalendarClock, Building2, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { sendEvent, trackLead } from '../../lib/leadAnalytics';

/**
 * Diz, sem rodeio, o que a plataforma de educação oferece hoje e o que abre em 2027.
 * Existe porque a agenda pública está sem datas abertas: enquanto estiver assim,
 * os destinos reais são a turma in company e a lista de espera dos cursos online.
 */

const campo =
  'w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#e83a79]/60';

const ListaDeEspera = () => {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await api.post('/leads', {
        form_id: 'cursos_2027',
        name: nome.trim() || 'Interessado nos cursos online',
        email: email.trim(),
        type: 'newsletter',
        extra_fields: { nome_informado: nome.trim().length > 0, interesse: 'cursos_online_2027' },
        source_url: window.location.href,
      });
      setStatus('sent');
      trackLead({ formId: 'cursos_2027' });
      sendEvent('sign_up', { method: 'lista_espera', form_id: 'cursos_2027' });
    } catch (error) {
      console.error('Erro ao entrar na lista de espera:', error);
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <p role="status" className="flex items-start gap-2 text-sm text-[#e83a79]">
        <Check className="w-4 h-4 mt-0.5 shrink-0" />
        Pronto. Avisamos você assim que as turmas online abrirem.
      </p>
    );
  }

  return (
    <form onSubmit={enviar} className="space-y-2" aria-label="Lista de espera dos cursos online">
      <input
        type="text"
        aria-label="Seu nome (opcional)"
        placeholder="Seu nome (opcional)"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        className={campo}
      />
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="email"
          required
          aria-label="Seu e-mail"
          placeholder="seu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`${campo} sm:flex-grow sm:w-auto`}
        />
        <button
          type="submit"
          disabled={status === 'sending'}
          className="px-6 py-3 bg-[#e83a79] hover:bg-[#c42866] text-white rounded-lg text-xs font-bold uppercase tracking-widest font-syne transition-colors disabled:opacity-50 shrink-0"
        >
          {status === 'sending' ? 'Enviando...' : 'Avise-me'}
        </button>
      </div>
      {status === 'error' && (
        <p role="alert" className="text-xs text-red-300">
          Não conseguimos concluir seu cadastro agora. Tente de novo em instantes.
        </p>
      )}
    </form>
  );
};

const StatusCursos = () => (
  <section id="status" className="py-20 px-6 md:px-12 border-t border-white/5 bg-[#080808] scroll-mt-24">
    <div className="max-w-7xl mx-auto">
      <div className="reveal-section mb-12">
        <p className="text-xs text-[#e83a79] font-bold uppercase tracking-[0.3em] font-syne mb-3">
          Onde estamos agora
        </p>
        <h2 className="text-3xl md:text-5xl font-extrabold text-white font-syne leading-tight mb-4">
          O que já está no ar <span className="text-[#e83a79]">e o que vem em 2027</span>
        </h2>
        <p className="text-gray-400 text-base leading-relaxed max-w-2xl">
          As trilhas abaixo descrevem a formação que a Vila Tech desenvolve. Hoje elas são entregues
          em turmas fechadas, montadas com a empresa. A plataforma online, com inscrição aberta ao
          público, entra no ar em 2027.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Disponível hoje */}
        <div className="reveal-section bg-[#0f0f0f] border border-[#e83a79]/30 rounded-lg p-8 md:p-10 flex flex-col">
          <div className="flex items-center gap-3 mb-5">
            <Building2 className="w-5 h-5 text-[#e83a79] shrink-0" />
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#e83a79] font-syne">
              Disponível hoje
            </span>
          </div>
          <h3 className="text-2xl font-extrabold text-white font-syne mb-4">Turmas in company</h3>
          <p className="text-gray-400 text-sm leading-relaxed mb-6">
            Qualquer trilha desta página pode ser montada como turma fechada para a sua equipe:
            escolhemos os módulos, o formato (presencial no Vila Tech Hub, online ou na sua empresa)
            e a data junto com você. É assim que a formação acontece hoje.
          </p>
          <div className="mt-auto">
            <a
              href="#empresas"
              className="inline-flex items-center gap-2 bg-[#e83a79] hover:bg-[#c42866] text-white font-bold text-xs uppercase tracking-widest px-6 py-3.5 font-syne transition-all duration-300 hover:-translate-y-0.5"
            >
              Pedir proposta de turma
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Em 2027 */}
        <div className="reveal-section bg-[#0f0f0f] border border-white/10 rounded-lg p-8 md:p-10 flex flex-col">
          <div className="flex items-center gap-3 mb-5">
            <CalendarClock className="w-5 h-5 text-[#378ADD] shrink-0" />
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#378ADD] font-syne">
              Em 2027
            </span>
          </div>
          <h3 className="text-2xl font-extrabold text-white font-syne mb-4">Cursos online, por inscrição</h3>
          <p className="text-gray-400 text-sm leading-relaxed mb-6">
            As trilhas de IA, Gestão e Criatividade passam a ter turmas online com inscrição aberta.
            Ainda não há data de abertura nem inscrição disponível. Deixe seu e-mail e avisamos quando
            abrir — sem compromisso.
          </p>
          <div className="mt-auto">
            <ListaDeEspera />
          </div>
        </div>
      </div>

      <p className="reveal-section text-xs text-gray-600 mt-8">
        A <a href="/agenda" className="underline hover:text-gray-400">agenda de atividades</a> reúne
        palestras e encontros abertos do Hub. No momento ela está sem datas publicadas.
      </p>
    </div>
  </section>
);

export default StatusCursos;
