import { useState } from 'react';
import { Check } from 'lucide-react';
import api from '../services/api';
import { footerConfig } from '../config';
import { sendEvent, trackLead } from '../lib/leadAnalytics';

// O /leads exige nome; quando a pessoa não informa, o cadastro vai com este nome genérico.
const nomePadrao = 'Assinante da newsletter';

const campo = 'w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-teal/50';

/** "Receba novidades" do rodapé: grava em /leads (form_id newsletter) e mede só depois do sucesso. */
const NewsletterSignup = () => {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await api.post('/leads', {
        form_id: 'newsletter',
        name: nome.trim() || nomePadrao,
        email: email.trim(),
        type: 'newsletter',
        extra_fields: { nome_informado: nome.trim().length > 0 },
        source_url: window.location.href,
      });
      setStatus('sent');
      trackLead({ formId: 'newsletter' });
      sendEvent('sign_up', { method: 'newsletter', form_id: 'newsletter' });
    } catch (error) {
      console.error('Erro ao cadastrar na newsletter:', error);
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <p role="status" className="flex items-start gap-2 text-sm text-brand-teal">
        <Check className="w-4 h-4 mt-0.5 shrink-0" />
        {footerConfig.subscribeAlertMessage}
      </p>
    );
  }

  return (
    <form onSubmit={enviar} className="space-y-2" aria-label="Cadastro para receber novidades">
      <input
        type="text"
        aria-label="Seu nome (opcional)"
        placeholder="Seu nome (opcional)"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        className={campo}
      />
      <div className="flex gap-2">
        <input
          type="email"
          required
          aria-label="Seu e-mail"
          placeholder="seu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`${campo} flex-grow w-auto`}
        />
        <button
          type="submit"
          disabled={status === 'sending'}
          className="px-4 py-3 bg-brand-teal/20 text-brand-teal rounded-lg text-sm font-medium hover:bg-brand-teal/30 transition-colors disabled:opacity-50"
        >
          {status === 'sending' ? 'Enviando...' : footerConfig.newsletterButtonText}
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

export default NewsletterSignup;
