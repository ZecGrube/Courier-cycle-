
import React, { useState } from 'react';
import { useWinter } from '../contexts/WinterContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Thermometer, Activity, Settings, Users, ShieldAlert, Sun, Moon, LogIn, User } from 'lucide-react';
import { ProfileModal } from './ProfileModal';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const IcePulseLayout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  const { themeColor, weather, calibration, theme, toggleTheme } = useWinter();
  const { user, login, isAuthenticating } = useAuth();
  const { t } = useLanguage();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const isDark = theme === 'dark';
  const bgColor = isDark ? 'bg-[#0B1120]' : 'bg-[#F1F5F9]';
  const surfaceColor = isDark ? 'bg-[#162032]' : 'bg-white';
  const borderColor = isDark ? 'border-white/10' : 'border-slate-200';
  const textColor = isDark ? 'text-slate-200' : 'text-slate-800';

  const textStyle = { color: themeColor };

  return (
    <div className={`min-h-screen ${bgColor} ${textColor} relative overflow-hidden flex flex-col transition-colors duration-300`}>
      <div 
        className="absolute inset-0 pointer-events-none opacity-10 transition-colors duration-1000"
        style={{ background: `radial-gradient(circle at 50% 50%, ${themeColor} 0%, transparent 70%)` }} 
      />

      <header className={`relative z-10 p-4 border-b ${borderColor} ${surfaceColor}/80 backdrop-blur-md flex justify-between items-center`}>
        <div className="flex items-center gap-2">
          <Activity className="w-6 h-6 animate-pulse" style={textStyle} />
          <h1 className="font-mono font-bold tracking-wider text-lg uppercase hidden sm:block">
            Courier Cycle <span className="text-xs opacity-70">v2.0</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 font-mono text-xs border-r pr-3 border-white/10">
            <Thermometer className="w-3 h-3" />
            <span style={textStyle} className="font-bold">{weather.temperature}°C</span>
          </div>

          <button onClick={toggleTheme} className={`p-2 rounded-full border ${borderColor} hover:bg-white/5`}>
            {isDark ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {user ? (
            <button 
              onClick={() => setIsProfileOpen(true)}
              className="flex items-center gap-3 pl-2 group"
            >
              <div className="hidden sm:block text-right">
                <p className="text-[10px] font-black uppercase text-white tracking-tighter group-hover:text-cyan-400 transition-colors">{user.name}</p>
                <p className="text-[8px] font-mono text-slate-500 uppercase">{user.level}</p>
              </div>
              <img src={user.avatar} className="w-8 h-8 rounded-full border border-cyan-500/50 shadow-[0_0_10px_rgba(0,160,255,0.3)] group-hover:scale-110 transition-transform" alt="User" />
            </button>
          ) : (
            <button 
              onClick={login}
              disabled={isAuthenticating}
              className="flex items-center gap-2 px-3 py-1.5 bg-white text-black rounded-full font-bold text-xs hover:bg-slate-200 transition-all shadow-lg"
            >
              {isAuthenticating ? <div className="w-4 h-4 border-2 border-black border-t-transparent animate-spin rounded-full" /> : <LogIn size={14} />}
              Gmail Sign In
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 relative z-10 overflow-y-auto p-4 max-w-2xl mx-auto w-full">
        {calibration.isLocked && activeTab !== 'calibration' ? (
          <div className={`absolute inset-0 z-50 ${isDark ? 'bg-[#0B1120]/90' : 'bg-white/90'} backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center`}>
             <ShieldAlert className="w-16 h-16 text-red-500 mb-4 animate-bounce" />
             <h2 className="text-2xl font-bold text-red-500 mb-2 uppercase">System Locked</h2>
             <p className="text-slate-500 mb-6 italic">Winter safety algorithms require mandatory calibration ritual.</p>
             <button onClick={() => onTabChange('calibration')} className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 border border-red-400 uppercase tracking-widest shadow-xl">Initiate Protocol</button>
          </div>
        ) : (
          children
        )}
      </main>

      <nav className={`relative z-10 border-t ${borderColor} ${surfaceColor}/90 backdrop-blur-md pb-safe`}>
        <div className="flex justify-around items-center h-16 max-w-2xl mx-auto">
          <NavBtn icon={<Activity />} label={t('dashboard')} active={activeTab === 'dashboard'} onClick={() => onTabChange('dashboard')} color={themeColor} isDark={isDark} />
          <NavBtn icon={<Users />} label={t('tribe')} active={activeTab === 'tribe'} onClick={() => onTabChange('tribe')} color={themeColor} isDark={isDark} />
          <NavBtn icon={<Settings />} label={t('calibration')} active={activeTab === 'calibration'} onClick={() => onTabChange('calibration')} color={themeColor} isDark={isDark} />
        </div>
      </nav>

      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </div>
  );
};

const NavBtn = ({ icon, label, active, onClick, color, isDark }: any) => (
  <button onClick={onClick} className={`flex flex-col items-center justify-center w-full h-full transition-all duration-300 ${active ? (isDark ? 'bg-white/5' : 'bg-slate-100') : 'opacity-60 hover:opacity-100'}`}>
    <div style={{ color: active ? color : 'currentColor' }} className={`transition-transform duration-300 ${active ? 'scale-110' : ''}`}>{icon}</div>
    <span className="text-[10px] uppercase font-mono mt-1 tracking-widest">{label}</span>
    {active && <div className="w-1 h-1 rounded-full mt-1" style={{ backgroundColor: color, boxShadow: `0 0-8px ${color}` }} />}
  </button>
);
