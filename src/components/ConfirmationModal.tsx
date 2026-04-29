import React from 'react';

interface ConfirmationModalProps {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ title, message, onConfirm, onCancel }) => {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999] p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
        <h2 className="text-xl font-black text-black uppercase tracking-tighter mb-4">{title}</h2>
        <p className="text-gray-700 mb-6">{message}</p>
        <div className="flex gap-4">
          <button 
            onClick={onCancel}
            className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-xl font-bold uppercase text-xs hover:bg-gray-300 transition-all"
          >
            Cancelar
          </button>
          <button 
            onClick={onConfirm}
            className="flex-1 bg-red-600 text-white py-3 rounded-xl font-bold uppercase text-xs hover:bg-red-700 transition-all"
          >
            Excluir
          </button>
        </div>
      </div>
    </div>
  );
};
