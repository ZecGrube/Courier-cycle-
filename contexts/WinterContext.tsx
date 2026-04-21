import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SafetyStatus, CalibrationState, WeatherState, ThemeMode } from '../types';

interface WinterContextType {
  weather: WeatherState;
  setTemperature: (temp: number) => void;
  calibration: CalibrationState;
  performCalibration: () => void;
  themeColor: string;
  isWinterMode: boolean;
  theme: ThemeMode;
  toggleTheme: () => void;
}

const WinterContext = createContext<WinterContextType | undefined>(undefined);

export const WinterProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [weather, setWeather] = useState<WeatherState>({
    temperature: -8,
    condition: 'snow',
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as ThemeMode) || 'dark';
  });

  const [calibration, setCalibration] = useState<CalibrationState>({
    lastCalibrationDate: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000).toISOString(),
    isLocked: false,
    daysUntilNext: 15,
  });

  const toggleTheme = () => {
    setTheme(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', next);
      return next;
    });
  };

  const setTemperature = (temp: number) => {
    setWeather(prev => ({ ...prev, temperature: temp }));
  };

  const performCalibration = () => {
    setCalibration({
      lastCalibrationDate: new Date().toISOString(),
      isLocked: false,
      daysUntilNext: 90,
    });
  };

  const getThemeColor = (temp: number) => {
    if (temp <= -15) return '#8A0303';
    if (temp <= -5) return '#00A0FF';
    return '#FFAA33';
  };

  const themeColor = getThemeColor(weather.temperature);
  const isWinterMode = weather.temperature <= 5;

  useEffect(() => {
    if (calibration.daysUntilNext <= 0) {
      setCalibration(prev => ({ ...prev, isLocked: true }));
    }
  }, [calibration.daysUntilNext]);

  return (
    <WinterContext.Provider value={{
      weather,
      setTemperature,
      calibration,
      performCalibration,
      themeColor,
      isWinterMode,
      theme,
      toggleTheme
    }}>
      {children}
    </WinterContext.Provider>
  );
};

export const useWinter = () => {
  const context = useContext(WinterContext);
  if (!context) throw new Error('useWinter must be used within a WinterProvider');
  return context;
};