import { useState } from 'react';
import { ArrowRight, Building2, Check, MessageCircle } from 'lucide-react';
import api from '../../services/api';
import { trackLead } from '../../lib/leadAnalytics';
import { trackWhatsAppClick } from '../../lib/whatsappAnalytics';

// Mesmo contato de WhatsApp já usado na página de cursos.
const whatsappCursos = 'https://wa.me/5511993710652';

const trilhas = ['AcademIA (IA para negócios)', 'Escola de Gestão', 'Criatividade + Games', 'Ainda não sei'];

const campo = 'w-full bg-black/40 border border-white/10 px-4 py-3 text-white placeholder-white/30 focus:border-[#e83a79] focus:outline-none transition-colors';

/** Seção "Para empresas: turmas in company" da página /cursos (âncora #empresas). */
const InCompanySection = () => {
  const [form, setForm] = useState({ nome: '', empresa: '', email: '', telefone: '', trilha: '', participantes: '', mensagem: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await api.post('/leads', {
        form_id: 'cursos_in_company',
        name: form.nome,
        email: form.email,
        phone: form.telefone,
        type: 'cursos_in_company',
        subtype: form.trilha || undefined,
        extra_fields: {
          empresa: form.empresa,
          trilha: form.trilha,
          participantes: form.participantes,
          mensagem: form.mensagem,
        },
        source_url: window.location.href,
      });
      setStatus('sent');
      trackLead({ formId: 'cursos_in_company', interesse: form.trilha || 'nao_informado' });
    } catch (error) {
      console.error('Erro ao enviar o pedido de turma in company:', error);
      setStatus('error');
    }
  };

  return (
    <section id="empresas" className="scroll-mt-24 py-24 px-6 md:px-12 border-t border-white/5">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
        <div className="reveal-section">
          <p className="text-xs text-[#e83a79] font-bold uppercase tracking-[0.3em] font-syne mb-3 flex items-center gap-2">
            <Building2 className="w-4 h-4" /> Para empresas
          </p>
          <h2 className="text-3xl md:text-5xl font-extrabold text-white font-syne leading-tight mb-6">
            Turmas <span className="text-[#e83a79]">in company</span>
          </h2>
          <p className="text-gray-400 text-base leading-relaxed max-w-xl mb-6">
            Os três pilares da plataforma (AcademIA, Escola de Gestão e Criatividade + Games) também são oferecidos
            no formato In Company: treinamento customizado na sua empresa. Também há turmas presenciais no Vila Tech
            Hub e online.
          </p>
          <p className="text-gray-400 text-base leading-relaxed max-w-xl mb-10">
            Conte o tema, o número de participantes e o formato desejado. A equipe retorna com uma proposta.
          </p>
          <a
            href={whatsappCursos}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppClick({ location: 'courses_in_company', destinationUrl: whatsappCursos })}
            className="inline-flex items-center gap-2 border border-white/20 hover:border-[#e83a79] text-white hover:text-[#e83a79] font-bold text-sm uppercase tracking-widest px-8 py-4 font-syne transition-all duration-300"
          >
            <MessageCircle className="w-4 h-4" /> Falar no WhatsApp
          </a>
        </div>

        <div className="bg-[#111] border border-white/5 p-8">
          {status === 'sent' ? (
            <div className="text-center py-12" role="status">
              <Check className="w-10 h-10 text-[#e83a79] mx-auto mb-4" />
              <h3 className="text-2xl font-extrabold text-white font-syne mb-2">Pedido enviado!</h3>
              <p className="text-gray-400">A equipe vai entrar em contato para montar a proposta.</p>
            </div>
          ) : (
            <form onSubmit={enviar} className="space-y-4">
              <h3 className="text-xl font-extrabold text-white font-syne mb-2">Pedir proposta de turma in company</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <input aria-label="Nome" placeholder="Nome" required value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className={campo} />
                <input aria-label="Empresa" placeholder="Empresa" required value={form.empresa} onChange={(e) => setForm({ ...form, empresa: e.target.value })} className={campo} />
                <input aria-label="E-mail" type="email" placeholder="E-mail" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={campo} />
                <input aria-label="Telefone" type="tel" placeholder="Telefone" required value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} className={campo} />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <select aria-label="Trilha de interesse" value={form.trilha} onChange={(e) => setForm({ ...form, trilha: e.target.value })} className={campo}>
                  <option value="" className="bg-[#111]">Trilha de interesse</option>
                  {trilhas.map((t) => <option key={t} value={t} className="bg-[#111]">{t}</option>)}
                </select>
                <input aria-label="Número aproximado de participantes" type="number" min="1" placeholder="Nº de participantes" value={form.participantes} onChange={(e) => setForm({ ...form, participantes: e.target.value })} className={campo} />
              </div>
              <textarea aria-label="Mensagem" rows={3} placeholder="Tema, formato e período desejados" value={form.mensagem} onChange={(e) => setForm({ ...form, mensagem: e.target.value })} className={`${campo} resize-none`} />
              {status === 'error' && (
                <p role="alert" className="text-sm text-white/80 border border-[#e83a79]/60 bg-[#e83a79]/10 p-4">
                  Não conseguimos enviar agora. Tente de novo em instantes ou fale com a equipe pelo{' '}
                  <a href={whatsappCursos} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick({ location: 'courses_in_company_error', destinationUrl: whatsappCursos })} className="underline font-bold">WhatsApp</a>.
                </p>
              )}
              <button
                type="submit"
                disabled={status === 'sending'}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#e83a79] hover:bg-[#c42866] text-white font-bold text-sm uppercase tracking-widest px-8 py-4 font-syne transition-all duration-300 disabled:opacity-50"
              >
                {status === 'sending' ? 'Enviando...' : <>Pedir proposta <ArrowRight className="w-4 h-4" /></>}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default InCompanySection;
