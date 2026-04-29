
import React from 'react';
import { Link } from 'react-router-dom';

const SocialIcon: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-brand-yellow transition duration-300">
    {children}
  </a>
);

const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-dark text-white">
      <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-bold mb-2">NaSuaRua<span className="text-brand-yellow">.</span></h3>
            <p className="text-gray-400 text-sm">Conectando a comunidade local.</p>
            <div className="flex space-x-4 mt-4">
              <SocialIcon href="#">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" /></svg>
              </SocialIcon>
              <SocialIcon href="#">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.71v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" /></svg>
              </SocialIcon>
               <SocialIcon href="#">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.5 14h-3c-.28 0-.5-.22-.5-.5v-5c0-.28.22-.5.5-.5h3c.28 0 .5.22.5.5v5c0 .28-.22.5-.5.5zm-1.5-6.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1zM18 12c0 3.31-2.69 6-6 6s-6-2.69-6-6 2.69-6 6-6 6 2.69 6 6z"/></svg>
              </SocialIcon>
            </div>
          </div>
          <div>
            <h3 className="text-md font-semibold mb-2">Navegação</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/guia-comercial" className="text-gray-400 hover:text-brand-yellow">Guia Comercial</Link></li>
              <li><Link to="/empregos" className="text-gray-400 hover:text-brand-yellow">Empregos</Link></li>
              <li><Link to="/noticias" className="text-gray-400 hover:text-brand-yellow">Notícias</Link></li>
              <li><Link to="/anuncie" className="text-gray-400 hover:text-brand-yellow">Anuncie seu Negócio</Link></li>
              <li><Link to="/contato" className="text-gray-400 hover:text-brand-yellow">Contato</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-md font-semibold mb-2">Participe</h3>
            <p className="text-gray-400 text-sm">Tem um comércio, denúncia, notícia ou vaga para compartilhar? Anuncie conosco!</p>
            <Link to="/anuncie" className="mt-2 inline-block bg-brand-yellow text-brand-dark font-bold py-2 px-4 rounded-md text-sm hover:bg-yellow-300 transition duration-300">
              Anunciar Agora
            </Link>
          </div>
        </div>
        <div className="mt-8 border-t border-gray-700 pt-4 text-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} Na Sua Rua, Na Sua Casa. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
