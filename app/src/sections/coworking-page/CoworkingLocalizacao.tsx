import { MapPin, Clock, Car } from 'lucide-react';

const ENDERECO = 'Rua Francisco José Ferreira Sampaio, 90';
const BAIRRO = 'Itu Novo Centro · Itu/SP · CEP 13303-536';
const MAPA =
  'https://www.google.com/maps/search/?api=1&query=Rua+Francisco+Jos%C3%A9+Ferreira+Sampaio%2C+90+-+Itu+Novo+Centro%2C+Itu+-+SP';

// Só distâncias já publicadas nos anúncios e conferidas.
const DISTANCIAS = [
  { cidade: 'Salto', tempo: '11 minutos' },
  { cidade: 'Sorocaba', tempo: '25 minutos' },
];

const CoworkingLocalizacao = () => {
  return (
    <section
      id="localizacao"
      className="py-24 bg-void-black text-white relative border-t border-white/5"
    >
      <div className="max-w-5xl mx-auto px-6">
        <h2 className="font-display font-bold text-3xl md:text-5xl mb-6">
          Onde fica o coworking
        </h2>
        <div className="w-24 h-1 bg-brand-cyan rounded-full mb-12" />

        <div className="grid md:grid-cols-2 gap-10">
          <div>
            <div className="flex gap-4 mb-8">
              <MapPin className="w-6 h-6 text-brand-cyan shrink-0 mt-1" />
              <div>
                <p className="font-display font-semibold text-lg">{ENDERECO}</p>
                <p className="text-white/70 font-sans">{BAIRRO}</p>
                <a
                  href={MAPA}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-3 text-brand-cyan font-syne font-semibold hover:underline"
                >
                  Ver no Google Maps
                </a>
              </div>
            </div>

            <div className="flex gap-4 mb-8">
              <Car className="w-6 h-6 text-brand-cyan shrink-0 mt-1" />
              <div>
                <p className="font-display font-semibold text-lg">Estacione, entre e trabalhe</p>
                <p className="text-white/70 font-sans leading-relaxed">
                  O hub fica no Itu Novo Centro, com acesso direto pela avenida e sem
                  trânsito de centro antigo.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <Clock className="w-6 h-6 text-brand-cyan shrink-0 mt-1" />
              <div>
                <p className="font-display font-semibold text-lg">Visita sem compromisso</p>
                <p className="text-white/70 font-sans leading-relaxed">
                  Agende um horário e conheça as estações, as salas e o auditório antes
                  de escolher qualquer plano.
                </p>
              </div>
            </div>
          </div>

          <div>
            <p className="font-display font-semibold text-lg mb-5">
              Quanto tempo de carro até aqui
            </p>
            <ul className="space-y-3">
              {DISTANCIAS.map((d) => (
                <li
                  key={d.cidade}
                  className="flex items-center justify-between border-b border-white/10 pb-3 font-sans"
                >
                  <span className="text-white/90">{d.cidade}</span>
                  <span className="text-brand-cyan font-syne font-semibold">{d.tempo}</span>
                </li>
              ))}
            </ul>
            <p className="text-white/50 text-sm font-sans mt-5 leading-relaxed">
              Tempos aproximados de carro, fora do horário de pico. Também recebemos
              quem vem de Porto Feliz, Cabreúva, Indaiatuba e Jundiaí.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CoworkingLocalizacao;
