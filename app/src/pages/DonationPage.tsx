import { useState, useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Copy, Check, Heart, Shield, GraduationCap, Users, Lightbulb, CreditCard, QrCode, Building2, MessageCircle, Send } from 'lucide-react';
import SEO from '../components/SEO';
import TopNavigation from '../components/TopNavigation';
import Footer from '../sections/Footer';
import api from '../services/api';
import { siteConfig } from '../config';
import { parseProjeto, savePendingDonation, sendEvent, trackLead, type Projeto } from '../lib/leadAnalytics';
import { trackWhatsAppClick } from '../lib/whatsappAnalytics';

// Destinos possíveis da doação. "instituto" = onde for mais necessário.
const destinos: { id: Projeto; label: string }[] = [
  { id: 'instituto', label: 'Instituto (onde for mais necessário)' },
  { id: 'fiti', label: 'FITI' },
  { id: 'plano-sequencia', label: 'Plano Sequência' },
];

const nomeDoDestino = (id: Projeto) => destinos.find((d) => d.id === id)?.label ?? 'Instituto';

const empresasWhatsappLink = `${siteConfig.whatsappLink}?text=${encodeURIComponent('Olá! Quero falar sobre patrocínio e investimento social da minha empresa com o Instituto Vila Tech.')}`;

gsap.registerPlugin(ScrollTrigger);

export default function DonationPage() {
  const [searchParams] = useSearchParams();
  const { hash } = useLocation();
  const projetoInicial = parseProjeto(searchParams.get('projeto')) ?? 'instituto';
  const [projeto, setProjeto] = useState<Projeto>(projetoInicial);
  const [copied, setCopied] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card'>('pix');
  const [amount, setAmount] = useState<number>(50);
  // Doação avulsa é o padrão; a mensal continua disponível.
  const [isRecurring, setIsRecurring] = useState<boolean>(false);
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Formulário de empresas (patrocínio e investimento social)
  const [empresa, setEmpresa] = useState({ nome: '', empresa: '', email: '', telefone: '', projeto: projetoInicial as Projeto, mensagem: '' });
  const [empresaStatus, setEmpresaStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const handleEmpresaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmpresaStatus('sending');
    try {
      await api.post('/leads', {
        form_id: 'patrocinio_empresa',
        name: empresa.nome,
        email: empresa.email,
        phone: empresa.telefone,
        type: 'patrocinio',
        subtype: empresa.projeto,
        extra_fields: {
          empresa: empresa.empresa,
          projeto: empresa.projeto,
          mensagem: empresa.mensagem,
        },
        source_url: window.location.href,
      });
      setEmpresaStatus('sent');
      trackLead({ formId: 'patrocinio_empresa', projeto: empresa.projeto });
      sendEvent('patrocinio_lead', { form_id: 'patrocinio_empresa', projeto: empresa.projeto });
    } catch (error) {
      console.error('Erro ao enviar o formulário de empresas:', error);
      setEmpresaStatus('error');
    }
  };

  const handleStripeCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = { amount, isRecurring, donorName, donorEmail, projeto };
      let data: any;

      if (import.meta.env.DEV) {
        // Em desenvolvimento, usa o backend Express local via axios
        const response = await api.post('/stripe/create-checkout-session', payload);
        data = response.data;
      } else {
        // Em produção (Vercel), usa a Serverless Function diretamente
        const response = await fetch('/api/stripe/create-checkout-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        data = await response.json();
      }

      if (data.url) {
        // Início do checkout: registra valor e destino e guarda a doação para a página de sucesso.
        savePendingDonation({ value: amount, projeto, recorrente: isRecurring });
        sendEvent('begin_checkout', {
          value: amount,
          currency: 'BRL',
          projeto,
          recorrente: isRecurring,
          items: [{ item_id: `doacao-${projeto}`, item_name: `Doação - ${nomeDoDestino(projeto)}`, price: amount, quantity: 1 }],
        });
        const destino = data.url as string;
        setTimeout(() => { window.location.href = destino; }, 150);
        return;
      } else {
        alert('Erro ao iniciar pagamento: ' + (data.error || 'Desconhecido'));
      }
    } catch (err) {
      console.error(err);
      alert('Erro de conexão ao iniciar pagamento.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const pixKey = "58.473.428/0001-31";

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(pixKey);
    } catch {
      // Sem acesso à área de transferência: a chave continua visível e selecionável na tela.
    }
    setCopied(true);
    sendEvent('doacao_pix_copiado', { projeto });
    setTimeout(() => setCopied(false), 3000);
  };

  // Links como /doar?projeto=fiti#empresas levam direto à seção pedida.
  useEffect(() => {
    if (!hash) return;
    const timer = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 300);
    return () => clearTimeout(timer);
  }, [hash]);

  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.fade-up').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none none' }
          }
        );
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <div className="bg-[#f4f4f4] min-h-screen font-sans selection:bg-brand-teal selection:text-white flex flex-col">
      <SEO 
        title="Faça sua Doação | Instituto Vila Tech" 
        description="Apoie o Instituto Vila Tech e transforme o futuro de jovens em vulnerabilidade social através de educação e tecnologia." 
      />
      <TopNavigation />

      <main className="flex-grow pt-24">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-[#023B33] text-white pt-20 pb-24 md:pt-32 md:pb-32 px-6">
          <div className="absolute inset-0 opacity-10 bg-[url('/images/instituto/grafismos/grafis5.svg')] bg-repeat opacity-20 pointer-events-none" />
          <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-brand-teal rounded-full blur-[120px] opacity-20 -translate-x-1/2 -translate-y-1/2" />
          
          <div className="container mx-auto max-w-5xl relative z-10 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-brand-orange text-xs font-bold uppercase tracking-widest mb-8 fade-up">
              <Heart className="w-4 h-4" /> Transforme Vidas
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter leading-none mb-6 fade-up" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Doe para o <span className="text-brand-orange">Instituto Vila Tech</span>
            </h1>
            <p className="text-lg md:text-xl text-white/80 font-light max-w-2xl mx-auto leading-relaxed fade-up">
              O Instituto Cultural e Educacional Vila Tech é uma associação sem fins lucrativos. Sua doação viabiliza bolsas de estudo, infraestrutura e inclusão digital de jovens talentos em vulnerabilidade social na cidade de Itu, SP.
            </p>
          </div>
        </section>

        {/* Content Section */}
        <section className="py-16 md:py-24 px-6 -mt-10 relative z-20">
          <div className="container mx-auto max-w-6xl grid lg:grid-cols-2 gap-12 lg:gap-20">
            
            {/* Left Column: Impact & Transparency */}
            <div className="order-2 lg:order-1 fade-up">
              <h2 className="text-3xl font-black uppercase text-[#1d1d1b] mb-8" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                O Impacto da sua doação
              </h2>
              <div className="space-y-8">
                <div className="flex gap-4">
                  <div className="w-12 h-12 shrink-0 rounded-full bg-brand-teal/10 flex items-center justify-center text-brand-teal">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[#1d1d1b] mb-2 font-display uppercase tracking-tight">Bolsas de Estudo em IA e Tech</h3>
                    <p className="text-gray-600 font-light leading-relaxed">
                      Financiamos o acesso de jovens sem recursos a cursos de formação em inteligência artificial, programação e habilidades do futuro.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 shrink-0 rounded-full bg-brand-orange/10 flex items-center justify-center text-brand-orange">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[#1d1d1b] mb-2 font-display uppercase tracking-tight">Apoio a Empreendedores Locais</h3>
                    <p className="text-gray-600 font-light leading-relaxed">
                      Estruturamos programas de aceleração e mentorias para projetos que impactam positivamente a comunidade local e geram renda.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 shrink-0 rounded-full bg-[#864896]/10 flex items-center justify-center text-[#864896]">
                    <Lightbulb className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[#1d1d1b] mb-2 font-display uppercase tracking-tight">Manutenção do Hub de Inovação</h3>
                    <p className="text-gray-600 font-light leading-relaxed">
                      Sua contribuição ajuda a manter a infraestrutura de nosso espaço cultural e de coworking aberto para ações sociais, palestras gratuitas e exposições de arte.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-12 p-6 bg-white border border-gray-200 rounded-2xl flex items-start gap-4">
                <Shield className="w-6 h-6 text-brand-teal shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-[#1d1d1b] text-sm uppercase tracking-wider mb-2">Transparência e Prestação de Contas</h4>
                  <p className="text-gray-500 text-sm font-light">
                    O Instituto Vila Tech compromete-se a publicar relatórios anuais detalhando a alocação dos recursos arrecadados. Todos os fundos são revertidos integralmente para nossos projetos sociais e operacionais descritos em estatuto.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Donation Form UI */}
            <div className="order-1 lg:order-2">
              <div className="bg-white rounded-3xl p-8 shadow-2xl border border-gray-100 fade-up">
                <h3 className="text-2xl font-black uppercase text-[#1d1d1b] mb-6 text-center" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  Escolha como apoiar
                </h3>

                {/* Destino da doação */}
                <fieldset className="mb-6">
                  <legend className="text-sm font-bold text-[#1d1d1b] uppercase tracking-wider mb-3">Destino da doação</legend>
                  <div className="grid gap-2">
                    {destinos.map((d) => (
                      <label
                        key={d.id}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 cursor-pointer text-sm font-bold transition-all ${
                          projeto === d.id ? 'border-brand-teal bg-brand-teal/5 text-brand-teal' : 'border-gray-200 text-gray-500 hover:border-brand-teal/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="destino"
                          value={d.id}
                          checked={projeto === d.id}
                          onChange={() => setProjeto(d.id)}
                          className="accent-[#5dbeb5]"
                        />
                        {d.label}
                      </label>
                    ))}
                  </div>
                </fieldset>

                {/* Tabs */}
                <div className="flex p-1 bg-gray-100 rounded-xl mb-8">
                  <button
                    onClick={() => setPaymentMethod('pix')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${
                      paymentMethod === 'pix' ? 'bg-white text-brand-teal shadow' : 'text-gray-500 hover:text-[#1d1d1b]'
                    }`}
                  >
                    <QrCode className="w-4 h-4" /> PIX
                  </button>
                  <button
                    onClick={() => setPaymentMethod('card')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${
                      paymentMethod === 'card' ? 'bg-white text-brand-teal shadow' : 'text-gray-500 hover:text-[#1d1d1b]'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" /> Cartão
                  </button>
                </div>

                {/* PIX Flow */}
                {paymentMethod === 'pix' && (
                  <div className="animate-fade-in">
                    <p className="text-center text-gray-600 mb-6 font-light">
                      Faça sua doação de qualquer valor utilizando a chave PIX (CNPJ) abaixo. O valor cai diretamente na conta do Instituto.
                      {projeto !== 'instituto' && <> Para destinar ao {nomeDoDestino(projeto)}, escreva o nome do projeto na mensagem do Pix.</>}
                    </p>
                    
                    <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 mb-6 text-center relative overflow-hidden group">
                      <div className="absolute inset-0 bg-brand-teal/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <p className="text-xs uppercase tracking-wider text-brand-orange font-bold mb-3 relative z-10">Chave Pix (CNPJ)</p>
                      <p className="text-2xl font-mono font-bold select-all bg-white p-3 rounded-lg border border-gray-200 text-[#1d1d1b] relative z-10 shadow-inner">
                        {pixKey}
                      </p>
                      <p className="text-xs text-gray-400 mt-4 relative z-10">
                        Razão Social: Instituto Cultural e Educacional Vila Tech
                      </p>
                    </div>

                    <button
                      onClick={copyToClipboard}
                      className="w-full py-4 rounded-xl bg-brand-teal text-white font-bold uppercase tracking-wider text-sm hover:bg-[#1d1d1b] transition-colors flex items-center justify-center gap-2"
                    >
                      {copied ? (
                        <>
                          <Check className="w-5 h-5" /> Copiado!
                        </>
                      ) : (
                        <>
                          <Copy className="w-5 h-5" /> Copiar Chave Pix
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Card Flow (Stripe Checkout) */}
                {paymentMethod === 'card' && (
                  <form onSubmit={handleStripeCheckout} className="animate-fade-in space-y-6">
                    {/* Recurring Toggle */}
                    <div className="flex bg-gray-100 p-1 rounded-xl">
                      <button
                        type="button"
                        aria-pressed={!isRecurring}
                        onClick={() => setIsRecurring(false)}
                        className={`flex-1 py-2 text-sm font-bold uppercase rounded-lg transition-all ${
                          !isRecurring ? 'bg-white text-brand-teal shadow' : 'text-gray-500 hover:text-[#1d1d1b]'
                        }`}
                      >
                        Única
                      </button>
                      <button
                        type="button"
                        aria-pressed={isRecurring}
                        onClick={() => setIsRecurring(true)}
                        className={`flex-1 py-2 text-sm font-bold uppercase rounded-lg transition-all ${
                          isRecurring ? 'bg-white text-brand-teal shadow' : 'text-gray-500 hover:text-[#1d1d1b]'
                        }`}
                      >
                        Mensal
                      </button>
                    </div>

                    {/* Amount Selection */}
                    <div>
                      <p className="text-sm font-bold text-[#1d1d1b] uppercase tracking-wider mb-3">Valor da Doação</p>
                      <div className="grid grid-cols-3 gap-3 mb-3">
                        {[50, 100, 200].map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setAmount(val)}
                            className={`py-3 rounded-xl border-2 font-bold transition-all ${
                              amount === val
                                ? 'border-brand-teal bg-brand-teal/5 text-brand-teal'
                                : 'border-gray-200 text-gray-500 hover:border-brand-teal/50'
                            }`}
                          >
                            R$ {val}
                          </button>
                        ))}
                      </div>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">R$</span>
                        <input
                          type="number"
                          min="5"
                          value={amount || ''}
                          aria-label="Outro valor da doação em reais"
                          onChange={(e) => setAmount(Number(e.target.value))}
                          className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-brand-teal focus:ring-0 transition-colors font-bold text-gray-700 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          placeholder="Outro valor..."
                        />
                      </div>
                    </div>

                    {/* Personal Info */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Nome Completo</label>
                        <input
                          type="text"
                          required
                          value={donorName}
                          onChange={(e) => setDonorName(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-teal focus:ring-0 transition-colors text-[#1d1d1b]"
                          placeholder="Seu nome"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">E-mail</label>
                        <input
                          type="email"
                          required
                          value={donorEmail}
                          onChange={(e) => setDonorEmail(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-teal focus:ring-0 transition-colors text-[#1d1d1b]"
                          placeholder="seu@email.com"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting || amount < 5}
                      className="w-full py-4 rounded-xl bg-brand-orange text-white font-bold uppercase tracking-wider text-sm hover:bg-[#d88000] transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
                    >
                      {isSubmitting ? (
                        <span className="animate-pulse">Processando...</span>
                      ) : (
                        <>Continuar para Pagamento <CreditCard className="w-4 h-4" /></>
                      )}
                    </button>
                    <p className="text-[10px] text-gray-400 text-center flex items-center justify-center gap-1">
                      <Shield className="w-3 h-3" /> Pagamento seguro via Stripe
                    </p>
                  </form>
                )}

              </div>
              
              <p className="text-center text-sm text-gray-600 mt-6 max-w-sm mx-auto">
                É uma empresa? Veja <a href="#empresas" className="underline font-bold hover:text-brand-teal">patrocínio e investimento social</a>.
              </p>
              <p className="text-center text-xs text-gray-400 mt-3 max-w-sm mx-auto">
                Dúvidas sobre como apoiar? Entre em <Link to="/instituto#contato" className="underline hover:text-brand-teal">contato</Link> com nossa equipe.
              </p>
            </div>

          </div>
        </section>

        {/* Para empresas: patrocínio e investimento social */}
        <section id="empresas" className="scroll-mt-28 py-16 md:py-24 px-6 bg-[#023B33] text-white">
          <div className="container mx-auto max-w-6xl grid lg:grid-cols-2 gap-12 lg:gap-20">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-brand-orange text-xs font-bold uppercase tracking-widest mb-8">
                <Building2 className="w-4 h-4" /> Para empresas
              </div>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter leading-none mb-6" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Patrocínio e investimento social
              </h2>
              <p className="text-white/80 font-light leading-relaxed mb-8">
                Empresas podem apoiar o Instituto Cultural e Educacional Vila Tech e os projetos em fase de captação. Conte o que sua empresa procura e a equipe do Instituto retorna para conversar sobre as possibilidades.
              </p>
              <p className="text-white/80 font-light leading-relaxed mb-8">
                Contrapartidas e visibilidade para empresas são apresentadas em conversa com a equipe. O FITI e o Plano Sequência captam por apoio direto e serão inscritos em mecanismos públicos de incentivo à cultura (Lei Rouanet/PRONAC e ProAC ICMS).
              </p>
              <ul className="space-y-6 mb-10">
                <li>
                  <h3 className="font-bold uppercase tracking-tight mb-1">Instituto Vila Tech</h3>
                  <p className="text-white/70 font-light text-sm leading-relaxed">Bolsas de formação em tecnologia, equipamentos e infraestrutura para inclusão digital de jovens em Itu.</p>
                </li>
                <li>
                  <h3 className="font-bold uppercase tracking-tight mb-1"><Link to="/fiti" className="underline decoration-brand-orange underline-offset-4 hover:text-brand-orange">FITI</Link></h3>
                  <p className="text-white/70 font-light text-sm leading-relaxed">Festival de Inovação, Criatividade e Tecnologia de Itu: conteúdo, negócios e programação cultural distribuídos pela cidade.</p>
                </li>
                <li>
                  <h3 className="font-bold uppercase tracking-tight mb-1"><Link to="/plano-sequencia" className="underline decoration-brand-orange underline-offset-4 hover:text-brand-orange">Plano Sequência</Link></h3>
                  <p className="text-white/70 font-light text-sm leading-relaxed">Academia de cinema popular comunitário: trilha prática de formação audiovisual para jovens e adultos em situação de vulnerabilidade econômica.</p>
                </li>
              </ul>
              <a
                href={empresasWhatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick({ location: 'doar_empresas', destinationUrl: siteConfig.whatsappLink })}
                className="inline-flex items-center gap-2 px-6 py-4 rounded-xl bg-[#25D366] text-white font-bold uppercase tracking-wider text-sm hover:bg-[#20ba5a] transition-colors"
              >
                <MessageCircle className="w-5 h-5" /> Falar no WhatsApp
              </a>
            </div>

            <div className="bg-white text-[#1d1d1b] rounded-3xl p-8 shadow-2xl">
              {empresaStatus === 'sent' ? (
                <div className="text-center py-12" role="status">
                  <div className="w-16 h-16 bg-brand-teal/10 rounded-full flex items-center justify-center mx-auto mb-6 text-brand-teal">
                    <Check className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-black uppercase mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>Mensagem enviada!</h3>
                  <p className="text-gray-600 font-light">A equipe do Instituto vai entrar em contato com você.</p>
                </div>
              ) : (
                <form onSubmit={handleEmpresaSubmit} className="space-y-4">
                  <h3 className="text-xl font-black uppercase mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>Quero conversar com o Instituto</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="emp-nome" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Nome</label>
                      <input id="emp-nome" type="text" required value={empresa.nome} onChange={(e) => setEmpresa({ ...empresa, nome: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-teal focus:ring-0 transition-colors" />
                    </div>
                    <div>
                      <label htmlFor="emp-empresa" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Empresa</label>
                      <input id="emp-empresa" type="text" required value={empresa.empresa} onChange={(e) => setEmpresa({ ...empresa, empresa: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-teal focus:ring-0 transition-colors" />
                    </div>
                    <div>
                      <label htmlFor="emp-email" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">E-mail</label>
                      <input id="emp-email" type="email" required value={empresa.email} onChange={(e) => setEmpresa({ ...empresa, email: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-teal focus:ring-0 transition-colors" />
                    </div>
                    <div>
                      <label htmlFor="emp-telefone" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Telefone</label>
                      <input id="emp-telefone" type="tel" required value={empresa.telefone} onChange={(e) => setEmpresa({ ...empresa, telefone: e.target.value })} placeholder="(11) 00000-0000" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-teal focus:ring-0 transition-colors" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="emp-projeto" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Projeto de interesse</label>
                    <select id="emp-projeto" value={empresa.projeto} onChange={(e) => setEmpresa({ ...empresa, projeto: parseProjeto(e.target.value) ?? 'instituto' })} className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:border-brand-teal focus:ring-0 transition-colors">
                      {destinos.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="emp-mensagem" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Mensagem</label>
                    <textarea id="emp-mensagem" rows={4} value={empresa.mensagem} onChange={(e) => setEmpresa({ ...empresa, mensagem: e.target.value })} placeholder="Conte o que sua empresa procura" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-teal focus:ring-0 transition-colors resize-none" />
                  </div>
                  {empresaStatus === 'error' && (
                    <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-4">
                      Não conseguimos enviar agora. Tente de novo em instantes ou fale com a equipe pelo{' '}
                      <a href={empresasWhatsappLink} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick({ location: 'doar_empresas_erro', destinationUrl: siteConfig.whatsappLink })} className="underline font-bold">WhatsApp</a>.
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={empresaStatus === 'sending'}
                    className="w-full py-4 rounded-xl bg-brand-orange text-white font-bold uppercase tracking-wider text-sm hover:bg-[#d88000] transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
                  >
                    {empresaStatus === 'sending' ? <span className="animate-pulse">Enviando...</span> : <>Enviar <Send className="w-4 h-4" /></>}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
