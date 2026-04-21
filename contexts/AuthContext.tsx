
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserProfile } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  login: () => void;
  logout: () => void;
  isAuthenticating: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('cc_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const login = () => {
    setIsAuthenticating(true);
    // Simulation of Google GSI flow
    setTimeout(() => {
      const mockUser: UserProfile = {
        id: 'google-123',
        name: 'Courier One',
        email: 'delivery.expert@gmail.com',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Courier',
        level: 'expert',
        exp: 1250
      };
      setUser(mockUser);
      localStorage.setItem('cc_user', JSON.stringify(mockUser));
      setIsAuthenticating(false);
    }, 1500);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('cc_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticating }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
