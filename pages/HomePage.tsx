
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SectionTitle from '../components/SectionTitle';
import { MOCK_COMERCIOS, MOCK_NOTICIAS } from '../constants';

const slides = [
    {
        id: 1,
        title: <>NA SUA RUA, <span className="text-brand-yellow">NA SUA CASA.</span></>,
        subtitle: "Conectando você ao melhor do seu bairro.",
        imageUrl: "https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&q=80&w=1200",
        cta1_text: "Explorar Guia",
        cta1_link: "/guia-comercial",
    },
    {
        id: 2,
        title: <>O COMÉRCIO <span className="text-brand-yellow">LOCAL</span> É AQUI</>,
        subtitle: "Encontre tudo o que você precisa a poucos passos.",
        imageUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=1200",
        cta1_text: "Anuncie Agora",
        cta1_link: "/anuncie",
    }
];

const HomePage: React.FC = () => {
    const [currentSlide, setCurrentSlide] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div>
            {/* Hero Banner */}
            <div className="relative h-[550px] bg-black overflow-hidden">
                {slides.map((slide, index) => (
                    <div key={slide.id} className={`absolute inset-0 transition-opacity duration-1000 ${index === currentSlide ? 'opacity-100' : 'opacity-0'}`}>
                        <img src={slide.imageUrl} className="w-full h-full object-cover opacity-60" alt="" />
                        <div className="absolute inset-0 flex flex-col justify-center items-center text-center p-4">
                            <h1 className="text-white text-5xl md:text-7xl font-black mb-4 uppercase italic">
                                {slide.title}
                            </h1>
                            <p className="text-brand-yellow text-xl md:text-2xl font-bold mb-8">
                                {slide.subtitle}
                            </p>
                            <Link to={slide.cta1_link} className="bg-brand-blue text-white px-10 py-4 rounded-full font-black text-xl hover:bg-blue-600 transition transform hover:scale-105 shadow-2xl">
                                {slide.cta1_text}
                            </Link>
                        </div>
                    </div>
                ))}
            </div>

            {/* Categorias em destaque */}
            <div className="py-20 bg-white">
                <div className="container mx-auto px-4">
                    <SectionTitle title="Destaques do Bairro" subtitle="O que há de melhor perto de você" />
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {MOCK_COMERCIOS.map(c => (
                            <div key={c.id} className="group relative bg-brand-dark rounded-xl overflow-hidden h-64 shadow-xl">
                                <img src={c.imageUrl} className="w-full h-full object-cover opacity-70 group-hover:opacity-40 transition" alt="" />
                                <div className="absolute inset-0 p-6 flex flex-col justify-end">
                                    <h3 className="text-brand-yellow font-black text-xl uppercase italic">{c.name}</h3>
                                    <p className="text-white text-sm">{c.category}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* CTA Final */}
            <div className="bg-brand-blue py-20 text-center">
                <div className="container mx-auto px-4">
                    <h2 className="text-white text-4xl font-black mb-6 uppercase italic">Faça parte da nossa rede comunitária!</h2>
                    <Link to="/cadastro" className="bg-brand-yellow text-brand-dark px-12 py-5 rounded-full font-black text-2xl hover:bg-white transition inline-block shadow-2xl">
                        CADASTRAR MEU NEGÓCIO
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default HomePage;