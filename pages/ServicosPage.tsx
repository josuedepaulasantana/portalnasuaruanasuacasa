
import React from 'react';
import SectionTitle from '../components/SectionTitle';

const ServicosPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
      <SectionTitle title="Serviços para Comerciantes" subtitle="Potencialize seu negócio local" />
      <div className="max-w-2xl mx-auto">
        <p className="text-brand-gray">
          Em breve, ofereceremos serviços de marketing digital, criação de artes e gestão de tráfego para ajudar os comércios do bairro a crescer e alcançar mais clientes.
        </p>
        <p className="text-brand-gray mt-4">
          Fique de olho nesta página para mais novidades!
        </p>
      </div>
    </div>
  );
};

export default ServicosPage;
