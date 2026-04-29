
import React, { useState, useEffect, useMemo } from 'react';
import { Comercio } from '../types';
import SectionTitle from '../components/SectionTitle';
import { MOCK_COMERCIOS } from '../constants';

const ComercioCard: React.FC<{ comercio: Comercio }> = ({ comercio }) => (
  <div className="bg-white rounded-lg shadow-lg overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 flex flex-col">
    <img src={comercio.imageUrl} alt={comercio.name} className="w-full h-48 object-cover" />
    <div className="p-6 flex flex-col flex-grow">
      <span className="text-xs font-semibold text-brand-blue uppercase">{comercio.category}</span>
      <h3 className="font-bold text-xl text-brand-dark mt-2">{comercio.name}</h3>
      <p className="text-brand-gray text-sm mt-2 flex-grow">{comercio.description}</p>
      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-sm text-brand-gray">{comercio.address}</p>
      </div>
    </div>
  </div>
);

const GuiaComercialPage: React.FC = () => {
  const [comercios, setComercios] = useState<Comercio[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    const storedComercios = JSON.parse(localStorage.getItem('comercios') || '[]');
    setComercios(storedComercios.length > 0 ? storedComercios : MOCK_COMERCIOS);
  }, []);
  
  const uniqueCategories = useMemo(() => {
    const categories = new Set(comercios.map(c => c.category));
    return Array.from(categories);
  }, [comercios]);

  const filteredComercios = useMemo(() => {
    return comercios.filter(comercio => {
      const matchesSearch = comercio.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory ? comercio.category === selectedCategory : true;
      return matchesSearch && matchesCategory;
    });
  }, [comercios, searchTerm, selectedCategory]);

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SectionTitle title="Guia Comercial" subtitle="Encontre os melhores comércios e serviços locais" />
      
      <div className="mb-8 p-4 bg-white rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-center">
          <input 
            type="text" 
            placeholder="Nome do comércio..." 
            className="w-full p-2 border border-gray-300 rounded-md"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select 
            className="w-full p-2 border border-gray-300 rounded-md"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">Todas as categorias</option>
            {uniqueCategories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          <button 
            className="bg-brand-gray text-white font-bold py-2 px-4 rounded-md hover:bg-gray-600 transition duration-300 lg:col-span-1"
            onClick={() => { setSearchTerm(''); setSelectedCategory(''); }}
          >
            Limpar Filtros
          </button>
        </div>
      </div>

      {filteredComercios.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredComercios.map((comercio) => (
            <ComercioCard key={comercio.id} comercio={comercio} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
            <p className="text-brand-gray text-lg">Nenhum comércio encontrado com os filtros selecionados.</p>
        </div>
      )}
    </div>
  );
};

export default GuiaComercialPage;
