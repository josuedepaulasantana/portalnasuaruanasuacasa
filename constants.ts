
import { NavLinkItem, Comercio, Noticia, Vaga, Pet, PessoaDesaparecida, BlogPost } from './types';

export const NAV_LINKS: NavLinkItem[] = [
  { name: 'Home', path: '/' },
  { name: 'Guia Comercial', path: '/guia-comercial' },
  { name: 'Denúncias & Notícias', path: '/noticias' },
  { name: 'Empregos', path: '/empregos' },
  { name: 'Pets & Adoção', path: '/pets' },
  { name: 'Anuncie seu Negócio', path: '/anuncie' },
  { name: 'Contato', path: '/contato' },
];

export const MOCK_COMERCIOS: Comercio[] = [
  { id: 1, name: 'Padaria Doce Pão', category: 'Alimentação', description: 'Pães frescos e bolos deliciosos todos os dias.', imageUrl: 'https://picsum.photos/400/300?random=1', address: 'Rua das Flores, 123' },
  { id: 2, name: 'Mercado Bom Preço', category: 'Mercados', description: 'Variedade e economia para sua família.', imageUrl: 'https://picsum.photos/400/300?random=2', address: 'Av. Principal, 456' },
  { id: 3, name: 'Oficina Auto Rápido', category: 'Oficinas', description: 'Serviços mecânicos de confiança.', imageUrl: 'https://picsum.photos/400/300?random=3', address: 'Rua do Motor, 789' },
  { id: 4, name: 'Salão Beleza Pura', category: 'Beleza/Saúde', description: 'Cuidando da sua beleza e bem-estar.', imageUrl: 'https://picsum.photos/400/300?random=4', address: 'Travessa das Divas, 10' },
];

export const MOCK_NOTICIAS: Noticia[] = [
    { id: 1, title: 'Buraco na rua principal causa transtornos', summary: 'Moradores reclamam de um grande buraco na Av. Principal que já dura semanas.', author: 'João Silva', date: '25/07/2024', imageUrl: 'https://picsum.photos/400/300?random=5', type: 'Denúncia' },
    { id: 2, title: 'Festa junina do bairro anima a comunidade', summary: 'A tradicional festa junina da praça central foi um sucesso de público e organização.', author: 'Maria Oliveira', date: '24/07/2024', imageUrl: 'https://picsum.photos/400/300?random=6', type: 'Notícia' },
];

export const MOCK_VAGAS: Vaga[] = [
    { id: 1, title: 'Vendedor(a) de Loja', company: 'Lojas A a Z', location: 'Colombo, PR', type: 'Integral', imageUrl: 'https://picsum.photos/400/300?random=7' },
    { id: 2, title: 'Auxiliar de Cozinha', company: 'Restaurante Sabor Caseiro', location: 'Colombo, PR', type: 'Meio Período', imageUrl: 'https://picsum.photos/400/300?random=8' },
];

export const MOCK_PETS: Pet[] = [
    { id: 1, name: 'Caramelo', breed: 'SRD', age: '2 anos', imageUrl: 'https://picsum.photos/400/300?random=9', status: 'Adoção' },
    { id: 2, name: 'Bolinha', breed: 'Poodle', age: '5 anos', imageUrl: 'https://picsum.photos/400/300?random=10', status: 'Perdido' },
];

export const MOCK_DESAPARECIDOS: PessoaDesaparecida[] = [
    { id: 1, name: 'Carlos Andrade', age: 72, lastSeen: 'Bairro Alto, 20/07/2024', imageUrl: 'https://picsum.photos/400/300?random=11' },
];

export const MOCK_BLOGS: BlogPost[] = [
    { id: 1, title: 'Receita de Bolo de Fubá da Vovó', author: 'Ana Paula', summary: 'Aprenda a fazer o bolo de fubá cremoso que marcou minha infância no bairro.', imageUrl: 'https://picsum.photos/400/300?random=12'},
    { id: 2, title: '5 Dicas para Economizar na Feira do Bairro', author: 'Roberto Lima', summary: 'Comprar localmente pode ser mais barato! Veja como aproveitar as melhores ofertas.', imageUrl: 'https://picsum.photos/400/300?random=13'},
];
