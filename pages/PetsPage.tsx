
import React from 'react';
import { MOCK_PETS } from '../constants';
import { Pet } from '../types';
import SectionTitle from '../components/SectionTitle';

const PetCard: React.FC<{ pet: Pet }> = ({ pet }) => (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 flex flex-col">
        <div className="relative">
            <img src={pet.imageUrl} alt={pet.name} className="w-full h-64 object-cover" />
            <span className={`absolute top-2 right-2 px-3 py-1 rounded-full text-white text-sm font-bold ${pet.status === 'Adoção' ? 'bg-green-500' : 'bg-red-500'}`}>
                {pet.status}
            </span>
        </div>
        <div className="p-6 flex flex-col flex-grow">
            <h3 className="font-bold text-2xl text-brand-dark">{pet.name}</h3>
            <p className="text-brand-gray mt-1">{pet.breed}, {pet.age}</p>
            <button className="mt-4 w-full bg-brand-yellow text-brand-dark font-bold py-2 px-4 rounded-md hover:bg-yellow-300 transition duration-300">
                Mais Informações
            </button>
        </div>
    </div>
);

const PetsPage: React.FC = () => {
    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <SectionTitle title="Pets & Adoção" subtitle="Encontre um novo amigo ou ajude um pet a voltar para casa" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {MOCK_PETS.map((pet) => (
                    <PetCard key={pet.id} pet={pet} />
                ))}
            </div>
        </div>
    );
};

export default PetsPage;
