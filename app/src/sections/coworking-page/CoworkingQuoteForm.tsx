import { useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { isQuoteConfirmation, trackQuoteConfirmation } from '../../lib/quoteAnalytics';

type CoworkingQuoteFormProps = {
  spaceType: string;
  onSpaceTypeChange: (spaceType: string) => void;
};

const CoworkingQuoteForm = ({ spaceType, onSpaceTypeChange }: CoworkingQuoteFormProps) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    capacity: '',
    period: '',
    message: ''
  });

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const inFlight = useRef(false);
  const submissionId = useRef<string | null>(null);
  const submissionPayload = useRef<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    submissionId.current = null;
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setStatus('submitting');
    
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const payload = {
        ...formData,
        spaceType,
        is_test: new URLSearchParams(window.location.search).get('vth_test') === '1',
      };
      // Reuse the ID only for an unchanged retry, including a type selected via a space CTA.
      const payloadKey = JSON.stringify(payload);
      if (submissionPayload.current !== payloadKey) {
        submissionId.current = null;
        submissionPayload.current = payloadKey;
      }
      submissionId.current ??= crypto.randomUUID();
      const response = await fetch(`${apiBase}/coworking/quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          submission_id: submissionId.current,
        }),
      });

      if (!response.ok) throw new Error('Erro ao enviar');

      // Legacy backend success remains usable; only explicit persistence confirmation is measured.
      const confirmation: unknown = await response.json().catch(() => null);
      if (isQuoteConfirmation(confirmation)) trackQuoteConfirmation(confirmation);
      submissionId.current = null;
      setStatus('success');
      setFormData({ name: '', email: '', phone: '', capacity: '', period: '', message: '' });
      onSpaceTypeChange('');
      setTimeout(() => setStatus('idle'), 4000);
    } catch {
      setStatus('idle');
      alert('Erro ao enviar a cotação. Tente novamente ou nos contacte diretamente.');
    } finally {
      inFlight.current = false;
    }
  };

  return (
    <section id="cotacao" className="py-24 bg-[#0a0a0a] relative z-10 overflow-hidden">
      {/* Decorative gradient (radial-gradient sem blur pesado para evitar flash preto no mobile) */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(55,138,221,0.18) 0%, transparent 70%)' }}
      />

      <div className="max-w-4xl mx-auto px-6 md:px-12 relative z-10">
        
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-syne font-bold text-white mb-4">Fazer Cotação</h2>
          <p className="text-gray-400 font-sans text-lg">
            Conte-nos um pouco sobre a sua necessidade e nossa equipe entrará em contato com a melhor solução.
          </p>
        </div>

        <div className="bg-void-black border border-white/10 rounded-3xl p-8 md:p-12 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Contato Básico */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="quote-name" className="block text-sm font-sans text-gray-400 mb-2">Nome Completo *</label>
                <input
                  id="quote-name"
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#378ADD] transition-colors"
                  placeholder="Seu nome"
                />
              </div>
              <div>
                <label htmlFor="quote-phone" className="block text-sm font-sans text-gray-400 mb-2">WhatsApp / Telefone *</label>
                <input
                  id="quote-phone"
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#378ADD] transition-colors"
                  placeholder="(00) 00000-0000"
                />
              </div>
            </div>

            <div>
              <label htmlFor="quote-email" className="block text-sm font-sans text-gray-400 mb-2">E-mail *</label>
              <input
                id="quote-email"
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#378ADD] transition-colors"
                placeholder="seu@email.com"
              />
            </div>

            {/* Necessidades do Espaço */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label htmlFor="quote-spaceType" className="block text-sm font-sans text-gray-400 mb-2">Tipo de Espaço</label>
                <select
                  id="quote-spaceType"
                  name="spaceType"
                  required
                  value={spaceType}
                  onChange={e => onSpaceTypeChange(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#378ADD] transition-colors appearance-none"
                >
                  <option value="" className="bg-void-black">Selecione...</option>
                  <option value="Estação de Trabalho" className="bg-void-black">Estação de Trabalho</option>
                  <option value="Sala de Reunião" className="bg-void-black">Sala de Reunião</option>
                  <option value="Auditório" className="bg-void-black">Auditório</option>
                  <option value="Estúdio Podcast" className="bg-void-black">Estúdio Podcast</option>
                  <option value="Endereço Fiscal" className="bg-void-black">Endereço Fiscal</option>
                </select>
              </div>
              <div>
                <label htmlFor="quote-capacity" className="block text-sm font-sans text-gray-400 mb-2">Capacidade (Pessoas)</label>
                <select
                  id="quote-capacity"
                  name="capacity"
                  required
                  value={formData.capacity}
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#378ADD] transition-colors appearance-none"
                >
                  <option value="" className="bg-void-black">Selecione...</option>
                  <option value="Apenas eu (1)" className="bg-void-black">Apenas eu (1)</option>
                  <option value="2 pessoas" className="bg-void-black">2 pessoas</option>
                  <option value="4 pessoas" className="bg-void-black">4 pessoas</option>
                  <option value="6 pessoas" className="bg-void-black">6 pessoas</option>
                  <option value="8 pessoas" className="bg-void-black">8 pessoas</option>
                  <option value="10 a 12 pessoas" className="bg-void-black">10 a 12 pessoas</option>
                  <option value="Mais de 12" className="bg-void-black">Mais de 12</option>
                </select>
              </div>
              <div>
                <label htmlFor="quote-period" className="block text-sm font-sans text-gray-400 mb-2">Período de Uso</label>
                <select
                  id="quote-period"
                  name="period"
                  required
                  value={formData.period}
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#378ADD] transition-colors appearance-none"
                >
                  <option value="" className="bg-void-black">Selecione...</option>
                  <option value="Horas Avulsas" className="bg-void-black">Horas Avulsas</option>
                  <option value="Por Período" className="bg-void-black">Por Período</option>
                  <option value="Diária (Day Pass)" className="bg-void-black">Diária (Day Pass)</option>
                  <option value="Pacote de Horas" className="bg-void-black">Pacote de Horas</option>
                  <option value="Mensal" className="bg-void-black">Mensal</option>
                  <option value="Semestral" className="bg-void-black">Semestral</option>
                  <option value="Anual" className="bg-void-black">Anual</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="quote-message" className="block text-sm font-sans text-gray-400 mb-2">Mensagem ou observação (opcional)</label>
              <textarea
                id="quote-message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={4}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#378ADD] transition-colors resize-none"
                placeholder="Detalhes adicionais sobre o que você precisa..."
              ></textarea>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full bg-[#378ADD] text-white font-syne font-bold text-sm uppercase tracking-widest rounded-lg py-4 hover:bg-white hover:text-[#378ADD] transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {status === 'submitting' ? (
                  <span className="animate-pulse">Enviando...</span>
                ) : status === 'success' ? (
                  <span>Solicitação Enviada!</span>
                ) : (
                  <>
                    Solicitar Cotação <Send size={18} />
                  </>
                )}
              </button>
            </div>
            
          </form>
          <p className="text-gray-400 font-sans text-sm leading-relaxed mt-5">
            * As atividades remuneradas do Vila Tech Hub contribuem para manter os projetos, a estrutura e as equipes do Instituto Cultural e Educacional Vila Tech.
          </p>
        </div>
      </div>
    </section>
  );
};

export default CoworkingQuoteForm;
