
import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const AdminDashboardLayout: React.FC = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };
    
    const navLinkClasses = "block px-4 py-2 rounded-md text-sm font-medium transition-colors";
    const activeClasses = "bg-brand-blue text-white";
    const inactiveClasses = "text-gray-600 hover:bg-gray-200 hover:text-brand-dark";

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex flex-col md:flex-row gap-8">
                <aside className="md:w-1/4 lg:w-1/5">
                    <div className="bg-white p-4 rounded-lg shadow-lg">
                        <h3 className="font-bold text-lg text-brand-dark mb-4 border-b pb-2">Admin Menu</h3>
                        <nav className="space-y-2">
                           <NavLink to="/admin/membros" className={({isActive}) => `${navLinkClasses} ${isActive ? activeClasses : inactiveClasses}`}>Membros</NavLink>
                           <NavLink to="/admin/guia-comercial" className={({isActive}) => `${navLinkClasses} ${isActive ? activeClasses : inactiveClasses}`}>Guia Comercial</NavLink>
                           <NavLink to="/admin/noticias" className={({isActive}) => `${navLinkClasses} ${isActive ? activeClasses : inactiveClasses}`}>Notícias</NavLink>
                           {/* Add other links here e.g., Empregos, Pets etc. */}
                        </nav>
                        <button 
                            onClick={handleLogout}
                            className="w-full mt-6 bg-red-600 text-white font-bold py-2 px-4 rounded-md hover:bg-red-700 transition duration-300 text-sm">
                            Sair
                        </button>
                    </div>
                </aside>
                <main className="flex-1">
                    <div className="bg-white p-6 rounded-lg shadow-lg">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AdminDashboardLayout;
