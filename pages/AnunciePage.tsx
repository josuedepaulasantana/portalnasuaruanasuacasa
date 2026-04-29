
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SectionTitle from '../components/SectionTitle';
import { useAuth } from '../hooks/useAuth';
import { Comercio } from '../types';

const AnunciePage: React.FC = () => {
    const [empresa, setEmpresa] = useState('');
    const [endereco, setEndereco] = useState('');
    const [telefone, setTelefone] = useState('');
    const [whatsapp, setWhatsapp] = useState('');
    const [categoria, setCategoria] = useState('');
    const [descricao, setDescricao] = useState('');
    const [imageBase64, setImageBase64] = useState('');
    const [imagePreview, setImagePreview] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const navigate = useNavigate();
    const { user } = useAuth();

    useEffect(() => {
        // Função de limpeza para revogar a URL do objeto de imagem e evitar vazamentos de memória.
        return () => {
            if (imagePreview) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            // Set preview
            setImagePreview(URL.createObjectURL(file));

            // Convert to Base64
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                setImageBase64(reader.result as string);
            };
            reader.onerror = (error) => {
                console.error("Error converting file to Base64", error);
            };
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!user) {
            alert('Você precisa estar logado para criar um anúncio.');
            navigate('/login');
            return;
        }

        const newAnuncio: Comercio = {
            id: Date.now(),
            name: empresa,
            address: endereco,
            description: descricao,
            category: categoria,
            imageUrl: imageBase64 || 'https://picsum.photos/400/300?random=' + Date.now(),
            userId: user.id, // Link ad to user
            phone: telefone,
            whatsapp: whatsapp
        };

        const existingComercios: Comercio[] = JSON.parse(localStorage.getItem('comercios') || '[]');
        localStorage.setItem('comercios', JSON.stringify([...existingComercios, newAnuncio]));

        setSuccessMessage('Anúncio enviado com sucesso! Redirecionando...');
        
        setTimeout(() => {
            navigate('/dashboard');
        }, 2000);
    };

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <SectionTitle title="Anuncie seu Negócio" subtitle="Preencha o formulário para destacar sua empresa no portal" />
            <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-lg">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {successMessage && <div className="bg-green-100 text-green-700 p-4 rounded text-center">{successMessage}</div>}
                    
                    <div>
                        <label className="block text-brand-gray text-sm font-bold mb-2" htmlFor="empresa">
                            Nome da Empresa
                        </label>
                        <input id="empresa" type="text" value={empresa} onChange={(e) => setEmpresa(e.target.value)} className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue" required />
                    </div>
                    
                    <div>
                        <label className="block text-brand-gray text-sm font-bold mb-2" htmlFor="categoria">
                            Categoria
                        </label>
                        <select id="categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)} className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue" required>
                            <option value="" disabled>Selecione uma categoria</option>
                            <option value="Alimentação">Alimentação</option>
                            <option value="Mercados">Mercados</option>
                            <option value="Oficinas">Oficinas</option>
                            <option value="Beleza/Saúde">Beleza/Saúde</option>
                            <option value="Serviços Domésticos">Serviços Domésticos</option>
                            <option value="Serviços Gerais">Serviços Gerais</option>
                        </select>
                    </div>

                     <div>
                        <label className="block text-brand-gray text-sm font-bold mb-2" htmlFor="endereco">
                            Endereço
                        </label>
                        <input id="endereco" type="text" value={endereco} onChange={(e) => setEndereco(e.target.value)} className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue" required />
                    </div>
                    
                    <div>
                        <label className="block text-brand-gray text-sm font-bold mb-2" htmlFor="descricao">
                            Descrição
                        </label>
                        <textarea id="descricao" value={descricao} onChange={(e) => setDescricao(e.target.value)} rows={4} className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue" required />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                           <label className="block text-brand-gray text-sm font-bold mb-2" htmlFor="telefone">Telefone</label>
                           <input id="telefone" type="tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue" />
                        </div>
                        <div>
                           <label className="block text-brand-gray text-sm font-bold mb-2" htmlFor="whatsapp">WhatsApp</label>
                           <input id="whatsapp" type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue" required />
                        </div>
                    </div>

                    <div>
                        <label className="block text-brand-gray text-sm font-bold mb-2">Imagem Principal</label>
                        <div className="mt-1 flex items-center gap-4">
                            {imagePreview ? (
                                <img src={imagePreview} alt="Prévia" className="w-24 h-24 object-cover rounded-md" />
                            ) : (
                                <div className="w-24 h-24 bg-gray-100 rounded-md flex items-center justify-center text-gray-400">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                </div>
                            )}
                            <label htmlFor="file-upload" className="cursor-pointer bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
                                <span>Escolher arquivo</span>
                                <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
                            </label>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">Envie a foto principal do seu negócio (PNG, JPG).</p>
                    </div>

                    <button type="submit" className="w-full bg-brand-blue text-white font-bold py-3 px-4 rounded-md hover:bg-blue-800 transition duration-300 disabled:bg-gray-400" disabled={!!successMessage}>
                        {successMessage ? 'Enviando...' : 'Enviar Anúncio'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AnunciePage;