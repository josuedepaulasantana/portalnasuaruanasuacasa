
import { MOCK_COMERCIOS, MOCK_NOTICIAS, MOCK_VAGAS, MOCK_PETS, MOCK_DESAPARECIDOS, MOCK_BLOGS } from '../constants';

export const initializeData = () => {
  const dataKeys = {
    'comercios': MOCK_COMERCIOS,
    'noticias': MOCK_NOTICIAS,
    'vagas': MOCK_VAGAS,
    'pets': MOCK_PETS,
    'desaparecidos': MOCK_DESAPARECIDOS,
    'blogs': MOCK_BLOGS,
    'users': [],
  };

  Object.entries(dataKeys).forEach(([key, data]) => {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify(data));
    }
  });
};
