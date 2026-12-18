import { useEffect, useState } from 'react';
import useLenis from '../hooks/useLenis';
import { useLocation } from 'react-router-dom';
import TopNavigation from '../components/TopNavigation';
import CoworkingHero from '../sections/coworking-page/CoworkingHero';
import CoworkingFeatures from '../sections/coworking-page/CoworkingFeatures';
import CoworkingSpaces from '../sections/coworking-page/CoworkingSpaces';
import CoworkingQuoteForm from '../sections/coworking-page/CoworkingQuoteForm';
import CoworkingTeams from '../sections/coworking-page/CoworkingTeams';
import CoworkingLocalizacao from '../sections/coworking-page/CoworkingLocalizacao';
import CoworkingFAQ from '../sections/coworking-page/CoworkingFAQ';
import Footer from '../sections/Footer';
import SEO from '../components/SEO';

const CoworkingPage = () => {
  useLenis();
  const location = useLocation();
  const [spaceType, setSpaceType] = useState('');

  const requestQuote = (requestedSpaceType: string) => {
    setSpaceType(requestedSpaceType);
    document.getElementById('cotacao')?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.substring(1);
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 500); 
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.hash, location.pathname]); 

  return (
    <div className="bg-void-black min-h-screen">
      <SEO
        title="Coworking em Itu a partir de R$ 20/hora | Vila Tech Hub"
        description="Coworking em Itu a partir de R$ 20,00/hora: estações de trabalho, salas de reunião para até 8 pessoas e auditório no Itu Novo Centro. Por hora, dia ou mês, sem fidelidade."
      />
      
      <TopNavigation variant="coworking" />

      <main>
        <CoworkingHero />
        <CoworkingFeatures />
        <CoworkingSpaces onRequestQuote={requestQuote} />
        <CoworkingTeams onRequestQuote={requestQuote} />
        <CoworkingLocalizacao />
        <CoworkingFAQ />

        <CoworkingQuoteForm spaceType={spaceType} onSpaceTypeChange={setSpaceType} />
      </main>

      <Footer />
    </div>
  );
};

export default CoworkingPage;
