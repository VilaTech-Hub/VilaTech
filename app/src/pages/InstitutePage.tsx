import { useEffect, useState, useRef, useCallback } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { MapPin, Target, Zap, Send, Check, User, Mail, Phone, MessageSquare, ChevronLeft, ChevronRight, ChevronUp, Palette, BookOpen, Leaf, Building2, Heart } from 'lucide-react';
import { contactFormConfig } from '../config';
import { Link, useLocation } from 'react-router-dom';
import api from '../services/api';
import { trackLead } from '../lib/leadAnalytics';
import Footer from '../sections/Footer';
import Partners from '../sections/Partners';

gsap.registerPlugin(ScrollTrigger);

import TopNavigation from '../components/TopNavigation';
import SEO from '../components/SEO';

export default function InstitutePage() {

  const heroBgRef = useRef<HTMLDivElement>(null);
  const { hash } = useLocation();

  // Preserve links to the explanation of how workspace revenue supports the mission.
  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView({ behavior: 'smooth' });
    else window.scrollTo(0, 0);
  }, [hash]);



  // CRM Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    interests: [] as string[],
    message: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [arteEmblaRef, arteEmblaApi] = useEmblaCarousel({ loop: false, align: 'start', dragFree: false });
  const [arteCanScrollPrev, setArteCanScrollPrev] = useState(false);
  const [arteCanScrollNext, setArteCanScrollNext] = useState(true);
  const [arteIsHovered, setArteIsHovered] = useState(false);

  // FITI carousel
  const [fitiEmblaRef, fitiEmblaApi] = useEmblaCarousel({ loop: true, align: 'center' });
  const [fitiCanScrollPrev, setFitiCanScrollPrev] = useState(true);
  const [fitiCanScrollNext, setFitiCanScrollNext] = useState(true);
  const [fitiIsHovered, setFitiIsHovered] = useState(false);

  const onArteSelect = useCallback((api: any) => {
    setArteCanScrollPrev(api.canScrollPrev());
    setArteCanScrollNext(api.canScrollNext());
  }, []);

  const onFitiSelect = useCallback((api: any) => {
    setFitiCanScrollPrev(api.canScrollPrev());
    setFitiCanScrollNext(api.canScrollNext());
  }, []);

  useEffect(() => {
    if (!arteEmblaApi) return;
    onArteSelect(arteEmblaApi);
    arteEmblaApi.on('select', onArteSelect);
    arteEmblaApi.on('reInit', onArteSelect);
    return () => {
      arteEmblaApi.off('select', onArteSelect);
      arteEmblaApi.off('reInit', onArteSelect);
    };
  }, [arteEmblaApi, onArteSelect]);

  useEffect(() => {
    if (!fitiEmblaApi) return;
    onFitiSelect(fitiEmblaApi);
    fitiEmblaApi.on('select', onFitiSelect);
    fitiEmblaApi.on('reInit', onFitiSelect);
    return () => {
      fitiEmblaApi.off('select', onFitiSelect);
      fitiEmblaApi.off('reInit', onFitiSelect);
    };
  }, [fitiEmblaApi, onFitiSelect]);

  const arteScrollPrev = useCallback(() => arteEmblaApi && arteEmblaApi.scrollPrev(), [arteEmblaApi]);
  const arteScrollNext = useCallback(() => arteEmblaApi && arteEmblaApi.scrollNext(), [arteEmblaApi]);

  const fitiScrollPrev = useCallback(() => fitiEmblaApi && fitiEmblaApi.scrollPrev(), [fitiEmblaApi]);
  const fitiScrollNext = useCallback(() => fitiEmblaApi && fitiEmblaApi.scrollNext(), [fitiEmblaApi]);

  // Comunidade carousel (Embla)
  const [comEmblaRef, comEmblaApi] = useEmblaCarousel({ loop: false, align: 'start', dragFree: false });
  const [comCanScrollPrev, setComCanScrollPrev] = useState(false);
  const [comCanScrollNext, setComCanScrollNext] = useState(true);
  const [comIsHovered, setComIsHovered] = useState(false);
  const comImages = [
    { src: '/images/coworking/estacoes-geral.webp', alt: 'Coworking' },
    { src: '/images/coworking/recepcao-principal.webp', alt: 'Recepção Vila Tech Hub' },
    { src: '/images/educacao/Carla_taxway.webp', alt: '' },
    { src: '/images/educacao/educacao1.webp', alt: 'Aulas e Oficinas' },
    { src: '/images/educacao/IMG_6097.webp', alt: 'Mentorias' },
  ];

  const onComSelect = useCallback((api: any) => {
    setComCanScrollPrev(api.canScrollPrev());
    setComCanScrollNext(api.canScrollNext());
  }, []);

  useEffect(() => {
    if (!comEmblaApi) return;
    onComSelect(comEmblaApi);
    comEmblaApi.on('select', onComSelect);
    comEmblaApi.on('reInit', onComSelect);
    return () => {
      comEmblaApi.off('select', onComSelect);
      comEmblaApi.off('reInit', onComSelect);
    };
  }, [comEmblaApi, onComSelect]);

  const comScrollPrev = useCallback(() => comEmblaApi && comEmblaApi.scrollPrev(), [comEmblaApi]);
  const comScrollNext = useCallback(() => comEmblaApi && comEmblaApi.scrollNext(), [comEmblaApi]);

  // Educação carousel (Embla)
  const [eduEmblaRef, eduEmblaApi] = useEmblaCarousel({ loop: false, align: 'start', dragFree: false });
  const [eduCanScrollPrev, setEduCanScrollPrev] = useState(false);
  const [eduCanScrollNext, setEduCanScrollNext] = useState(true);
  const [eduIsHovered, setEduIsHovered] = useState(false);

  const onEduSelect = useCallback((api: any) => {
    setEduCanScrollPrev(api.canScrollPrev());
    setEduCanScrollNext(api.canScrollNext());
  }, []);

  useEffect(() => {
    if (!eduEmblaApi) return;
    onEduSelect(eduEmblaApi);
    eduEmblaApi.on('select', onEduSelect);
    eduEmblaApi.on('reInit', onEduSelect);
    return () => {
      eduEmblaApi.off('select', onEduSelect);
      eduEmblaApi.off('reInit', onEduSelect);
    };
  }, [eduEmblaApi, onEduSelect]);

  const eduScrollPrev = useCallback(() => eduEmblaApi && eduEmblaApi.scrollPrev(), [eduEmblaApi]);
  const eduScrollNext = useCallback(() => eduEmblaApi && eduEmblaApi.scrollNext(), [eduEmblaApi]);

  // Bioeconomia carousel (Embla)
  const [bioEmblaRef, bioEmblaApi] = useEmblaCarousel({ loop: false, align: 'start', dragFree: false });
  const [bioCanScrollPrev, setBioCanScrollPrev] = useState(false);
  const [bioCanScrollNext, setBioCanScrollNext] = useState(true);
  const [bioIsHovered, setBioIsHovered] = useState(false);
  const bioImages = [
    { src: '/images/bioeconomia/WhatsApp Image 2023-08-17 at 2.22.54 PM.jpeg', alt: 'Projeto Bioeconomia 1' },
    { src: '/images/bioeconomia/1691111481966.jpeg', alt: 'Projeto Bioeconomia 2' },
    { src: '/images/bioeconomia/WhatsApp Image 2023-08-03 at 8.15.31 PM.jpeg', alt: 'Projeto Bioeconomia 3' },
    { src: '/images/bioeconomia/WhatsApp Image 2023-08-03 at 8.20.05 PM.jpeg', alt: 'Projeto Bioeconomia 4' },
  ];

  const onBioSelect = useCallback((api: any) => {
    setBioCanScrollPrev(api.canScrollPrev());
    setBioCanScrollNext(api.canScrollNext());
  }, []);

  useEffect(() => {
    if (!bioEmblaApi) return;
    onBioSelect(bioEmblaApi);
    bioEmblaApi.on('select', onBioSelect);
    bioEmblaApi.on('reInit', onBioSelect);
    return () => {
      bioEmblaApi.off('select', onBioSelect);
      bioEmblaApi.off('reInit', onBioSelect);
    };
  }, [bioEmblaApi, onBioSelect]);

  const bioScrollPrev = useCallback(() => bioEmblaApi && bioEmblaApi.scrollPrev(), [bioEmblaApi]);
  const bioScrollNext = useCallback(() => bioEmblaApi && bioEmblaApi.scrollNext(), [bioEmblaApi]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleInterestChange = (interest: string) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        form_id: 'contact_form_institute',
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        type: formData.interests.length > 0 ? formData.interests[0] : 'geral',
        extra_fields: {
          all_interests: formData.interests,
          message: formData.message
        },
        source_url: window.location.href,
      };

      await api.post('/leads', payload);
      setIsSubmitted(true);
      trackLead({ formId: 'contact_form_institute', interesse: formData.interests[0] || 'geral' });
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Houve um erro ao enviar sua mensagem. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const fadeElements = document.querySelectorAll('.fade-up');
    fadeElements.forEach((el) => {
      gsap.fromTo(el,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
          }
        }
      );
    });

    const wordBlocks = document.querySelectorAll('.word-stagger');
    wordBlocks.forEach((block) => {
      const words = block.querySelectorAll('.word');
      gsap.fromTo(words,
        { y: '120%', opacity: 0 },
        {
          y: '0%',
          opacity: 1,
          duration: 0.6,
          stagger: 0.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: block,
            start: 'top 85%',
          }
        }
      );
    });

    gsap.fromTo('.conselho-card',
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#conselho',
          start: 'top 75%',
        }
      }
    );

    // Hero Parallax
    if (heroBgRef.current) {
      gsap.to(heroBgRef.current, {
        y: 80,
        ease: 'none',
        scrollTrigger: {
          trigger: heroBgRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    }

    gsap.fromTo('.valor-item',
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#valores',
          start: 'top 75%',
        }
      }
    );
  }, []);

  const diretoriaMembers = [
    { name: "ACHILLES MILAN", role: "DIRETOR EXECUTIVO", img: "/images/diretoria/conselho_1.webp" },
    { name: "LUCILLA ALMEIDA", role: "DIRETORA DE EVENTOS", img: "/images/diretoria/conselho_4.webp" },
    { name: "PAULO SESSO", role: "TESOUREIRO", img: "/images/diretoria/conselho_2.webp" },
    { name: "ROBERTO PINA", role: "DIRETOR FINANCEIRO", img: "/images/diretoria/conselho_3.webp" }
  ];

  const consultivoMembers = [
    { name: "BRUNO BERTOGNA", role: "Diretor de Animação e Tecnologia Criativa | Cofundador da Maranha Filmes", img: "/images/conselho/Conselho Consultivo/Bruno_Bertogna.webp" },
    { name: "GABRIEL SANTANA", role: "Gerente de Operações e Contas | Conselheiro", img: "/images/conselho/Conselho Consultivo/Gabriel_Santana.webp" },
    { name: "GUILHERME OLLER", role: "Head de Produção Produtor Executivo Criativo", img: "/images/conselho/Conselho Consultivo/Gui Oller.webp" },
    { name: "MARCELO ZAMPINI", role: "Chief Creative Officer @ MADCC.CO Cannes Lions Winner", img: "/images/conselho/Conselho Consultivo/Marcelo_zampini.webp" },
    { name: "WALMIR SCARAVELLI", role: "Empreendedor | Fala de Inovação | Tecnologia | Statup | EduTech", img: "/images/conselho/Conselho Consultivo/Walmir_scaravelli.webp" },
    { name: "CARLOS TABOSA", role: "Inteligência Artificial |Transformação Digital | Blockchain | Opah IT", img: "/images/conselho/Conselho Consultivo/carlos_tabosa.webp" }
  ];

  const educacionalMembers = [
    { name: "ALÊ SIREGA", role: "Especialista em Drones DJI desde 2011 | Diretor da Bee Drones ", img: "/images/conselho/Conselho Educacional/Alê_Sirega.webp" },
    { name: "CARLA BERTONCELO", role: "Estratégia Tributária, Compliance e Governança Fiscal e Contábil", img: "/images/conselho/Conselho Educacional/Carla_Bertoncelo.webp" },
    { name: "DINO PAIVA", role: "Mídia, Marketing e Entretenimento", img: "/images/conselho/Conselho Educacional/Dino_Paiva.webp" },
    { name: "GILBERTO MOURA", role: "Consultoria Empresarial: Planejamento Estratégico", img: "/images/conselho/Conselho Educacional/Gilberto_Moura.webp" },
    { name: "FELIPE SCALET", role: "Advogado | Direito Bancário, Compliance e Inteligência Artificial", img: "/images/conselho/Conselho Educacional/felipe_Scalet.webp" }
  ];



  return (
    <div className="min-h-screen bg-white text-[#1d1d1b] font-sans selection:bg-brand-teal selection:text-white overflow-hidden">
      <SEO
        title="Instituto Vila Tech | Inclusão e Letramento Digital em Itu, SP"
        description="Projetos de inclusão e letramento digital do Instituto Cultural e Educacional Vila Tech em Itu, SP: bolsas de formação gratuitas para alunos de escolas públicas e comunidades de baixa renda e trilhas práticas em tecnologia."
        image="https://www.vilatechub.com.br/images/instituto/ecossistema.webp"
      />
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          display: flex;
          width: max-content;
          animation: marquee 35s linear infinite;
        }
        .perspective-1000 {
          perspective: 1000px;
        }
        .hover-3d:hover img {
          transform: scale(1.1) rotateX(8deg) rotateY(-8deg);
        }
        .embla { overflow: hidden; }
        .embla__container { display: flex; }
        .embla__slide { flex: 0 0 100%; min-width: 0; }
      `}</style>
      <TopNavigation variant="institute" />

      {/* Hero Section */}
      <section
        id="hero"
        ref={heroBgRef}
        className="relative min-h-screen flex items-center overflow-hidden"
      >
        {/* Background Image - img tag for better LCP discovery */}
        <img
          src="/images/instituto/ecossistema.webp"
          alt=""
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
          aria-hidden="true"
        />
        {/* Dark Overlay gradient (darker on left) */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>

        <div className="container mx-auto max-w-7xl relative z-10 px-6 pt-40 pb-24 md:pt-52 md:pb-28">
          <div className="max-w-3xl fade-up">
            <div className="mb-8">
              <img src="/images/instituto/Logos_IVT_branco.png" alt="Instituto Vila Tech Logo" className="h-48 w-auto" />
            </div>

            <h1
              className="text-white mb-8"
              style={{
                letterSpacing: '-.03em',
                maxWidth: '850px',
                fontFamily: 'Montserrat, sans-serif',
                fontSize: 'clamp(32px, 4.5vw, 56px)',
                fontWeight: 800,
                lineHeight: 1.15
              }}
            >
              Educação em tecnologia, arte e Inovação.<br />
              <span className="text-brand-teal">Transformando vidas através do conhecimento</span>
            </h1>

            <p className="text-lg md:text-xl text-white/90 font-inter max-w-2xl mb-12 leading-relaxed font-light">
              Projetos sociais e educacionais promovendo acesso a capacitação profissional em tecnologia com IA, criatividade e cultura.
            </p>
          </div>
        </div>
      </section>
      {/* Inclusão e letramento digital (página de destino dos anúncios do Instituto) */}
      <section id="inclusao-digital" className="py-16 md:py-20 px-6 bg-[#1d1d1b] text-white">
        <div className="container mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="font-inter font-bold tracking-widest uppercase text-sm text-brand-teal">Inclusão digital</span>
            <h2
              className="mt-3 mb-5"
              style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 'clamp(28px, 3.5vw, 44px)', lineHeight: 1.12, letterSpacing: '-.02em' }}
            >
              Inclusão e letramento digital em Itu
            </h2>
            <p className="text-lg text-white/85 font-inter font-light leading-relaxed mb-6">
              O Instituto Vila Tech promove inclusão digital e inserção no mercado de trabalho com trilhas de aprendizado práticas e acessíveis em tecnologia, inteligência artificial, audiovisual e games.
            </p>
            <p className="text-base text-white/85 font-inter font-light leading-relaxed mb-8">
              Oferecemos bolsas de formação gratuitas para alunos de escolas públicas e comunidades de baixa renda. Sua doação mantém bolsas de estudo, equipamentos e infraestrutura.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <a href="/doar" className="inline-flex items-center justify-center px-7 py-4 rounded-full bg-brand-teal text-white font-bold hover:opacity-90 transition-opacity">
                Apoie com uma doação
              </a>
              <a href="/cursos" className="inline-flex items-center justify-center px-7 py-4 rounded-full border border-white/30 text-white font-bold hover:bg-white/10 transition-colors">
                Conheça as trilhas de formação
              </a>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="border border-white/15 bg-white/5 p-6 rounded-2xl text-center">
              <p className="text-3xl font-outfit font-bold mb-2">+26</p>
              <p className="text-xs text-white/75 font-inter uppercase tracking-wider font-bold">Trilhas de formação</p>
            </div>
            <div className="border border-white/15 bg-white/5 p-6 rounded-2xl text-center">
              <p className="text-3xl font-outfit font-bold mb-2">+150</p>
              <p className="text-xs text-white/75 font-inter uppercase tracking-wider font-bold">Alunos presenciais por mês</p>
            </div>
            <div className="border border-white/15 bg-white/5 p-6 rounded-2xl text-center">
              <p className="text-3xl font-outfit font-bold mb-2">+900</p>
              <p className="text-xs text-white/75 font-inter uppercase tracking-wider font-bold">Pessoas impactadas</p>
            </div>
          </div>
        </div>
      </section>

      {/* Back to Top Button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-24 right-8 bg-brand-teal text-white p-3 rounded-full shadow-lg hover:bg-brand-teal/80 transition-all duration-300 z-[9998]"
        aria-label="Voltar ao topo"
      >
        <ChevronUp className="w-5 h-5" />
      </button>

      {/* O Que Nos Move */}
      <section id="proposito" className="py-20 px-6 bg-white border-b border-gray-100 relative overflow-hidden">
        {/* Grafismos de fundo */}
        {/* Grafismo da esquerda - próximo ao subtítulo, no topo */}
        <img src="/images/instituto/grafismos/grafis2.svg" alt="" loading="lazy" className="absolute top-8 -left-10 w-72 h-72 pointer-events-none" style={{ opacity: 0.28, filter: 'invert(63%) sepia(80%) saturate(400%) hue-rotate(160deg)' }} />
        {/* Grafismo da direita - na parte inferior */}
        <img src="/images/instituto/grafismos/grafis1.svg" alt="" loading="lazy" className="absolute bottom-0 -right-16 w-80 h-80 pointer-events-none" style={{ opacity: 0.22, filter: 'invert(30%) sepia(90%) saturate(500%) hue-rotate(300deg)' }} />
        <div className="container mx-auto max-w-7xl relative z-10">
          <div className="flex flex-col lg:flex-row gap-16 items-center">
            <div className="w-full lg:w-1/2 fade-up">
              <h2
                className="text-5xl md:text-6xl lg:text-7xl font-black text-[#1d1d1b] mb-6"
                style={{
                  letterSpacing: '-.02em',
                  fontFamily: 'Montserrat, sans-serif',
                  fontWeight: 800,
                  lineHeight: 1.08
                }}
              >
                Tornando possível um <span className="text-brand-teal">futuro melhor</span>
              </h2>
            </div>
            <div className="w-full lg:w-1/2 fade-up" style={{ transitionDelay: '100ms' }}>
              <div className="space-y-6 text-lg text-gray-600 font-inter font-light leading-relaxed">
                <p>
                  O ICEVT desenvolve e executa projetos com o objetivo de ampliar o acesso ao conhecimento inovador, à tecnologia, à arte, à cultura, focando no equilíbrio entre inovação tecnológica e o seu papel na promoção de uma vida melhor para cada individuo e para comunidade.
                </p>
                <p>
                  São programas de educação ágil com trilhas de aprendizado práticos e acessíveis para transformar cidadãos em agentes da inovação criativa, promovendo qualificação e empregabilidade.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Missão, Visão e Valores */}
      <section className="py-20 px-6 bg-gray-50 border-b border-gray-100">
        <div className="container mx-auto max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Missão */}
            <div className="bg-white p-10 shadow-sm fade-up flex flex-col group hover:shadow-xl transition-all duration-300 relative overflow-hidden" style={{ borderLeft: '12px solid #3fbdd8' }}>
              {/* Grafismo decorativo */}
              <img src="/images/instituto/grafismos/grafis1.svg" alt="" loading="lazy" className="absolute bottom-0 right-0 w-44 h-44 pointer-events-none" style={{ opacity: 0.35, filter: 'invert(63%) sepia(80%) saturate(400%) hue-rotate(160deg)' }} />
              <div className="mb-6 relative z-10">
                <span className="font-inter font-bold tracking-widest uppercase text-sm" style={{ color: '#3fbdd8' }}>Nossa Missão</span>
              </div>
              <p className="text-xl font-medium font-inter text-void-black leading-relaxed flex-grow relative z-10">
                Promover inclusão digital e inserção no mercado de trabalho por meio de experiências que conectam educação, criatividade, tecnologia, arte e cultura.
              </p>
            </div>

            {/* Visão */}
            <div className="bg-white p-10 shadow-sm fade-up flex flex-col group hover:shadow-xl transition-all duration-300 relative overflow-hidden" style={{ borderLeft: '12px solid #e83a79', transitionDelay: '150ms' }}>
              {/* Grafismo decorativo */}
              <img src="/images/instituto/grafismos/grafis3.svg" alt="" loading="lazy" className="absolute bottom-0 right-0 w-44 h-44 pointer-events-none" style={{ opacity: 0.35, filter: 'invert(30%) sepia(90%) saturate(500%) hue-rotate(300deg)' }} />
              <div className="mb-6 relative z-10">
                <span className="font-inter font-bold tracking-widest uppercase text-sm" style={{ color: '#e83a79' }}>Nossa Visão</span>
              </div>
              <p className="text-gray-600 text-lg font-inter leading-relaxed flex-grow relative z-10">
                Ser referência nacional em educação tecnológica e criativa, transformando o Instituto em um dos principais polos de inovação e desenvolvimento sustentável do interior paulista.
              </p>
            </div>

            {/* Valores */}
            <div className="bg-white p-10 shadow-sm fade-up flex flex-col group hover:shadow-xl transition-all duration-300 relative overflow-hidden" style={{ borderLeft: '12px solid #864896', transitionDelay: '300ms' }}>
              {/* Grafismo decorativo */}
              <img src="/images/instituto/grafismos/grafis5.svg" alt="" loading="lazy" className="absolute bottom-0 right-0 w-44 h-44 pointer-events-none" style={{ opacity: 0.35, filter: 'invert(30%) sepia(50%) saturate(400%) hue-rotate(250deg)' }} />
              <div className="mb-6 relative z-10">
                <span className="font-inter font-bold tracking-widest uppercase text-sm" style={{ color: '#864896' }}>Nossos Valores</span>
              </div>
              <p className="text-gray-600 text-lg font-inter leading-relaxed flex-grow relative z-10">
                Inovação com propósito, educação transformadora, sustentabilidade, respeito à diversidade, colaboração em rede e compromisso ético.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* As Frentes (Pilares) */}
      <section id="frentes" className="py-20 px-6 bg-white border-b border-gray-100 relative overflow-hidden">
        {/* Grafismos de fundo */}
        <img src="/images/instituto/grafismos/grafis3.svg" alt="" loading="lazy" className="absolute top-24 right-0 w-[28rem] h-[28rem] pointer-events-none" style={{ opacity: 0.15, filter: 'invert(63%) sepia(80%) saturate(400%) hue-rotate(160deg)' }} />
        <img src="/images/instituto/grafismos/grafis4.svg" alt="" loading="lazy" className="absolute bottom-0 -left-10 w-[28rem] h-[28rem] pointer-events-none" style={{ opacity: 0.12, filter: 'invert(30%) sepia(90%) saturate(500%) hue-rotate(300deg)' }} />

        <div className="container mx-auto max-w-7xl relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 fade-up">
            <div>
              <p className="text-brand-orange font-inter text-sm font-bold tracking-widest uppercase mb-2">Pilares</p>
              <h2
                className="text-5xl md:text-6xl lg:text-7xl font-black uppercase text-[#1d1d1b]"
                style={{ letterSpacing: '-.075em', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, lineHeight: 0.96 }}
              >
                Nossos <span className="text-brand-teal">Pilares</span>
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

            {/* Educação */}
            <div className="p-8 rounded-[2rem] flex flex-col h-full group hover:-translate-y-2 transition-transform duration-300 hover:shadow-xl fade-up" style={{ backgroundColor: '#e83a79', transitionDelay: '200ms' }}>
              <span className="text-white/60 font-outfit font-bold text-xl mb-4">01</span>
              <h3 className="text-2xl font-bold font-outfit text-white mb-4">Educação</h3>
              <p className="text-white/85 font-inter mb-6 flex-grow">Novas linguagens para traduzir o mundo. O Programa Tecnologia em Educação capacita jovens e profissionais para o amanhã.</p>
              <a href="#educacao" className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white group-hover:gap-3 transition-all">Explorar <ChevronRight className="w-4 h-4" /></a>
            </div>


            {/* Sustentabilidade */}
            <div className="p-8 rounded-[2rem] flex flex-col h-full group hover:-translate-y-2 transition-transform duration-300 hover:shadow-xl fade-up" style={{ backgroundColor: '#c8d400', transitionDelay: '100ms' }}>
              <span className="text-white/60 font-outfit font-bold text-xl mb-4">02</span>
              <h3 className="text-2xl font-bold font-outfit text-white mb-4">Sustentabilidade</h3>
              <p className="text-white/85 font-inter mb-6 flex-grow">Território, natureza e futuro na mesma conversa. Promovemos debates e iniciativas para transformar recursos em desenvolvimento sustentável.</p>
              <a href="#sustentabilidade" className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white group-hover:gap-3 transition-all">Explorar <ChevronRight className="w-4 h-4" /></a>
            </div>

            {/* Cultura */}
            <div className="p-8 rounded-[2rem] flex flex-col h-full group hover:-translate-y-2 transition-transform duration-300 hover:shadow-xl fade-up" style={{ backgroundColor: '#864896', transitionDelay: '300ms' }}>
              <span className="text-white/60 font-outfit font-bold text-xl mb-4">03</span>
              <h3 className="text-2xl font-bold font-outfit text-white mb-4">Cultura</h3>
              <p className="text-white/85 font-inter mb-6 flex-grow">A arte que nos dá forma e contorno. Com exposições itinerantes e intervenções urbanas, democratizamos o acesso à arte e à cultura.</p>
              <a href="#cultura" className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white group-hover:gap-3 transition-all">Explorar <ChevronRight className="w-4 h-4" /></a>
            </div>

            {/* Comunidade */}
            <div className="p-8 rounded-[2rem] flex flex-col h-full group hover:-translate-y-2 transition-transform duration-300 hover:shadow-xl fade-up" style={{ backgroundColor: '#3fbdd8' }}>
              <span className="text-white/60 font-outfit font-bold text-xl mb-4">04</span>
              <h3 className="text-2xl font-bold font-outfit text-white mb-4">Comunidade</h3>
              <p className="text-white/85 font-inter mb-6 flex-grow">Um lugar para as ideias encontrarem espaço. O Vila Tech Hub conecta pessoas, projetos e oportunidades em um ambiente de colaboração.</p>
              <a href="#comunidade" className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white group-hover:gap-3 transition-all">Explorar <ChevronRight className="w-4 h-4" /></a>
            </div>



          </div>
        </div>
      </section>

      {/* Projetos Detalhados (Intro) */}
      <section id="projetos" className="pt-20 pb-6 px-6 bg-white border-t border-gray-100 relative overflow-hidden">
        {/* Grafismo de fundo - z-index elevado para ficar visível */}
        <img src="/images/instituto/grafismos/grafis5.svg" alt="" loading="lazy" className="absolute top-4 right-1/4 w-72 h-72 pointer-events-none z-0" style={{ opacity: 0.22, filter: 'invert(63%) sepia(80%) saturate(400%) hue-rotate(160deg)' }} />
        <div className="container mx-auto max-w-7xl relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-end fade-up">
            <div>
              <p className="text-brand-orange font-inter text-sm font-bold tracking-widest uppercase mb-2">Nosso Impacto</p>
              <h2
                className="text-4xl md:text-5xl font-black uppercase text-[#1d1d1b]"
                style={{ letterSpacing: '-.075em', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, lineHeight: 0.96 }}
              >
                Projetos
              </h2>
            </div>
          </div>
        </div>
      </section>

      {/* Educação em Tecnologia */}
      <section id="educacao" className="py-20 px-6 text-white" style={{ backgroundColor: '#e83a79' }}>
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row-reverse gap-12 items-center fade-up">
            <div className="md:w-1/2">
              <div
                className="aspect-[4/3] rounded-2xl overflow-hidden border border-white/20 relative shadow-2xl"
                onMouseEnter={() => setEduIsHovered(true)}
                onMouseLeave={() => setEduIsHovered(false)}
              >
                <div className="embla h-full" ref={eduEmblaRef}>
                  <div className="embla__container flex h-full">
                    {[
                      { src: '/images/educacao/tabosa1-1600.webp', alt: 'Cursos de Formação em Tecnologia' },
                      { src: '/images/educacao/educacao2.webp', alt: 'Cursos de Formação em Tecnologia' },
                      { src: '/images/educacao/IMG_5947-1600.webp', alt: 'Cursos de Formação em Tecnologia' },
                      { src: '/images/educacao/educacao3.webp', alt: 'Projeto Vila Tech Hub' },
                      { src: '/images/educacao/educacao4.webp', alt: 'Capacitação e Inovação' },
                    ].map((img, idx) => (
                      <div key={idx} className="embla__slide flex-[0_0_100%] relative group h-full">
                        <img
                          src={img.src}
                          alt={img.alt}
                          loading={idx === 0 ? "eager" : "lazy"}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-5 pointer-events-none">
                          <p className="text-white font-outfit font-semibold text-base uppercase tracking-wider translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                            {img.alt}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className={`absolute inset-0 flex items-center justify-between px-3 pointer-events-none transition-opacity duration-400 ${eduIsHovered ? 'opacity-100' : 'opacity-0'}`}>
                  <button onClick={eduScrollPrev} disabled={!eduCanScrollPrev} className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-brand-pink transition-all duration-300 pointer-events-auto shadow-xl disabled:opacity-0 disabled:pointer-events-none" aria-label="Imagem anterior">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button onClick={eduScrollNext} disabled={!eduCanScrollNext} className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-brand-pink transition-all duration-300 pointer-events-auto shadow-xl disabled:opacity-0 disabled:pointer-events-none" aria-label="Próxima imagem">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
            <div className="md:w-1/2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 border border-white/30 text-white text-xs font-bold uppercase tracking-widest mb-6">
                <BookOpen className="w-4 h-4" /> Educação
              </div>
              <h3
                className="text-4xl md:text-5xl font-black uppercase mb-4"
                style={{ letterSpacing: '-.075em', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, lineHeight: 0.96 }}
              >
                Plataforma Educacional
              </h3>
              <div className="p-4 rounded-xl bg-white/10 border border-white/20 mb-6">
                <h5 className="text-white text-sm font-bold uppercase tracking-widest mb-2">Impacto Social</h5>
                <p className="text-sm text-white/90 font-inter font-light">
                  Compromisso com a inclusão digital: O ICEVT oferece bolsas de formação gratuitas para alunos de escolas públicas e comunidades de baixa renda.
                </p>
              </div>
              <p className="text-lg text-white/90 font-inter font-light leading-relaxed mb-6">
                Com foco em empregabilidade e aplicação imediata do conhecimento, nossa metodologia trabalha em quatro pilares fundamentais:
              </p>
              <ul className="space-y-4 mb-6">
                <li className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white flex-shrink-0 mt-1">
                    <Target className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-white font-bold font-inter">Corporativo & IA</h5>
                    <p className="text-sm text-white/80 font-inter">Tecnologia e Inteligência Artificial aplicadas para otimização de processos e escalabilidade empresarial.</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white flex-shrink-0 mt-1">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-white font-bold font-inter">Inovação Criativa</h5>
                    <p className="text-sm text-white/80 font-inter">Audiovisual, criatividade e produção potencializadas por ferramentas digitais e IA Generativa.</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white flex-shrink-0 mt-1">
                    <Check className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-white font-bold font-inter">Game Development</h5>
                    <p className="text-sm text-white/80 font-inter">Transformando a paixão pelos jogos em carreira. Formação completa em arte, programação, Unreal Engine e design de interfaces para jovens criativos.</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white flex-shrink-0 mt-1">
                    <Heart className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-white font-bold font-inter">Saúde</h5>
                    <p className="text-sm text-white/80 font-inter">Trilhas de aprendizado prático em saúde voltada para crianças e terceira idade com profissionais renomados.</p>
                  </div>
                </li>
              </ul>

            </div>
          </div>

          {/* Métricas Educação */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-12 fade-up">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 rounded-2xl text-center shadow-lg">
              <p className="text-3xl font-outfit font-bold text-white mb-2">+26</p>
              <p className="text-xs text-white/80 font-inter uppercase tracking-wider font-bold">Trilhas de formação</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 rounded-2xl text-center shadow-lg">
              <p className="text-3xl font-outfit font-bold text-white mb-2">+150</p>
              <p className="text-xs text-white/80 font-inter uppercase tracking-wider font-bold">Alunos presenciais por mês</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 rounded-2xl text-center shadow-lg">
              <p className="text-3xl font-outfit font-bold text-white mb-2">+900</p>
              <p className="text-xs text-white/80 font-inter uppercase tracking-wider font-bold">Pessoas impactadas</p>
            </div>
          </div>
        </div>
      </section>

      {/* Bioeconomia (Sustentabilidade) */}
      <section id="bioeconomia" className="py-20 px-6 text-white" style={{ backgroundColor: '#c8d400' }}>
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row gap-12 items-center fade-up">
            <div className="md:w-1/2">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-white/20 relative shadow-2xl"
                onMouseEnter={() => setBioIsHovered(true)}
                onMouseLeave={() => setBioIsHovered(false)}>
                <div className="embla h-full" ref={bioEmblaRef}>
                  <div className="embla__container flex h-full">
                    {bioImages.map((img, idx) => (
                      <div key={idx} className="embla__slide flex-[0_0_100%] relative group h-full">
                        <img src={img.src} alt={img.alt}
                          loading={idx === 0 ? "eager" : "lazy"}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-5 pointer-events-none">
                          <p className="text-white font-outfit font-semibold text-base uppercase tracking-wider translate-y-4 group-hover:translate-y-0 transition-transform duration-500">{img.alt}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className={`absolute inset-0 flex items-center justify-between px-3 pointer-events-none transition-opacity duration-400 ${bioIsHovered ? 'opacity-100' : 'opacity-0'}`}>
                  <button onClick={bioScrollPrev} disabled={!bioCanScrollPrev}
                    className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-green-600 transition-all duration-300 pointer-events-auto shadow-xl disabled:opacity-0 disabled:pointer-events-none"
                    aria-label="Imagem anterior">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button onClick={bioScrollNext} disabled={!bioCanScrollNext}
                    className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-green-600 transition-all duration-300 pointer-events-auto shadow-xl disabled:opacity-0 disabled:pointer-events-none"
                    aria-label="Próxima imagem">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
            <div className="md:w-1/2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 border border-white/30 text-white text-xs font-bold uppercase tracking-widest mb-6">
                <Leaf className="w-4 h-4" /> Sustentabilidade
              </div>
              <h3
                className="text-4xl md:text-5xl font-black uppercase mb-6"
                style={{ letterSpacing: '-.075em', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, lineHeight: 0.96 }}
              >
                Inovação em Bioeconomia
              </h3>
              <p className="text-lg text-white/90 font-inter font-light leading-relaxed mb-6">
                O ICEVT estruturou e desenvolveu na cidade de Itu em parceria com a prefeitura, institutos de pesquisa e empresas da região o do novo projeto Plano Municipal de Bioeconomia, que ao final definiu 12 linhas estratégicas de ação para promover o ecossistema econômico baseado na sustentabilidade na região.
              </p>
              <p className="text-lg text-white/90 font-inter font-light leading-relaxed mb-6">
                Entre as iniciativas propostas foram estruturadas ações piloto como a produção de biocombustíveis a partir de resíduos agrícolas, a capacitação de agricultores em práticas de agricultura regenerativas, entre outros projetos pioneiros na região.

              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-12 fade-up">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 rounded-2xl text-center shadow-lg">
              <p className="text-3xl font-outfit font-bold text-white mb-2">+200</p>
              <p className="text-xs text-white/80 font-inter uppercase tracking-wider font-bold">Projetos</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 rounded-2xl text-center shadow-lg">
              <p className="text-3xl font-outfit font-bold text-white mb-2">+5k</p>
              <p className="text-xs text-white/80 font-inter uppercase tracking-wider font-bold">Participantes</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 rounded-2xl text-center shadow-lg">
              <p className="text-3xl font-outfit font-bold text-white mb-2">+30</p>
              <p className="text-xs text-white/80 font-inter uppercase tracking-wider font-bold">Workshops</p>
            </div>
          </div>
        </div>
      </section>



      {/* Arte e Cultura */}
      <section id="cultura" className="py-20 px-6 text-white" style={{ backgroundColor: '#864896' }}>
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-col gap-12 fade-up">
            <div className="flex flex-col md:flex-row gap-12 items-center">
              <div className="md:w-1/2">
                <div
                  className="aspect-[4/3] rounded-2xl overflow-hidden border border-white/20 relative shadow-2xl"
                  onMouseEnter={() => setArteIsHovered(true)}
                  onMouseLeave={() => setArteIsHovered(false)}
                >
                  <div className="embla h-full" ref={arteEmblaRef}>
                    <div className="embla__container flex h-full">
                      {[
                        { src: '/images/arte/Expo3-1600.webp', alt: 'A Casa Galeria - Arte em Movimento' },
                        { src: '/images/arte/Expo1-1600.webp', alt: 'Exposições Itinerantes' },
                        { src: '/images/arte/IMG_5126-1600.webp', alt: 'Obras Contemporâneas' },
                        { src: '/images/arte/IMG_5144-1600.webp', alt: 'Interação e População' },
                        { src: '/images/arte/IMG_5145-1600.webp', alt: 'Arte na Comunidade' },
                        { src: '/images/arte/IMG_5159-1600.webp', alt: 'Grafite Colaborativo' },
                      ].map((img, idx) => (
                        <div key={idx} className="embla__slide flex-[0_0_100%] relative group h-full">
                          <img
                            src={img.src}
                            alt={img.alt}
                            loading={idx === 0 ? "eager" : "lazy"}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400 flex items-end p-5 pointer-events-none">
                            <p className="text-white font-outfit font-semibold text-base uppercase tracking-wider translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                              {img.alt}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className={`absolute inset-0 flex items-center justify-between px-3 pointer-events-none transition-opacity duration-400 ${arteIsHovered ? 'opacity-100' : 'opacity-0'}`}>
                    <button onClick={arteScrollPrev} disabled={!arteCanScrollPrev} className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-brand-purple transition-all duration-300 pointer-events-auto shadow-xl disabled:opacity-0 disabled:pointer-events-none" aria-label="Imagem anterior">
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button onClick={arteScrollNext} disabled={!arteCanScrollNext} className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-brand-purple transition-all duration-300 pointer-events-auto shadow-xl disabled:opacity-0 disabled:pointer-events-none" aria-label="Próxima imagem">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="md:w-1/2">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 border border-white/30 text-white text-xs font-bold uppercase tracking-widest mb-6">
                  <Palette className="w-4 h-4" /> Cultura
                </div>
                <h3
                  className="text-4xl md:text-5xl font-black uppercase mb-6"
                  style={{ letterSpacing: '-.075em', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, lineHeight: 0.96 }}
                >
                  Arte em Movimento
                </h3>
                <p className="text-lg text-white/90 font-inter font-light leading-relaxed mb-6">

                  O Projeto Arte Em Movimento é uma exposição itinerante que levou um acervo de mais de 180 obras de artistas ituanos, clássicos e contemporâneos, para bairros periféricos da cidade de Itu, Junto com a exposição, a ação promoveu palestras e oficinas de arte coordenadas por artistas da cidade, que transformaram os espaços comunitários em pólos de conhecimento da arte e do fazer artístico.
                </p>

              </div>
            </div>
            {/* Métricas Arte */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 rounded-2xl text-center shadow-lg">
                <p className="text-3xl font-outfit font-bold text-white mb-2">+450</p>
                <p className="text-xs text-white/80 font-inter uppercase tracking-wider font-bold">Pessoas visitando a exposição</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 rounded-2xl text-center shadow-lg">
                <p className="text-3xl font-outfit font-bold text-white mb-2">+9.3k</p>
                <p className="text-xs text-white/80 font-inter uppercase tracking-wider font-bold">Pessoas Alcançadas</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 rounded-2xl text-center shadow-lg">
                <p className="text-3xl font-outfit font-bold text-white mb-2">+3.2k</p>
                <p className="text-xs text-white/80 font-inter uppercase tracking-wider font-bold">Interações Online</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Comunidade */}
      <section id="comunidade" className="pt-12 pb-20 px-6 text-white" style={{ backgroundColor: '#3fbdd8' }}>
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row gap-12 items-center fade-up">
            {/* Carousel left */}
            <div className="md:w-1/2">
              <div
                className="aspect-[4/3] rounded-2xl overflow-hidden border border-white/20 relative shadow-2xl"
                onMouseEnter={() => setComIsHovered(true)}
                onMouseLeave={() => setComIsHovered(false)}
              >
                <div className="embla h-full" ref={comEmblaRef}>
                  <div className="embla__container flex h-full">
                    {comImages.map((img, idx) => (
                      <div key={idx} className="embla__slide flex-[0_0_100%] relative group h-full">
                        <img
                          src={img.src}
                          alt={img.alt}
                          loading={idx === 0 ? "eager" : "lazy"}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-5 pointer-events-none">
                          <p className="text-white font-outfit font-semibold text-base uppercase tracking-wider translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                            {img.alt}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className={`absolute inset-0 flex items-center justify-between px-3 pointer-events-none transition-opacity duration-400 ${comIsHovered ? 'opacity-100' : 'opacity-0'}`}>
                  <button onClick={comScrollPrev} disabled={!comCanScrollPrev}
                    className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-[#3fbdd8] transition-all duration-300 pointer-events-auto shadow-xl disabled:opacity-0 disabled:pointer-events-none"
                    aria-label="Imagem anterior">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button onClick={comScrollNext} disabled={!comCanScrollNext}
                    className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-[#3fbdd8] transition-all duration-300 pointer-events-auto shadow-xl disabled:opacity-0 disabled:pointer-events-none"
                    aria-label="Próxima imagem">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
            {/* Text right */}
            <div className="md:w-1/2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 border border-white/30 text-white text-xs font-bold uppercase tracking-widest mb-6">
                <Building2 className="w-4 h-4" /> Comunidade
              </div>
              <h3
                className="text-4xl md:text-5xl font-black uppercase mb-4"
                style={{ letterSpacing: '-.075em', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, lineHeight: 0.96 }}
              >
                Vila Tech Hub
              </h3>
              <p className="text-lg text-white/90 font-inter font-light leading-relaxed mb-6">
                O Vila Tech Hub é o projeto comunitário do Instituto Cultural e Educacional Vila Tech. Reúne coworking e Escola de Tecnologia, Inovação e Criatividade, com o propósito de promover a inclusão digital. Em Itu, conecta profissionais, empreendedores, professores e estudantes e recebe atividades educacionais e culturais para a cidade e as regiões de Sorocaba e Campinas.
              </p>
              <div id="sustentabilidade" className="scroll-mt-28 border-t border-white/30 pt-4">
                <p className="text-white/80 text-sm font-inter font-light leading-relaxed">
                  * As atividades remuneradas do Vila Tech Hub, incluindo coworking, salas de reunião, auditório e formação, geram recursos para manter os projetos de inclusão digital, as atividades educacionais, a estrutura e as equipes do Instituto. A contratação dos espaços é uma prestação de serviço remunerada.
                </p>
              </div>
            </div>
          </div>
          {/* Big Numbers Comunidade */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-12 fade-up">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 rounded-2xl text-center shadow-lg">
              <p className="text-3xl font-outfit font-bold text-white mb-2">+40</p>
              <p className="text-xs text-white/80 font-inter uppercase tracking-wider font-bold">Posições de trabalho</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 rounded-2xl text-center shadow-lg">
              <p className="text-3xl font-outfit font-bold text-white mb-2">+70</p>
              <p className="text-xs text-white/80 font-inter uppercase tracking-wider font-bold">Lugares no auditório</p>
            </div>
          </div>
        </div>
      </section>

      {/* Projetos em Captação */}
      <section id="projetos-captacao" className="py-24 px-6 bg-[#f4f4f4] text-[#1d1d1b]">
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-col items-center text-center fade-up mb-16">
            <h2
              className="text-5xl md:text-6xl lg:text-7xl font-black uppercase tracking-tighter leading-[0.9] mb-4 text-[#1d1d1b]"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              Projetos em <br className="md:hidden" />
              <span className="text-brand-orange">Captação</span>
            </h2>
            <p className="text-gray-600 text-lg md:text-xl max-w-2xl font-light">
              Iniciativas de grande impacto social e cultural que estão em fase de captação e estruturação. Junte-se a nós para transformar esses projetos em realidade.
            </p>
          </div>

          <div className="flex flex-col gap-20">
            {/* Projeto 1: FESTEC ITU */}
            <div className="flex flex-col lg:flex-row gap-12 items-center fade-up">
              <div className="lg:w-1/2 w-full order-2 lg:order-1">
                <div
                  className="relative aspect-[4/3] w-full rounded-[2rem] overflow-hidden shadow-2xl hover-3d transition-transform duration-500"
                  onMouseEnter={() => setFitiIsHovered(true)}
                  onMouseLeave={() => setFitiIsHovered(false)}
                >
                  <div className="overflow-hidden h-full" ref={fitiEmblaRef}>
                    <div className="flex h-full">
                      {[
                        '/images/fiti/praca-carmo.webp',
                        '/images/fiti/varvito-orquestra.webp',
                        '/images/fiti/bom-jesus-mapping.webp',
                        '/images/fiti/fama-imersiva.webp',
                        '/images/fiti/fabrica-design.webp'
                      ].map((src, i) => (
                        <div key={i} className="flex-[0_0_100%] min-w-0 relative h-full">
                          <img src={src} alt={`FITI Imagem ${i + 1}`} className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Navigation Arrows */}
                  <div
                    className={`absolute inset-0 flex items-center justify-between p-4 pointer-events-none transition-opacity duration-300 ${fitiIsHovered ? 'opacity-100' : 'opacity-0'
                      }`}
                  >
                    <button
                      onClick={fitiScrollPrev}
                      disabled={!fitiCanScrollPrev}
                      className="pointer-events-auto bg-white/20 backdrop-blur-md border border-white/40 text-white rounded-full p-2.5 shadow-lg hover:bg-white/40 disabled:opacity-30 transition-all z-10"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={fitiScrollNext}
                      disabled={!fitiCanScrollNext}
                      className="pointer-events-auto bg-white/20 backdrop-blur-md border border-white/40 text-white rounded-full p-2.5 shadow-lg hover:bg-white/40 disabled:opacity-30 transition-all z-10"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="lg:w-1/2 w-full order-1 lg:order-2 flex flex-col justify-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-orange/10 border border-brand-orange/20 text-brand-orange text-xs font-bold uppercase tracking-widest mb-6 w-fit max-w-full whitespace-normal leading-relaxed">
                  Festival de Inovação, Criatividade e Arte de Itu
                </div>
                <h3
                  className="text-4xl md:text-5xl font-black uppercase mb-6 text-[#1d1d1b]"
                  style={{ letterSpacing: '-.05em', fontFamily: 'Montserrat, sans-serif', lineHeight: 1 }}
                >
                  FITI
                </h3>
                <p className="text-lg text-gray-600 font-inter font-light leading-relaxed mb-6">
                  Um evento que transforma a cidade em palco e cenário para idéias e realizações de impacto em tecnologia, arte e cultura.

                </p>
                <p className="text-lg text-gray-600 font-inter font-light leading-relaxed mb-8">
                  Inteligência Artificial, Inovação aberta e Negócios se unem ao que há de mais inovador nas artes: Cinema, Teatro, Música, Gastronomia, Artes plásticas, transformando a cidade por 4 dias no melhor ponto de encontro para pessoas criativas e inovadoras, que promovem as mudanças positivas que o mundo precisa.

                </p>
                <Link to="/fiti" className="self-start px-8 py-4 bg-[#1d1d1b] text-white rounded-full font-bold uppercase tracking-wider text-sm hover:bg-brand-orange transition-colors">
                  Saiba mais sobre o FITI
                </Link>
              </div>
            </div>

            {/* Projeto 2: Plano Sequência */}
            <div className="flex flex-col lg:flex-row-reverse gap-12 items-center fade-up">
              <div className="lg:w-1/2 w-full">
                <div className="aspect-[4/3] w-full rounded-[2rem] overflow-hidden shadow-2xl hover-3d transition-transform duration-500">
                  <img src="/images/projeto_captacao/cinema.webp" alt="Plano Sequência - Academia de Cinema Popular Comunitário" className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" />
                </div>
              </div>
              <div className="lg:w-1/2 w-full flex flex-col justify-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-purple/10 border border-brand-purple/20 text-brand-purple text-xs font-bold uppercase tracking-widest mb-6 w-fit max-w-full whitespace-normal leading-relaxed">
                  Formação em Audiovisual
                </div>
                <h3
                  className="text-4xl md:text-5xl font-black uppercase mb-6 text-[#1d1d1b]"
                  style={{ letterSpacing: '-.05em', fontFamily: 'Montserrat, sans-serif', lineHeight: 1 }}
                >
                  Plano Sequência
                </h3>
                <p className="text-lg text-gray-600 font-inter font-light leading-relaxed mb-6">
                  Academia de cinema comunitário popular.
                  Um projeto de educação ágil para formação e capacitação em audiovisual e cinema.
                </p>
                <p className="text-lg text-gray-600 font-inter font-light leading-relaxed mb-8">

                  Laboratório experimental de audiovisual que tem como objetivo a democratização do acesso às metodologias de execução, a tecnologia e a equipamentos profissionais, promovendo formação técnica profissional para jovens e adultos em situação de vulnerabilidade econômica.
                </p>
                <p className="text-lg text-gray-600 font-inter font-light leading-relaxed mb-8">

                  Uma trilha de conhecimento prática de 120 horas (96 h em sete módulos e 24 h de produção final orientada) onde o aluno se torna autor e protagonista de suas próprias narrativas em vídeo, criando obras desde a pesquisa, roteiro, produção, edição até a exibição pública dos seus trabalhos.
                </p>


                <Link to="/plano-sequencia" className="self-start px-8 py-4 bg-[#1d1d1b] text-white rounded-full font-bold uppercase tracking-wider text-sm hover:bg-brand-purple transition-colors">
                  Conheça a academia
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Liderança e Conselho */}
      <section id="conselho" className="py-24 md:py-32 px-6 bg-[#1d1d1b] border-t border-gray-900 relative overflow-hidden">
        {/* Grafismos de fundo - com cor sobre fundo escuro */}
        <img src="/images/instituto/grafismos/grafis7.svg" alt="" loading="lazy" className="absolute top-1/3 left-1/4 w-[35rem] h-[35rem] pointer-events-none" style={{ opacity: 0.12, filter: 'invert(30%) sepia(90%) saturate(500%) hue-rotate(300deg)' }} />
        <img src="/images/instituto/grafismos/grafis8.svg" alt="" loading="lazy" className="absolute bottom-10 right-20 w-96 h-96 pointer-events-none" style={{ opacity: 0.15, filter: 'invert(50%) sepia(60%) saturate(400%) hue-rotate(250deg)' }} />

        <div className="container mx-auto max-w-7xl relative z-10">
          <div className="flex flex-col mb-16 border-b border-white/10 pb-8 fade-up text-center md:text-left">
            <h2 className="font-display text-5xl md:text-6xl lg:text-7xl font-black uppercase tracking-tighter text-white leading-[0.9] mb-4">
              Equipe
            </h2>
            <p className="text-white/60 text-lg md:text-xl max-w-2xl font-light">
              As pessoas que fazem acontecer, os líderes e conselheiros que guiam o Vila Tech rumo ao futuro da inovação na educação social.
            </p>
          </div>

          {/* Diretoria */}
          <div className="mb-20">
            <h3 className="font-display text-3xl md:text-4xl font-bold text-brand-teal uppercase mb-10 text-center fade-up">
              Diretoria
            </h3>
            <div className="flex flex-wrap justify-center gap-12">
              {diretoriaMembers.map((person, i) => (
                <div key={`dir-${i}`} className="conselho-card group cursor-pointer perspective-1000 hover-3d opacity-0 w-40 md:w-48">
                  <div className="aspect-[3/4] bg-gray-100 rounded-2xl mb-6 overflow-hidden relative border border-gray-200 group-hover:border-brand-teal/50 transition-colors shadow-md group-hover:shadow-xl">
                    <img src={person.img} alt={person.name} loading="lazy" className="w-full h-full object-cover grayscale opacity-80 group-hover:opacity-100 group-hover:grayscale-0 transition-all duration-700 ease-out" onError={(e) => { e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(person.name)}&background=e2e8f0&color=5dbeb5&size=512` }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-white group-hover:text-brand-teal transition-colors uppercase tracking-wide">{person.name}</h3>
                  <p className="text-xs font-bold tracking-widest text-brand-teal uppercase mt-1">{person.role}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Conselho Consultivo */}
          <div className="mb-20">
            <h3 className="font-display text-3xl md:text-4xl font-bold text-brand-orange uppercase mb-10 text-center fade-up">
              Conselho Consultivo
            </h3>
            <div className="flex justify-center items-start gap-3 sm:gap-4 md:gap-6 w-full overflow-x-auto md:overflow-visible pb-4">
              {consultivoMembers.map((person, i) => (
                <div key={`consul-${i}`} className="conselho-card group cursor-pointer perspective-1000 hover-3d opacity-0 flex-1 min-w-[120px] max-w-[192px]">
                  <div className="aspect-[3/4] bg-white/5 rounded-2xl mb-4 overflow-hidden relative border border-white/10 group-hover:border-brand-orange/50 transition-colors shadow-md group-hover:shadow-xl">
                    <img src={person.img} alt={person.name} loading="lazy" className="w-full h-full object-cover grayscale opacity-80 group-hover:opacity-100 group-hover:grayscale-0 transition-all duration-700 ease-out" onError={(e) => { e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(person.name)}&background=1d1d1b&color=ef7d00&size=512` }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                  </div>
                  <h3 className="font-display font-bold text-sm md:text-base lg:text-lg text-white group-hover:text-brand-orange transition-colors uppercase tracking-wide break-words leading-tight">{person.name}</h3>
                  <p className="text-[10px] md:text-xs font-bold tracking-widest text-brand-orange uppercase mt-2 leading-tight">{person.role}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Conselho Educacional */}
          <div>
            <h3 className="font-display text-3xl md:text-4xl font-bold text-brand-purple uppercase mb-10 text-center fade-up">
              Conselho Educacional
            </h3>
            <div className="flex flex-wrap justify-center gap-12">
              {educacionalMembers.map((person, i) => (
                <div key={`edu-${i}`} className="conselho-card group cursor-pointer perspective-1000 hover-3d opacity-0 w-40 md:w-48">
                  <div className="aspect-[3/4] bg-white/5 rounded-2xl mb-6 overflow-hidden relative border border-white/10 group-hover:border-brand-purple/50 transition-colors shadow-md group-hover:shadow-xl">
                    <img src={person.img} alt={person.name} loading="lazy" className="w-full h-full object-cover grayscale opacity-80 group-hover:opacity-100 group-hover:grayscale-0 transition-all duration-700 ease-out" onError={(e) => { e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(person.name)}&background=1d1d1b&color=864896&size=512` }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                  </div>
                  <h3 className="font-display font-bold text-sm text-white group-hover:text-brand-purple transition-colors uppercase tracking-wide">{person.name}</h3>
                  <p className="text-xs font-bold tracking-widest text-brand-purple uppercase mt-1">{person.role}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Partners
        bgClass="bg-[#1d1d1b]"
        title="Parceiros que acreditam no Instituto"
        description="Nossos parceiros são essenciais para manter as bolsas, eventos e a infraestrutura que transformam vidas por meio da educação e inovação tecnológica."
        label="Parceiros do Instituto"
        ctaText="Quero Apoiar o Instituto"
      />

      {/* Contato & Ajude a Construir */}
      <section id="contato" className="py-24 px-6 bg-gray-50 border-t border-gray-100">
        <div className="container mx-auto max-w-7xl">
          <div className="grid md:grid-cols-2 gap-16 md:gap-24">

            {/* CRM Form */}
            <div className="fade-up order-2 md:order-1">
              <h2 className="font-display text-4xl md:text-5xl font-black uppercase tracking-tighter text-[#1d1d1b] mb-10">Entre em Contato</h2>

              <form onSubmit={handleSubmit} className="p-8 rounded-2xl bg-white border border-gray-200 shadow-lg">
                {isSubmitted ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 rounded-full bg-brand-teal/20 flex items-center justify-center mx-auto mb-6">
                      <Check className="w-8 h-8 text-brand-teal" />
                    </div>
                    <h3 className="font-display text-xl text-[#1d1d1b] mb-2">Mensagem enviada!</h3>
                    <p className="text-gray-500 text-sm">Em breve entraremos em contato com você.</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-6 mb-6">
                      {/* Name */}
                      <div>
                        <label className="block text-gray-500 text-xs uppercase tracking-widest mb-2 font-bold">{contactFormConfig.nameLabel}</label>
                        <div className="relative">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            required
                            className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-[#1d1d1b] placeholder-gray-400 focus:border-brand-teal focus:outline-none transition-colors text-sm"
                            placeholder="Seu nome"
                          />
                        </div>
                      </div>

                      {/* Email */}
                      <div>
                        <label className="block text-gray-500 text-xs uppercase tracking-widest mb-2 font-bold">{contactFormConfig.emailLabel}</label>
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            required
                            className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-[#1d1d1b] placeholder-gray-400 focus:border-brand-teal focus:outline-none transition-colors text-sm"
                            placeholder="seu@email.com"
                          />
                        </div>
                      </div>

                      {/* Phone */}
                      <div>
                        <label className="block text-gray-500 text-xs uppercase tracking-widest mb-2 font-bold">{contactFormConfig.phoneLabel}</label>
                        <div className="relative">
                          <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            required
                            className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-[#1d1d1b] placeholder-gray-400 focus:border-brand-teal focus:outline-none transition-colors text-sm"
                            placeholder="(11) 00000-0000"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Interests */}
                    <div className="mb-6">
                      <label className="block text-gray-500 text-xs uppercase tracking-widest mb-3 font-bold">{contactFormConfig.interestLabel}</label>
                      <div className="flex flex-wrap gap-2">
                        {contactFormConfig.interests.map((interest) => (
                          <button
                            key={interest}
                            type="button"
                            onClick={() => handleInterestChange(interest)}
                            className={`px-3 py-1.5 rounded-full text-[10px] uppercase font-bold tracking-wider transition-all duration-300 ${formData.interests.includes(interest)
                              ? 'bg-brand-teal text-white'
                              : 'bg-gray-100 text-gray-500 border border-gray-200 hover:border-brand-teal/50'
                              }`}
                          >
                            {interest}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Message */}
                    <div className="mb-8">
                      <label className="block text-gray-500 text-xs uppercase tracking-widest mb-2 font-bold">{contactFormConfig.messageLabel}</label>
                      <div className="relative">
                        <MessageSquare className="absolute left-4 top-4 w-4 h-4 text-gray-400" />
                        <textarea
                          name="message"
                          value={formData.message}
                          onChange={handleInputChange}
                          rows={3}
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-[#1d1d1b] placeholder-gray-400 focus:border-brand-teal focus:outline-none transition-colors resize-none text-sm"
                          placeholder="Conte-nos mais..."
                        />
                      </div>
                    </div>

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex items-center justify-center gap-2 px-8 py-4 bg-brand-teal text-white font-display text-xs uppercase tracking-widest rounded-xl hover:bg-[#1d1d1b] transition-colors duration-300 disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Enviando...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          {contactFormConfig.submitText}
                        </>
                      )}
                    </button>
                  </>
                )}
              </form>
            </div>

            {/* Donation Card */}
            <div className="bg-brand-teal group p-10 md:p-16 flex flex-col justify-center fade-up relative overflow-hidden rounded-2xl md:order-2 order-1 shadow-2xl shadow-brand-teal/10 border border-brand-teal/50">
              <div className="absolute inset-0 bg-[url('/images/Arvore1.png')] bg-cover bg-center opacity-30 scale-100 group-hover:scale-[1.05] transition-transform duration-1000 mix-blend-multiply" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#023B33]/80 to-transparent mix-blend-multiply" />
              <div className="absolute inset-0 bg-black/5 mix-blend-overlay" />
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="font-display text-5xl md:text-6xl lg:text-7xl font-black uppercase tracking-tighter text-[#023B33] mb-6 leading-[0.85]">
                  Ajude a<br />Construir<br />O Amanhã
                </h2>
                <p className="text-[#023B33]/90 font-medium mb-10 max-w-sm text-lg leading-snug">
                  Sua doação impulsiona bolsas de estudo, equipamentos e infraestrutura para talentos em vulnerabilidade social.
                </p>
                <Link
                  to="/doar"
                  className="inline-flex items-center justify-center px-10 py-4 bg-[#023B33] text-white font-bold uppercase tracking-widest text-sm hover:bg-black transition-colors rounded-sm"
                >
                  Fazer Doação
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Localização */}
      <section className="py-24 px-6 bg-white border-t border-gray-100">
        <div className="container mx-auto max-w-7xl">
          <div className="grid md:grid-cols-2 gap-16 md:gap-24 items-center">
            <div className="fade-up">
              <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter text-[#1d1d1b] mb-16">Localização</h2>

              <div className="mb-10">
                <p className="text-brand-teal text-xs font-bold tracking-widest uppercase mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4" /> Endereço
                </p>
                <p className="text-gray-700 text-xl font-light leading-relaxed">
                  R. Francisco José Ferreira Sampaio, 90<br />
                  Itu, SP - 13303-536
                </p>
              </div>

              <div>
                <p className="text-brand-teal text-xs font-bold tracking-widest uppercase mb-3">Horário</p>
                <p className="text-gray-700 text-xl font-light leading-relaxed">
                  Segunda a Sexta<br />
                  09:00 - 18:00
                </p>
              </div>
            </div>

            <div className="fade-up rounded-3xl overflow-hidden border border-gray-200 shadow-xl hover:shadow-2xl transition-shadow duration-700">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3663.639727409419!2d-47.30058912384918!3d-23.32882205310384!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94cf50a0f3eb3463%3A0xc6cb5a329dbe06af!2sR.%20Francisco%20Jos%C3%A9%20Ferreira%20Sampaio%2C%2090%20-%20Itu%20Novo%20Centro%2C%20Itu%20-%20SP%2C%2013303-536!5e0!3m2!1spt-BR!2sbr!4v1709848247900!5m2!1spt-BR!2sbr"
                width="100%"
                height="450"
                style={{ border: 0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full"
                title="Localização do Instituto Vila Tech"
              />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
