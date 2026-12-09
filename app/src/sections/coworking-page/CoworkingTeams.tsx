import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Atalho para quem procura posição fixa, sala privativa ou escritório para equipe.
 * Usa só o que o site já oferece: Mesa Fixa Exclusiva e cotação por número de pessoas e período.
 */
const CoworkingTeams = ({ onRequestQuote }: { onRequestQuote: (spaceType: string) => void }) => (
  <section id="salas-privativas" className="scroll-mt-24 py-14 border-b border-white/5 bg-[#080808] relative z-10">
    <div className="max-w-7xl mx-auto px-6 md:px-12">
      <div className="max-w-3xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-1 rounded-full bg-[#378ADD]" />
          <span className="text-xs font-syne font-bold uppercase tracking-[0.25em] text-[#378ADD]">
            POSIÇÃO FIXA E EQUIPES
          </span>
        </div>
        <h2 className="text-3xl md:text-4xl font-syne font-bold text-white mb-3">
          Mesa fixa e espaço para a sua equipe
        </h2>
        <p className="text-lg text-gray-300 font-light mb-6">
          Procurando sala privativa ou escritório para a equipe? Conte na cotação quantas pessoas e por quanto tempo:
          a equipe do Vila Tech Hub responde com as opções disponíveis no espaço.
        </p>
        <ul className="space-y-3 mb-8 text-gray-400">
          <li className="flex items-start gap-2">
            <span className="text-[#378ADD] mt-1">•</span>
            Mesa Fixa Exclusiva: sua posição todos os dias, com gaveteiro privativo com chave.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[#378ADD] mt-1">•</span>
            Planos mensal, semestral ou anual.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[#378ADD] mt-1">•</span>
            Salas de reunião e auditório no mesmo endereço, para reuniões, treinamentos e eventos da equipe.
          </li>
        </ul>
        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={() => onRequestQuote('Estação de Trabalho')}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-[#378ADD] text-white font-syne font-bold text-sm uppercase tracking-widest hover:bg-white hover:text-[#378ADD] transition-all duration-300"
          >
            Pedir cotação para equipe
          </button>
          <Link
            to="/coworking/estacoes-de-trabalho"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/20 bg-white/5 text-white font-syne font-semibold text-sm uppercase tracking-wider hover:bg-white/10 transition-colors"
          >
            Ver a Mesa Fixa Exclusiva <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default CoworkingTeams;
