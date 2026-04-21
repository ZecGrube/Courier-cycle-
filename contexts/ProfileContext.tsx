
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { BicycleProfile, ComponentHealth } from '../types';

const DEFAULT_HEALTH: ComponentHealth = { brakes: 92, chain: 88, tires: 94, frame: 100, transmission: 90 };

interface ProfileContextType {
  bikes: BicycleProfile[];
  activeBikeIndex: number;
  setActiveBikeIndex: (index: number) => void;
  updateBikeHealth: (health: ComponentHealth) => void;
  resetActiveBike: () => void;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export const ProfileProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [bikes, setBikes] = useState<BicycleProfile[]>([
    { id: '1', name: 'Winter Beast', health: { ...DEFAULT_HEALTH } },
    { id: '2', name: 'Urban Ninja', health: { ...DEFAULT_HEALTH, brakes: 45, transmission: 30 } },
    { id: '3', name: 'Ghost Rider', health: { ...DEFAULT_HEALTH, chain: 10, frame: 80 } },
  ]);
  const [activeBikeIndex, setActiveBikeIndex] = useState(0);

  const updateBikeHealth = (health: ComponentHealth) => {
    setBikes(prev => {
      const next = [...prev];
      next[activeBikeIndex] = { ...next[activeBikeIndex], health };
      return next;
    });
  };

  const resetActiveBike = () => {
    updateBikeHealth({ ...DEFAULT_HEALTH });
  };

  return (
    <ProfileContext.Provider value={{ 
      bikes, 
      activeBikeIndex, 
      setActiveBikeIndex, 
      updateBikeHealth,
      resetActiveBike
    }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) throw new Error('useProfile must be used within ProfileProvider');
  return context;
};
