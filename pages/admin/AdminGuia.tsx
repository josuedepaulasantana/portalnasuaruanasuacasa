
import React, { useState, useEffect } from 'react';
import { Comercio } from '../../types';

const AdminGuia: React.FC = () => {
  const [comercios, setComercios] = useState<Comercio[]>([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('comercios') || '[]');
    setComercios(stored);
  }, []);

  const handleDelete = (id: number) => {
    if (window.confirm('Tem certeza que deseja excluir este item?')) {
        const updated = comercios.filter(c => c.id !== id);
        setComercios(updated);
        localStorage.setItem('comercios', JSON.stringify(updated));
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-brand-dark">Gerenciar Guia Comercial</h2>
        <button className="bg-brand-blue text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700 transition">
            + Adicionar Novo
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border">
          <thead className="bg-gray-100">
            <tr>
              <th className="py-2 px-4 border-b text-left">Nome</th>
              <th className="py-2 px-4 border-b text-left">Categoria</th>
              <th className="py-2 px-4 border-b text-left">Ações</th>
            </tr>
          </thead>
          <tbody>
            {comercios.map(item => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="py-2 px-4 border-b">{item.name}</td>
                <td className="py-2 px-4 border-b">{item.category}</td>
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

export default AdminGuia;
