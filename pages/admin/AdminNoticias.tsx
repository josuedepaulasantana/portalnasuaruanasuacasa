
import React, { useState, useEffect } from 'react';
import { Noticia } from '../../types';

const AdminNoticias: React.FC = () => {
  const [noticias, setNoticias] = useState<Noticia[]>([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('noticias') || '[]');
    setNoticias(stored);
  }, []);

  const handleDelete = (id: number) => {
    if(window.confirm('Tem certeza que deseja excluir esta notícia?')) {
        const updated = noticias.filter(n => n.id !== id);
        setNoticias(updated);
        localStorage.setItem('noticias', JSON.stringify(updated));
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-brand-dark">Gerenciar Notícias & Denúncias</h2>
        <button className="bg-brand-blue text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700 transition">
            + Adicionar Nova
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border">
          <thead className="bg-gray-100">
            <tr>
              <th className="py-2 px-4 border-b text-left">Título</th>
              <th className="py-2 px-4 border-b text-left">Autor</th>
              <th className="py-2 px-4 border-b text-left">Tipo</th>
              <th className="py-2 px-4 border-b text-left">Ações</th>
            </tr>
          </thead>
          <tbody>
            {noticias.map(item => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="py-2 px-4 border-b">{item.title}</td>
                <td className="py-2 px-4 border-b">{item.author}</td>
                <td className="py-2 px-4 border-b">
                    <span className={`px-2 py-1 text-xs rounded-full font-semibold ${item.type === 'Denúncia' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                        {item.type}
                    </span>
                </td>
                <td className="py-2 px-4 border-b">
                  <button className="text-sm bg-yellow-400 text-white py-1 px-2 rounded mr-2 hover:bg-yellow-500">Editar</button>
                  <button onClick={() => handleDelete(item.id)} className="text-sm bg-red-500 text-white py-1 px-2 rounded hover:bg-red-600">Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminNoticias;
