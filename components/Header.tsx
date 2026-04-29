
import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { NAV_LINKS } from '../constants';
import { useAuth } from '../hooks/useAuth';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClasses = "text-brand-dark hover:text-brand-blue transition duration-300 py-2 text-sm font-bold uppercase tracking-wider";
  const activeLinkClasses = "text-brand-blue border-b-2 border-brand-yellow";

  return (
    <header className="bg-white shadow-md sticky top-0 z-50 border-b-4 border-brand-yellow">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex-shrink-0">
            <NavLink to="/" className="text-brand-dark text-2xl font-black">
              NA SUA <span className="text-brand-blue text-3xl">RUA</span><span className="text-brand-yellow">.</span>
            </NavLink>
          </div>
          <div className="hidden lg:block">
            <div className="ml-10 flex items-baseline space-x-6">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.name}
                  to={link.path}
                  className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : ''}`}
                >
                  {link.name}
                </NavLink>
              ))}
            </div>
          </div>
          <div className="hidden md:block">
            <div className="ml-4 flex items-center space-x-3">
              {user ? (
                <>
                  <NavLink to="/dashboard" className="bg-brand-dark text-white font-bold py-2 px-4 rounded hover:bg-brand-blue transition">
                    PAINEL
                  </NavLink>
                  <button onClick={handleLogout} className="bg-red-600 text-white font-bold py-2 px-4 rounded hover:bg-red-700 transition">
                    SAIR
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/login" className="text-brand-dark font-bold hover:text-brand-blue transition">
                    LOGIN
                  </NavLink>
                  <NavLink to="/cadastro" className="bg-brand-yellow text-brand-dark font-black py-2 px-6 rounded shadow-md hover:bg-yellow-400 transition">
                    CADASTRAR
                  </NavLink>
                </>
              )}
            </div>
          </div>
          <div className="md:hidden">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-brand-dark p-2">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMenuOpen ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />}
              </svg>
            </button>
          </div>
        </div>
      </div>
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 p-4 space-y-4">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.name} to={link.path} onClick={() => setIsMenuOpen(false)} className="block text-lg font-bold text-brand-dark">
              {link.name}
            </NavLink>
          ))}
          <div className="flex flex-col space-y-2 pt-4 border-t">
            {user ? (
              <button onClick={handleLogout} className="bg-red-600 text-white py-3 rounded font-bold">SAIR</button>
            ) : (
              <NavLink to="/cadastro" onClick={() => setIsMenuOpen(false)} className="bg-brand-yellow text-brand-dark text-center py-3 rounded font-bold">CADASTRAR</NavLink>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;