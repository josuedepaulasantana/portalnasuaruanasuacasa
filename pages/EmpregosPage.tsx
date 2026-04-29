
import React from 'react';
import { MOCK_VAGAS } from '../constants';
import { Vaga } from '../types';
import SectionTitle from '../components/SectionTitle';

const VagaCard: React.FC<{ vaga: Vaga }> = ({ vaga }) => (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden p-6 flex items-center space-x-4 transform hover:-translate-y-1 transition-transform duration-300">
        <img src={vaga.imageUrl} alt={vaga.company} className="w-16 h-16 rounded-full object-cover"/>
        <div className="flex-1">
            <h3 className="font-bold text-lg text-brand-dark">{vaga.title}</h3>
            <p className="text-brand-gray text-sm">{vaga.company}</p>
            <div className="mt-2 flex items-center text-xs text-gray-500 gap-4">
                <span>{vaga.location}</span>
                <span className="bg-blue-100 text-brand-blue px-2 py-0.5 rounded-full font-semibold">{vaga.type}</span>
            </div>
        </div>
        <button className="bg-brand-blue text-white font-bold py-2 px-4 rounded-md text-sm hover:bg-blue-700 transition duration-300">
            Ver Vaga
        </button>
    </div>
);


const EmpregosPage: React.FC = () => {
    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <SectionTitle title="Empregos & Serviços" subtitle="Oportunidades de trabalho e serviços na sua região" />
             <div className="text-center mb-8">
                <button className="bg-brand-yellow text-brand-dark font-bold py-3 px-6 rounded-md hover:bg-yellow-300 transition duration-300">
                    Anunciar uma Vaga
                </button>
            </div>
            <div className="space-y-6 max-w-4xl mx-auto">
                {MOCK_VAGAS.map((vaga) => (
                    <VagaCard key={vaga.id} vaga={vaga} />
                ))}
            </div>
        </div>
    );
};

export default EmpregosPage;
