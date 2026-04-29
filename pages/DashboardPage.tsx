
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import SectionTitle from '../components/SectionTitle';
import { Link } from 'react-router-dom';
import { Comercio } from '../types';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [meusAnuncios, setMeusAnuncios] = useState<Comercio[]>([]);

  useEffect(() => {
    if (user) {
      const allComercios: Comercio[] = JSON.parse(localStorage.getItem('comercios') || '[]');
      // In a real app, ads would be linked to a userId. Here we simulate it.
      // For this mock, we'll just show the latest additions as if they belong to the user.
      const userAnuncios = allComercios.filter(c => c.userId === user.id);
      setMeusAnuncios(userAnuncios);
    }
  }, [user]);


  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SectionTitle title={`Bem-vindo(a), ${user?.name}!`} subtitle="Este é o seu painel da comunidade." />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
            <div className="bg-white p-8 rounded-lg shadow-lg">
                <h3 className="text-xl font-bold text-brand-dark mb-4">Acesso Rápido</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Link to="/guia-comercial" className="p-4 bg-blue-100 text-center rounded-lg hover:bg-blue-200 transition">
                        <h4 className="font-semibold text-brand-blue">Guia Comercial</h4>
                        <p className="text-sm text-gray-600">Explore os negócios locais</p>
                    </Link>
                    <Link to="/noticias" className="p-4 bg-yellow-100 text-center rounded-lg hover:bg-yellow-200 transition">
                        <h4 className="font-semibold text-yellow-800">Últimas Notícias</h4>
                        <p className="text-sm text-gray-600">Veja o que acontece</p>
                    </Link>
                    <Link to="/empregos" className="p-4 bg-green-100 text-center rounded-lg hover:bg-green-200 transition">
                        <h4 className="font-semibold text-green-800">Vagas de Emprego</h4>
                        <p className="text-sm text-gray-600">Encontre oportunidades</p>
                    </Link>
                </div>

                <div className="mt-8 border-t pt-6">
                    <h3 className="text-xl font-bold text-brand-dark mb-4">Publique na Comunidade</h3>
                    <p className="text-brand-gray mb-4">Tem um comércio, serviço ou vaga para compartilhar?</p>
                    <Link to="/anuncie" className="bg-brand-yellow text-brand-dark font-bold py-2 px-6 rounded-md hover:bg-yellow-300 transition duration-300">
                        Anunciar Agora
                    </Link>
                </div>
            </div>
        </div>

        <div className="lg:col-span-1">
             <div className="bg-white p-8 rounded-lg shadow-lg h-full">
                <h3 className="text-xl font-bold text-brand-dark mb-4">Meus Anúncios</h3>
                {meusAnuncios.length > 0 ? (
                    <ul className="space-y-3">
                        {meusAnuncios.map(anuncio => (
                            <li key={anuncio.id} className="p-3 bg-gray-50 rounded-md">
                                <p className="font-semibold text-brand-dark">{anuncio.name}</p>
                                <p className="text-sm text-brand-gray">{anuncio.category}</p>
                                <p className="text-xs text-gray-500">{anuncio.address}</p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-brand-gray text-sm">Você ainda não criou nenhum anúncio. <Link to="/anuncie" className="text-brand-blue hover:underline">Crie seu primeiro anúncio agora!</Link></p>
                )}
             </div>
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;
