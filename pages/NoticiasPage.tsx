
import React from 'react';
import { MOCK_NOTICIAS } from '../constants';
import { Noticia } from '../types';
import SectionTitle from '../components/SectionTitle';

const NoticiaCard: React.FC<{ noticia: Noticia }> = ({ noticia }) => (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col md:flex-row">
        <img src={noticia.imageUrl} alt={noticia.title} className="w-full md:w-1/3 h-48 md:h-auto object-cover" />
        <div className="p-6 flex flex-col justify-between">
            <div>
                <span className={`text-xs font-semibold uppercase ${noticia.type === 'Denúncia' ? 'text-red-500' : 'text-brand-blue'}`}>{noticia.type}</span>
                <h3 className="font-bold text-xl text-brand-dark mt-2">{noticia.title}</h3>
                <p className="text-brand-gray text-sm mt-2">{noticia.summary}</p>
            </div>
            <div className="text-xs text-gray-500 mt-4">
                Por {noticia.author} em {noticia.date}
            </div>
        </div>
    </div>
);

const NoticiasPage: React.FC = () => {
    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <SectionTitle title="Denúncias & Notícias" subtitle="Fique por dentro do que acontece na sua comunidade" />
            <div className="space-y-8">
                {MOCK_NOTICIAS.map((noticia) => (
                    <NoticiaCard key={noticia.id} noticia={noticia} />
                ))}
            </div>
        </div>
    );
};

export default NoticiasPage;
