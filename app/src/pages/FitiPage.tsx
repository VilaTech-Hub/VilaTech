import { useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SEO from '../components/SEO';
import TopNavigation from '../components/TopNavigation';
import Footer from '../sections/Footer';
import { trackCta } from '../lib/leadAnalytics';
import { trackWhatsAppClick } from '../lib/whatsappAnalytics';
import { siteConfig } from '../config';

const fitiWhatsappLink = `${siteConfig.whatsappLink}?text=${encodeURIComponent('Olá! Quero conversar sobre apoio ao FITI.')}`;

// Metas do projeto (documento oficial do FITI). São metas, não resultados.
const metasFestival = [
  { num: '4', label: 'dias' },
  { num: '8', label: 'espaços' },
  { num: '70', label: 'atividades' },
  { num: '6 mil', label: 'pessoas' },
  { num: '10', label: 'obras comissionadas' },
  { num: '40', label: 'rodadas de negócios' },
];

const metasAcesso = [
  { num: '80%', desc: 'da oferta cultural gratuita, no mínimo' },
  { num: '500', desc: 'vagas para estudantes e educadores' },
  { num: '12', desc: 'oficinas e masterclasses, com 240 vagas' },
  { num: 'Libras', desc: 'legenda e audiodescrição nas atividades' },
];

const formasApoioEmpresas = [
  'Patrocínio',
  'Expositores',
  'Ativações e experiências de marca',
  'Apoio em bens ou serviços',
  'Rodadas de negócios',
];

gsap.registerPlugin(ScrollTrigger);

export default function FitiPage() {
  const [activeTab, setActiveTab] = useState('human');

  useEffect(() => {
    window.scrollTo(0, 0);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.fade-up').forEach((el) => {
        gsap.fromTo(el,
          { opacity: 0, y: 30 },
          {
            opacity: 1, y: 0, duration: 1, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none none' }
          }
        );
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <div className="bg-[#11110f] text-[#f3f0e8] font-sans min-h-screen scroll-smooth">
      <SEO
        title="FITI — O futuro encontra lugar em Itu"
        description="FITI — Festival de Inovação, Criatividade e Tecnologia de Itu. Uma cidade-campus para ideias, negócios e cultura."
        image="https://www.vilatechub.com.br/images/fiti/bom-jesus-mapping.webp"
      />

      {/* Menu do site + atalhos internos da página (só em telas grandes) */}
      <TopNavigation variant="institute" />
      <nav aria-label="Seções do FITI" className="hidden lg:flex absolute top-28 right-[4vw] z-40 items-center gap-6 text-[#f3f0e8]">
        <a href="#visao" className="text-[0.78rem] uppercase tracking-[0.12em] font-bold hover:text-[#c8d400] transition-colors">Visão</a>
        <a href="#formato" className="text-[0.78rem] uppercase tracking-[0.12em] font-bold hover:text-[#c8d400] transition-colors">Formato</a>
        <a href="#cidade" className="text-[0.78rem] uppercase tracking-[0.12em] font-bold hover:text-[#c8d400] transition-colors">Cidade</a>
        <a href="#curadoria" className="text-[0.78rem] uppercase tracking-[0.12em] font-bold hover:text-[#c8d400] transition-colors">Curadoria</a>
        <a href="#parcerias" onClick={() => trackCta('fiti_cta', 'construir_o_fiti_menu', '#parcerias')} className="border border-current px-4 py-3 text-[0.78rem] text-center uppercase tracking-[0.12em] font-bold hover:bg-[#c8d400] hover:text-[#11110f] hover:border-[#c8d400] transition-colors">Construir o FITI</a>
      </nav>

      <main id="conteudo">
        {/* 01 / Hero */}
        <section id="inicio" className="relative min-h-[100svh] grid items-end overflow-hidden bg-[#11110f] text-[#f3f0e8] pt-[82px]">
          <div className="absolute inset-0 bg-[url('/images/fiti/bom-jesus-mapping.webp')] bg-[55%_center] bg-cover bg-no-repeat scale-[1.02] brightness-125"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#11110f]/50 via-[#11110f]/70 to-[#11110f]/10"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#11110f]/90 to-transparent h-1/2 bottom-0 top-auto"></div>
          <div className="absolute bottom-0 left-0 right-0 h-[10px] bg-gradient-to-r from-[#3fbdd8] via-[#c8d400] via-40% to-[#e83a79] via-60% to-[#f59d22]"></div>

          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 lg:px-[4vw] pb-[118px] flex flex-col items-center text-center">
            <h1 className="uppercase tracking-[0.18em] text-[0.73rem] md:text-[0.85rem] font-extrabold mb-6 fade-up">FITI · Festival de Inovação, Criatividade e Tecnologia de Itu</h1>

            <img src="/images/fiti/Fiti_Vazado_branco.png" alt="FITI" className="w-[800px] max-w-full fade-up object-contain opacity-90 hover:opacity-100 transition-opacity" />
            <img src="/images/fiti/texto_O-futuro.png" alt="O futuro encontra lugar em Itu" className="w-[800px] max-w-full fade-up object-contain opacity-90 hover:opacity-100 transition-opacity mt-4 mb-8" />

            <p className="max-w-[670px] text-[clamp(1.05rem,2vw,1.45rem)] leading-snug fade-up">Quatro dias para criatividade, tecnologia e negócios ocuparem a cidade — e transformarem patrimônio em plataforma.</p>
          </div>

        </section>

        {/* 02 / Formato */}
        <section id="visao" className="relative bg-[#f3f0e8] text-[#11110f] py-[clamp(6rem,11vw,11rem)] overflow-hidden">
          <div className="absolute inset-0 bg-[url('/images/fiti/Igreja2.jpg')] bg-center bg-cover bg-no-repeat opacity-50"></div>
          <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-[4vw] grid lg:grid-cols-[1fr_4fr] gap-8 lg:gap-[4vw]">
            <p className="uppercase tracking-[0.18em] text-[0.73rem] font-extrabold m-0">02 / Formato</p>
            <div>
              <h2 className="font-black uppercase tracking-tighter leading-[0.84] text-[clamp(3rem,14vw,8rem)] fade-up">Itu não será cenário.<br /><span className="text-[#e83a79]">Será interface.</span></h2>
              <p className="max-w-[900px] text-[clamp(1.35rem,2.7vw,2.3rem)] leading-tight mt-12 fade-up">O FITI nasce para aproximar quem decide, quem cria e quem transforma. Um festival distribuído por fábricas históricas, museus, hubs, praças, parques e mesas da cidade — com uma agenda única e uma experiência que começa na rua.</p>
              <div className="mt-16 py-5 border-y-2 border-[#11110f] flex gap-4 flex-wrap items-baseline uppercase font-bold text-[clamp(0.85rem,1.5vw,1.15rem)] fade-up">
                <span>Memória</span><b className="text-[#e83a79]">×</b><span>Imaginação</span><b className="text-[#e83a79]">×</b><span>Capital</span><b className="text-[#e83a79]">=</b><strong className="text-[#6b4494] font-bold">futuro praticável</strong>
              </div>
              <p className="mt-8 uppercase font-black tracking-tight text-[clamp(1.1rem,2vw,1.6rem)] fade-up">Cultura pública. Conexões que movem a cidade.</p>
            </div>
          </div>
        </section>

        {/* 03 / Arquitetura */}
        <section id="formato" className="bg-[#e83a79] text-[#11110f] py-[clamp(6rem,10vw,10rem)]">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-[4vw]">
            <p className="uppercase tracking-[0.18em] text-[0.73rem] font-extrabold mb-6">03 / Arquitetura da experiência</p>
            <h2 className="font-black uppercase tracking-tighter leading-[0.84] text-[clamp(3rem,14vw,8rem)] max-w-[12ch]">Três circuitos.<br />Um festival inteiro.</h2>

            <div className="mt-20 grid grid-cols-1 lg:grid-cols-3 border-2 border-[#11110f]">
              <article className="min-h-[360px] lg:min-h-[520px] p-8 flex flex-col border-b-2 lg:border-b-0 lg:border-r-2 border-[#11110f] fade-up">
                <p className="uppercase tracking-[0.16em] text-[0.7rem] font-extrabold">01 / Conteúdo</p>
                <h3 className="my-auto font-black uppercase tracking-tighter leading-[0.82] text-[clamp(3rem,5vw,5.4rem)]">FITI<br />Conversa</h3>
                <span className="max-w-[28rem]">Keynotes, painéis, masterclasses e encontros editoriais para líderes e criadores.</span>
              </article>
              <article className="min-h-[360px] lg:min-h-[520px] p-8 flex flex-col border-b-2 lg:border-b-0 lg:border-r-2 border-[#11110f] bg-[#11110f] text-[#f3f0e8] fade-up">
                <p className="uppercase tracking-[0.16em] text-[0.7rem] font-extrabold">02 / Cidade</p>
                <h3 className="my-auto font-black uppercase tracking-tighter leading-[0.82] text-[clamp(3rem,5vw,5.4rem)]">FITI<br />Viva</h3>
                <span className="max-w-[28rem]">Arte, música, cinema, gastronomia e experiências gratuitas ou acessíveis.</span>
              </article>
              <article className="min-h-[360px] lg:min-h-[520px] p-8 flex flex-col bg-[#f59d22] fade-up">
                <p className="uppercase tracking-[0.16em] text-[0.7rem] font-extrabold">03 / Mercado</p>
                <h3 className="my-auto font-black uppercase tracking-tighter leading-[0.82] text-[clamp(3rem,5vw,5.4rem)]">FITI<br />Negócios</h3>
                <span className="max-w-[28rem]">Rodadas, pitch sessions, mentorias e conexões entre empresas, startups e capital.</span>
              </article>
            </div>
          </div>
        </section>

        {/* 04 / Pilares Editoriais */}
        <section className="bg-[#f3f0e8] text-[#11110f] py-[clamp(6rem,10vw,10rem)]">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-[4vw]">
            <div className="grid lg:grid-cols-[1.65fr_0.7fr] gap-8 lg:gap-[8vw] items-end mb-[clamp(3rem,7vw,6rem)]">
              <div>
                <p className="uppercase tracking-[0.18em] text-[0.73rem] font-extrabold mb-6">04 / Pilares editoriais</p>
                <h2 className="font-black uppercase tracking-tighter leading-[0.84] text-[clamp(3rem,14vw,6.8rem)]">Conexão de<br />mentes inovadoras.</h2>
              </div>
              <p className="text-[1.1rem] max-w-[34rem] leading-relaxed">O diferencial está nas intersecções: saúde encontra dados; arquitetura encontra clima; cinema encontra IA; gastronomia encontra bioeconomia.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 border-t-2 border-[#11110f]">
              <button onClick={() => setActiveTab('human')} className={`text-left p-6 lg:p-6 border-b-2 lg:border-b-2 border-[#11110f] font-extrabold text-[clamp(1rem,1.5vw,1.35rem)] transition-colors ${activeTab === 'human' ? 'bg-[#11110f] text-[#f3f0e8]' : 'bg-transparent text-[#11110f] md:border-r border-[#11110f]/20 hover:bg-[#11110f]/5'}`}>
                <span className="block mb-4 text-[0.7rem] tracking-[0.18em] font-normal">01</span> Ser Humano
              </button>
              <button onClick={() => setActiveTab('creative')} className={`text-left p-6 lg:p-6 border-b-2 lg:border-b-2 border-[#11110f] font-extrabold text-[clamp(1rem,1.5vw,1.35rem)] transition-colors ${activeTab === 'creative' ? 'bg-[#11110f] text-[#f3f0e8]' : 'bg-transparent text-[#11110f] md:border-r border-[#11110f]/20 hover:bg-[#11110f]/5'}`}>
                <span className="block mb-4 text-[0.7rem] tracking-[0.18em] font-normal">02</span> Economia Criativa
              </button>
              <button onClick={() => setActiveTab('tech')} className={`text-left p-6 lg:p-6 border-b-2 lg:border-b-2 border-[#11110f] font-extrabold text-[clamp(1rem,1.5vw,1.35rem)] transition-colors ${activeTab === 'tech' ? 'bg-[#11110f] text-[#f3f0e8]' : 'bg-transparent text-[#11110f] hover:bg-[#11110f]/5'}`}>
                <span className="block mb-4 text-[0.7rem] tracking-[0.18em] font-normal">03</span> Techs & IA
              </button>
            </div>

            <div className="mt-8 fade-up min-h-[420px]">
              {activeTab === 'human' && (
                <article className="grid lg:grid-cols-[1.5fr_1fr] gap-8 lg:gap-[8vw] py-12 lg:py-16">
                  <div>
                    <p className="uppercase tracking-[0.14em] text-[0.7rem] font-extrabold">Viver melhor é uma agenda de inovação.</p>
                    <h3 className="font-black uppercase tracking-tighter leading-[0.9] text-[clamp(2.7rem,5.5vw,5.8rem)] max-w-[13ch] mt-5">DO BEM-ESTAR INDIVIDUAL AO FUTURO COLETIVO.</h3>
                  </div>
                  <ul className="self-end lg:text-right w-full">
                    {['Educação', 'Saúde & wellness', 'Cidades inteligentes', 'Saúde no trabalho', 'Sustentabilidade & bioeconomia'].map((item, i) => (
                      <li key={i} className="py-3 border-b border-black/10 text-[1.15rem]">{item}</li>
                    ))}
                  </ul>
                </article>
              )}
              {activeTab === 'creative' && (
                <article className="grid lg:grid-cols-[1.5fr_1fr] gap-8 lg:gap-[8vw] py-12 lg:py-16">
                  <div>
                    <p className="uppercase tracking-[0.14em] text-[0.7rem] font-extrabold">Criatividade também é infraestrutura econômica.</p>
                    <h3 className="font-black uppercase tracking-tighter leading-[0.9] text-[clamp(2.7rem,5.5vw,5.8rem)] max-w-[13ch] mt-5">Ideias autorais que movem repertório, desejo e renda.</h3>
                  </div>
                  <ul className="self-end lg:text-right w-full">
                    {['Design & publicidade', 'Cinema & audiovisual', 'Arquitetura', 'Música, literatura & artes', 'Gastronomia'].map((item, i) => (
                      <li key={i} className="py-3 border-b border-black/10 text-[1.15rem]">{item}</li>
                    ))}
                  </ul>
                </article>
              )}
              {activeTab === 'tech' && (
                <article className="grid lg:grid-cols-[1.5fr_1fr] gap-8 lg:gap-[8vw] py-12 lg:py-16">
                  <div>
                    <p className="uppercase tracking-[0.14em] text-[0.7rem] font-extrabold">Tecnologia ganha sentido quando resolve o real.</p>
                    <h3 className="font-black uppercase tracking-tighter leading-[0.9] text-[clamp(2.7rem,5.5vw,5.8rem)] max-w-[13ch] mt-5">Capital, inteligência e novos produtos em circulação.</h3>
                  </div>
                  <ul className="self-end lg:text-right w-full">
                    {['Tecnologia & negócios', 'Startups', 'Inovação digital', 'Inteligência artificial', 'Gaming'].map((item, i) => (
                      <li key={i} className="py-3 border-b border-black/10 text-[1.15rem]">{item}</li>
                    ))}
                  </ul>
                </article>
              )}
            </div>
          </div>
        </section>

        {/* 05 / Cidade */}
        <section id="cidade" className="bg-[#11110f] text-[#f3f0e8] pt-[clamp(6rem,10vw,10rem)] pb-12">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-[4vw] grid lg:grid-cols-[1.65fr_0.7fr] gap-8 lg:gap-[8vw] items-end mb-[clamp(3rem,7vw,6rem)]">
            <div className="min-w-0">
              <p className="uppercase tracking-[0.18em] text-[0.73rem] font-extrabold mb-6">05 / Itu como cidade-campus</p>
              <h2 className="font-black uppercase tracking-tighter leading-[0.88] text-[clamp(1.85rem,8.5vw,5.5rem)] max-w-[16ch] break-words">Uma cidade em movimento: Vários endereços, uma programação integrada</h2>
            </div>
            <p className="text-[1.1rem] max-w-[34rem] leading-relaxed">Cada espaço uma vocação.
              O público cruza a cidade, formata sua agenda,
              e segue atrás de encontros e descobertas.</p>
          </div>

          <div className="w-full lg:max-w-[1600px] mx-auto">
            {[
              { img: 'bom-jesus-mapping.webp', label: 'Centro histórico · abertura', title: 'Itu em Luz', desc: 'Video mapping transforma a memória arquitetônica em narrativa de futuro.' },
              { img: 'varvito-orquestra.webp', label: 'Parque do Varvito · música', title: 'Sinfonia das Camadas', desc: 'Orquestra e paisagem geológica em um concerto que une música clássica e tecnologia.', className: 'brightness-[1.4]', objectPos: 'center 100%' },
              { img: 'fama-imersiva.webp', label: 'FAMA Museu · arte & cinema', title: 'FAMA Imersiva', desc: 'Instalações, arte generativa e uma mostra audiovisual expandida noite adentro.', className: 'brightness-[1.3]' },
              { img: 'fabrica-design.webp', label: 'Fábrica São Luiz · design', title: 'Futuros que se Fabricam', desc: 'Arquitetura, design e economia criativa em diálogo com o patrimônio industrial.' },
              { img: 'praca-carmo.webp', label: 'Praças & gastronomia · cidade', title: 'Praça em Movimento', desc: 'Shows, feira criativa, experiências de marca e uma rota gastronômica conectam o festival à vida cotidiana.' },
            ].map((story, i) => (
              <article key={i} className="relative min-h-[72svh] lg:min-h-[82svh] overflow-hidden grid items-end mb-4 group">
                <img src={`/images/fiti/${story.img}`} alt={story.title} className={`absolute inset-0 w-full h-full object-cover opacity-100 scale-[1.01] transition-transform duration-[1.2s] group-hover:scale-[1.06] ${story.className || ''}`} style={{ objectPosition: (story as any).objectPos || 'center' }} />
                <div className="absolute inset-0 bg-gradient-to-t from-[#11110f]/95 via-[#11110f]/40 to-transparent h-[70%] bottom-0 top-auto"></div>
                <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 lg:px-[4vw] py-20 grid md:grid-cols-[1fr_1.7fr_1fr] gap-4 lg:gap-[4vw] items-end fade-up">
                  <p className="uppercase tracking-[0.16em] text-[0.68rem] font-extrabold">{story.label}</p>
                  <h3 className="m-0 font-black uppercase tracking-tighter leading-[0.84] text-[clamp(3rem,6vw,7rem)]">{story.title}</h3>
                  <span className="text-[1rem] md:col-start-2 lg:col-start-3">{story.desc}</span>
                </div>
              </article>
            ))}
          </div>
          <p className="max-w-[1440px] mx-auto px-6 lg:px-[4vw] mt-8 text-white/60 text-[0.72rem]">Imagens conceituais produzidas a partir de registros reais dos espaços de Itu. Programação e autorias em desenvolvimento.</p>
        </section>

        {/* 06 / MVP */}
        <section className="bg-[#c8d400] text-[#11110f] py-[clamp(5rem,8vw,8rem)]">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-[4vw]">
            <p className="uppercase tracking-[0.18em] text-[0.73rem] font-extrabold mb-6">06 / Ritmo do festival · quinta a domingo</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t-2 border-[#11110f]">
              {[
                { day: 'QUI', title: 'Abrir', desc: 'Abertura, líderes, futuro humano e a cidade como plataforma.' },
                { day: 'SEX', title: 'Conectar', desc: 'IA, negócios, startups, investidores e inteligência aplicada.' },
                { day: 'SÁB', title: 'Ocupar', desc: 'Economia criativa, cinema, design, música, arte e gastronomia.' },
                { day: 'DOM', title: 'Celebrar', desc: 'Programação popular, famílias, experiências públicas e grande encerramento.' },
              ].map((item, i) => (
                <article key={i} className={`p-8 lg:px-6 lg:py-8 border-b md:border-b border-[#11110f]/35 fade-up ${i % 2 === 0 ? 'md:border-r' : ''} ${i !== 3 ? 'lg:border-r' : ''}`}>
                  <span className="block font-black tracking-tighter text-[clamp(2.8rem,5vw,5rem)] leading-none">{item.day}</span>
                  <h3 className="mt-10 mb-2 text-[1.2rem] font-bold">{item.title}</h3>
                  <p className="text-[1rem] leading-relaxed opacity-80">{item.desc}</p>
                </article>
              ))}
            </div>

            <p className="uppercase tracking-[0.18em] text-[0.73rem] font-extrabold mt-16 mb-6">Metas do festival</p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 border-t-2 border-[#11110f]">
              {metasFestival.map((meta) => (
                <div key={meta.label} className="py-6 pr-4 border-b border-[#11110f]/35 fade-up">
                  <span className="block font-black tracking-tighter text-[clamp(2.2rem,4vw,3.6rem)] leading-none">{meta.num}</span>
                  <span className="block mt-2 text-[0.95rem] font-bold">{meta.label}</span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[0.8rem] opacity-70">Metas de planejamento do projeto.</p>
          </div>
        </section>

        {/* Acesso e formação */}
        <section id="acesso" className="bg-[#11110f] text-[#f3f0e8] py-[clamp(6rem,10vw,10rem)]">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-[4vw]">
            <div className="grid lg:grid-cols-[1.65fr_0.7fr] gap-8 lg:gap-[8vw] items-end mb-[clamp(3rem,7vw,6rem)]">
              <div className="min-w-0">
                <p className="uppercase tracking-[0.18em] text-[0.73rem] font-extrabold mb-6">Acesso e formação · metas</p>
                <h2 className="font-black uppercase tracking-tighter leading-[0.88] text-[clamp(1.85rem,8.5vw,5.5rem)] break-words">Acesso não é contrapartida lateral. <span className="text-[#c8d400]">É desenho central.</span></h2>
              </div>
              <p className="text-[1.1rem] max-w-[34rem] leading-relaxed">O festival deixa capacidade, não apenas lembrança.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-white/35">
              {metasAcesso.map((meta) => (
                <article key={meta.num} className="py-8 pr-6 border-b border-white/25 fade-up">
                  <span className="block font-black tracking-tighter text-[clamp(2.4rem,4.5vw,4.2rem)] leading-none text-[#c8d400]">{meta.num}</span>
                  <p className="mt-4 text-[1rem] leading-relaxed">{meta.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 07 / Curadoria */}
        <section id="curadoria" className="bg-[#f3f0e8] text-[#11110f] py-[clamp(6rem,10vw,10rem)]">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-[4vw]">
            <div className="grid lg:grid-cols-[1.65fr_0.7fr] gap-8 lg:gap-[8vw] items-end mb-[clamp(3rem,7vw,6rem)]">
              <div>
                <p className="uppercase tracking-[0.18em] text-[0.73rem] font-extrabold mb-6">07 / Mapa curatorial</p>
                <h2 className="font-black uppercase tracking-tighter leading-[0.84] text-[clamp(3rem,14vw,6.8rem)]">Vozes que impactam<br />mentes e mercados.</h2>
              </div>
              <p className="text-[1.1rem] max-w-[34rem] leading-relaxed">Uma curadoria que combina alcance, consistência, presença contemporânea e capacidade de criar conversa depois do palco.</p>
            </div>

            <p className="inline-block bg-[#11110f] text-[#f3f0e8] px-4 py-2 mb-6 uppercase tracking-[0.12em] text-[0.68rem] font-extrabold">Nomes em prospecção · sujeitos a convite, agenda e confirmação</p>

            <div className="grid grid-cols-1 lg:grid-cols-3 border-2 border-[#11110f] border-b-0 lg:border-b-2">
              <article className="min-h-[360px] lg:min-h-[430px] p-8 flex flex-col border-b-2 lg:border-b-0 lg:border-r-2 border-[#11110f] bg-[#c8d400] fade-up">
                <p className="uppercase tracking-[0.13em] text-[0.7rem] font-extrabold">Estrela · Ser Humano</p>
                <h3 className="my-auto font-black uppercase tracking-tighter leading-[0.82] text-[clamp(3.1rem,5vw,5.2rem)]">Ailton<br />Krenak</h3>
                <span>Pensamento, território e futuros possíveis.</span>
              </article>
              <article className="min-h-[360px] lg:min-h-[430px] p-8 flex flex-col border-b-2 lg:border-b-0 lg:border-r-2 border-[#11110f] bg-[#f59d22] fade-up">
                <p className="uppercase tracking-[0.13em] text-[0.7rem] font-extrabold">Estrela · Economia Criativa</p>
                <h3 className="my-auto font-black uppercase tracking-tighter leading-[0.82] text-[clamp(3.1rem,5vw,5.2rem)]">Fernando<br />Meirelles</h3>
                <span>Cinema brasileiro com circulação global.</span>
              </article>
              <article className="min-h-[360px] lg:min-h-[430px] p-8 flex flex-col bg-[#3fbdd8] fade-up">
                <p className="uppercase tracking-[0.13em] text-[0.7rem] font-extrabold">Estrela · Techs & IA · China</p>
                <h3 className="my-auto font-black uppercase tracking-tighter leading-[0.82] text-[clamp(3.1rem,5vw,5.2rem)]">Kai-Fu<br />Lee</h3>
                <span>IA, empreendedorismo e a ponte China–mundo.</span>
              </article>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 border-x-2 border-b-2 border-[#11110f]">
              {[
                { label: 'Brasil · negócios & tecnologia', name: 'Fabrício Bloisi', desc: 'Prosus · ecossistemas digitais' },
                { label: 'América do Sul · empreendedorismo', name: 'David Vélez', desc: 'Nubank · ruptura em escala continental' },
                { label: 'Brasil · gastronomia', name: 'Janaína Torres', desc: 'Cozinha, impacto social e acesso' }
              ].map((guest, i) => (
                <div key={i} className={`p-8 lg:p-8 ${i < 2 ? 'border-b md:border-b-0 md:border-r border-[#11110f]' : ''}`}>
                  <p className="uppercase tracking-[0.12em] text-[0.65rem] font-extrabold">{guest.label}</p>
                  <h3 className="mt-8 mb-2 text-[1.5rem] font-black">{guest.name}</h3>
                  <span>{guest.desc}</span>
                </div>
              ))}
            </div>

            <div className="mt-16 pt-6 border-t-2 border-[#11110f] fade-up">
              <p className="uppercase tracking-[0.12em] text-[0.65rem] font-extrabold mb-4">Nomes de impacto regional e nacional convidados</p>
              <ul className="flex flex-wrap gap-3 text-[1rem]">
                {['Kobra', 'Guilherme Kramer', 'Marco Amaro', 'Gustavo Borges', 'Henry Zilbertein', 'João Olivério', 'Ricardo Bellino', 'Ricardo Amorim', 'Rodrigo Helcer', 'João Tabosa'].map((name, i) => {
                  const colors = ['bg-[#c8d400]', 'bg-[#f59d22]', 'bg-[#3fbdd8]', 'bg-[#e83a79]', 'bg-[#6b4494]'];
                  const bgColor = colors[i % colors.length];
                  return (
                    <li key={i} className={`border border-[#11110f] px-4 py-3 font-bold ${bgColor} text-white`}>{name}</li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        {/* 08 / Marcas & Parcerias */}
        <section id="parcerias" className="bg-[#11110f] text-[#f3f0e8] py-[clamp(6rem,10vw,10rem)]">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-[4vw]">
            <div className="grid lg:grid-cols-[1.65fr_0.7fr] gap-8 lg:gap-[8vw] items-end mb-[clamp(3rem,7vw,6rem)]">
              <div className="min-w-0">
                <p className="uppercase tracking-[0.18em] text-[0.73rem] font-extrabold mb-6">08 / Proposta para marcas</p>
                <h2 className="font-black uppercase tracking-tighter leading-[0.88] text-[clamp(1.85rem,8.5vw,6.8rem)] break-words">Muito além de exposição de marca:<br />Engajamento real.</h2>
              </div>
              <p className="text-[1.1rem] max-w-[34rem] leading-relaxed">O FITI abre territórios para reputação, relacionamento, conteúdo, dados de impacto e experiências que as pessoas escolhem viver.</p>
            </div>

            <div className="border-t border-white/35 fade-up">
              {[
                { num: '01', title: 'Acesso', desc: 'Tomadores de decisão, capital, talentos e comunidades criativas no mesmo ecossistema.' },
                { num: '02', title: 'Experiência', desc: 'Ativações contextuais que participam da programação e respeitam a cidade.' },
                { num: '03', title: 'Conteúdo', desc: 'Propriedades editoriais antes, durante e depois do encontro presencial.' },
                { num: '04', title: 'Impacto', desc: 'Indicadores culturais, econômicos, ambientais e de acesso acompanhados desde a primeira edição.' }
              ].map((val, i) => (
                <article key={i} className="grid grid-cols-[0.25fr_1fr] md:grid-cols-[0.25fr_0.7fr_1.5fr] gap-4 md:gap-8 items-center py-6 border-b border-white/25">
                  <span className="text-[#c8d400] text-[0.7rem] tracking-[0.15em] font-extrabold">{val.num}</span>
                  <h3 className="font-black uppercase text-[clamp(1.8rem,3vw,3.3rem)] m-0">{val.title}</h3>
                  <p className="m-0 col-span-2 md:col-span-1">{val.desc}</p>
                </article>
              ))}
            </div>

            <div className="mt-12 flex flex-wrap gap-4 fade-up">
              <a href="/doar?projeto=fiti#empresas" onClick={() => trackCta('fiti_cta', 'marca_parceira_propostas', '/doar#empresas')} className="inline-flex min-h-[52px] items-center justify-center px-6 py-3 uppercase tracking-[0.1em] text-[0.75rem] font-black border border-transparent transition-all hover:-translate-y-0.5 bg-[#c8d400] text-[#11110f] hover:bg-white">
                Seja marca parceira do FITI ↗
              </a>
            </div>

            <div className="mt-28 grid lg:grid-cols-[0.9fr_1.6fr] gap-[6vw] pt-8 border-t-2 border-[#c8d400] fade-up">
              <div>
                <p className="uppercase tracking-[0.18em] text-[0.73rem] font-extrabold mb-6">Motor econômico</p>
                <h3 className="font-black uppercase tracking-tighter leading-[0.86] text-[clamp(2.7rem,5vw,5.4rem)]">Valor circula<br />antes, durante<br />e depois.</h3>
              </div>
              <ul className="m-0 p-0">
                {[
                  { num: '01', title: 'Patrocínio', desc: 'Cotas, naming de experiências e entregas editoriais.' },
                  { num: '02', title: 'Credenciais', desc: 'Jornadas profissionais, executivas e por dia.' },
                  { num: '03', title: 'Mercado', desc: 'Startups, exposição, rodadas e hospitalidade B2B.' },
                  { num: '04', title: 'Conteúdo', desc: 'Licenciamento, mídia, propriedades digitais e pós-evento.' },
                  { num: '05', title: 'Cidade', desc: 'Gastronomia, varejo criativo, turismo e serviços parceiros.' }
                ].map((item, i) => (
                  <li key={i} className="grid grid-cols-1 sm:grid-cols-[0.18fr_0.6fr_1fr] gap-2 sm:gap-4 py-5 border-b border-white/25 items-baseline">
                    <span className="text-[#c8d400] text-[0.68rem] tracking-[0.13em] font-extrabold">{item.num}</span>
                    <strong className="text-[1.15rem] font-bold break-words">{item.title}</strong>
                    <small className="text-white/70 text-[1rem] break-words">{item.desc}</small>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>



        {/* Como apoiar o FITI */}
        <section id="apoiar" className="bg-[#e83a79] text-[#11110f] py-[clamp(6rem,10vw,10rem)]">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-[4vw]">
            <p className="uppercase tracking-[0.18em] text-[0.73rem] font-extrabold mb-6">Como apoiar o FITI</p>
            <h2 className="font-black uppercase tracking-tighter leading-[0.84] text-[clamp(2.6rem,9vw,6.8rem)] max-w-[14ch]">A marca integra.<br /><span className="text-[#f3f0e8]">A contabilidade separa.</span></h2>

            <div className="mt-16 grid grid-cols-1 lg:grid-cols-2 border-2 border-[#11110f]">
              <article className="p-8 flex flex-col border-b-2 lg:border-b-0 lg:border-r-2 border-[#11110f] fade-up">
                <p className="uppercase tracking-[0.16em] text-[0.7rem] font-extrabold">Pessoa física</p>
                <h3 className="mt-6 mb-4 font-black uppercase tracking-tighter text-[clamp(1.8rem,3vw,3rem)] leading-none">Doação direta</h3>
                <p className="mb-8 max-w-[30rem]">Qualquer pessoa pode doar diretamente para o FITI, por Pix ou cartão.</p>
                <a href="/doar?projeto=fiti" onClick={() => trackCta('fiti_cta', 'apoiar_doacao', '/doar')} className="mt-auto self-start inline-flex min-h-[52px] items-center justify-center px-6 py-3 uppercase tracking-[0.1em] text-[0.75rem] font-black bg-[#11110f] text-[#f3f0e8] hover:bg-white hover:text-[#11110f] transition-colors">
                  Doar para o FITI ↗
                </a>
              </article>
              <article className="p-8 flex flex-col bg-[#11110f] text-[#f3f0e8] fade-up">
                <p className="uppercase tracking-[0.16em] text-[0.7rem] font-extrabold">Empresas</p>
                <h3 className="mt-6 mb-4 font-black uppercase tracking-tighter text-[clamp(1.8rem,3vw,3rem)] leading-none">Formas de apoio</h3>
                <ul className="mb-6 space-y-2">
                  {formasApoioEmpresas.map((forma) => (
                    <li key={forma} className="flex gap-3"><span className="text-[#c8d400] font-black">·</span>{forma}</li>
                  ))}
                </ul>
                <p className="mb-8 text-white/70">Contrapartidas e visibilidade são definidas em conversa com a equipe.</p>
                <div className="mt-auto flex flex-wrap gap-4">
                  <a href="/doar?projeto=fiti#empresas" onClick={() => trackCta('fiti_cta', 'apoiar_empresa', '/doar#empresas')} className="inline-flex min-h-[52px] items-center justify-center px-6 py-3 uppercase tracking-[0.1em] text-[0.75rem] font-black bg-[#c8d400] text-[#11110f] hover:bg-white transition-colors">
                    Seja marca parceira do FITI ↗
                  </a>
                  <a href={fitiWhatsappLink} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick({ location: 'fiti_apoiar', destinationUrl: siteConfig.whatsappLink })} className="inline-flex min-h-[52px] items-center justify-center px-6 py-3 uppercase tracking-[0.1em] text-[0.75rem] font-black border border-[#f3f0e8] text-[#f3f0e8] hover:bg-white hover:text-[#11110f] transition-colors">
                    Falar no WhatsApp
                  </a>
                </div>
              </article>
            </div>
            <p className="mt-8 max-w-[900px] text-[1rem]">O FITI está em captação de recursos por apoio direto e será inscrito em mecanismos públicos de incentivo à cultura (Lei Rouanet/PRONAC e ProAC ICMS).</p>
          </div>
        </section>

        {/* 09 / Parceiros */}
        <section className="bg-[#f3f0e8] text-[#11110f] py-[clamp(6rem,10vw,10rem)]">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-[4vw] grid lg:grid-cols-[0.75fr_1.6fr] gap-[7vw]">
            <div className="bg-[#11110f] text-[#f3f0e8] p-8 min-h-[360px] flex flex-col items-center justify-center text-center fade-up">
              <p className="uppercase tracking-[0.14em] text-[0.7rem] font-extrabold self-start mb-auto">Realização</p>
              <img src="/images/fiti/instituto-vila-tech-branco.png" alt="Instituto Vila Tech" className="max-w-[280px] w-full my-auto" />
            </div>
            <div className="fade-up pt-8 lg:pt-0">
              <p className="uppercase tracking-[0.14em] text-[0.7rem] font-extrabold mb-10">Ecossistema de Parcerias - Instituições, Bares e restaurantes</p>
              <div className="flex flex-wrap gap-3">
                {['Vila Tech Hub', 'Fábrica São Luiz', 'FAMA Museu', 'Chou Noodle Bar', 'A Taverna Pub', 'Garagem Pub', 'Empório Santa Ritha', 'Terraço Terras II', 'Do Quintal Pizza', 'A Churrascada Itu', 'Atelier dos Pães', 'Clube do Vinil Café', 'Cozinha São Pedro', 'Por ai Afora', 'Plaza Shopping Itu', 'Cine Araújo', 'Casa de Cultura de Itu', 'Cila'].map((brand, i) => (
                  <span key={i} className="px-4 py-3 border border-[#11110f] font-extrabold text-[1rem]">{brand}</span>
                ))}
              </div>
              <small className="block mt-8 max-w-[760px] opacity-70 leading-relaxed">Aplicação pública de marcas condicionada à autorização e ao recebimento dos arquivos oficiais de cada organização.</small>
            </div>
          </div>
        </section>

        {/* 10 / Fechamento */}
        <section className="relative min-h-[92svh] grid items-center overflow-hidden bg-[#11110f] text-[#f3f0e8]">
          <div className="absolute inset-0 bg-gradient-to-r from-[#11110f]/98 to-[#11110f]/50">
            <img src="/images/fiti/praca-carmo.webp" alt="Praça do Carmo" className="w-full h-full object-cover mix-blend-screen opacity-50" />
          </div>
          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 lg:px-[4vw] py-32 fade-up">
            <p className="uppercase tracking-[0.18em] text-[0.73rem] font-extrabold mb-6">FITI · Itu · abril de 2027</p>
            <h2 className="font-black uppercase tracking-tighter leading-[0.84] text-[clamp(3.8rem,8vw,8.8rem)] max-w-[15ch]">O futuro não chega.<br /><em className="text-[#c8d400] not-italic">Ele encontra a gente.</em></h2>
            <p className="max-w-[690px] text-[1.25rem] my-8">Venha fazer parte das marcas e empresas que fazem parte do ecossistema da inovação. Entre em contato com a gente</p>
            <div className="flex flex-wrap gap-4 mt-4">
              <a href="/#contact" onClick={() => trackCta('fiti_cta', 'fale_com_a_gente', '/#contact')} className="inline-flex min-h-[52px] items-center justify-center px-6 py-3 uppercase tracking-[0.1em] text-[0.75rem] font-black border border-transparent transition-all hover:-translate-y-0.5 bg-[#c8d400] text-[#11110f] hover:bg-white">
                Fale com a gente ↗
              </a>
              <a href="/doar?projeto=fiti#empresas" onClick={() => trackCta('fiti_cta', 'marca_parceira_fechamento', '/doar#empresas')} className="inline-flex min-h-[52px] items-center justify-center px-6 py-3 uppercase tracking-[0.1em] text-[0.75rem] font-black border border-[#f3f0e8] transition-all hover:-translate-y-0.5 bg-transparent text-[#f3f0e8] hover:bg-white hover:text-[#11110f]">
                Seja marca parceira do FITI ↗
              </a>
              <a href="/doar?projeto=fiti" onClick={() => trackCta('fiti_cta', 'contribuicao', '/doar')} className="inline-flex min-h-[52px] items-center justify-center px-6 py-3 uppercase tracking-[0.1em] text-[0.75rem] font-black border border-transparent transition-all hover:-translate-y-0.5 bg-[#e83a79] text-white hover:bg-white hover:text-[#e83a79]">
                Faça sua contribuição para o projeto ↗
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Padrão */}
      <div className="relative z-20">
        <Footer />
      </div>
    </div>
  );
}
