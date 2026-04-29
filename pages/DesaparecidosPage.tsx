
import React from 'react';
import { MOCK_DESAPARECIDOS } from '../constants';
import { PessoaDesaparecida } from '../types';
import SectionTitle from '../components/SectionTitle';

const PessoaCard: React.FC<{ pessoa: PessoaDesaparecida }> = ({ pessoa }) => (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3">
            <div className="md:col-span-1">
                <img src={pessoa.imageUrl} alt={pessoa.name} className="w-full h-full object-cover" />
            </div>
            <div className="md:col-span-2 p-6">
                <h3 className="font-bold text-2xl text-red-600">DESAPARECIDO(A)</h3>
                <h4 className="font-semibold text-xl text-brand-dark mt-2">{pessoa.name}, {pessoa.age} anos</h4>
                <p className="text-brand-gray mt-4">
                    <strong>Visto por último em:</strong> {pessoa.lastSeen}
                </p>
                <p className="mt-4 text-sm text-brand-gray">
                    Se você tiver qualquer informação, por favor, entre em contato com as autoridades locais ou com a família. Sua ajuda é crucial.
                </p>
                <button className="mt-6 bg-red-600 text-white font-bold py-2 px-4 rounded-md hover:bg-red-700 transition duration-300">
                    Tenho Informações
                </button>
            </div>
        </div>
    </div>
);

const DesaparecidosPage: React.FC = () => {
    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <SectionTitle title="Pessoas Desaparecidas" subtitle="Ajude a encontrar quem está fazendo falta" />
            <div className="space-y-8 max-w-4xl mx-auto">
                {MOCK_DESAPARECIDOS.map((pessoa) => (
                    <PessoaCard key={pessoa.id} pessoa={pessoa} />
                ))}
            </div>
        </div>
    );
};

export default DesaparecidosPage;
