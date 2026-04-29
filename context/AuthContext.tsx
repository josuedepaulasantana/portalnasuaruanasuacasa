
import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  admin: boolean;
  login: (email: string, pass: string) => boolean;
  adminLogin: (user: string, pass: string) => boolean;
  logout: () => void;
  register: (name: string, email: string, pass: string) => boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [admin, setAdmin] = useState<boolean>(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    const storedAdmin = localStorage.getItem('currentAdmin');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    if (storedAdmin) {
      setAdmin(JSON.parse(storedAdmin));
    }
  }, []);

  const login = (email: string, pass: string): boolean => {
    const users: User[] = JSON.parse(localStorage.getItem('users') || '[]');
    const foundUser = users.find(u => u.email === email && u.password === pass);
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('currentUser', JSON.stringify(foundUser));
      return true;
    }
    return false;
  };

  const adminLogin = (username: string, pass: string): boolean => {
    if (username === 'admin' && pass === 'admin123') {
      setAdmin(true);
      localStorage.setItem('currentAdmin', 'true');
      return true;
    }
    return false;
  };

  const register = (name: string, email: string, pass: string): boolean => {
    const users: User[] = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.some(u => u.email === email)) {
      return false; // User already exists
    }
    // Fix: Convert Date.now() to string to match User.id type
    const newUser: User = { id: Date.now().toString(), name, email, password: pass };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    return true;
  };

  const logout = () => {
    setUser(null);
    setAdmin(false);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('currentAdmin');
  };

  return (
    <AuthContext.Provider value={{ user, admin, login, adminLogin, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};
