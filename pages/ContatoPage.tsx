
import React from 'react';
import SectionTitle from '../components/SectionTitle';

const ContatoPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
      <SectionTitle title="Contato" subtitle="Fale conosco e participe da comunidade" />
      <div className="max-w-2xl mx-auto">
        <p className="text-brand-gray">
          Tem uma sugestão, denúncia ou quer anunciar no nosso portal?
        </p>
        <p className="text-brand-dark font-semibold mt-4">
          Envie um e-mail para: contato@nasuaruanasuacasa.com.br
        </p>
      </div>
    </div>
  );
};

export default ContatoPage;
