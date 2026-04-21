
import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useProfile } from '../contexts/ProfileContext';
import { useLanguage } from '../contexts/LanguageContext';
import { X, Bike, Globe, LogOut, Award, Zap } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const { bikes, activeBikeIndex, setActiveBikeIndex } = useProfile();
  const { language, setLanguage, t } = useLanguage();

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-2xl" onClick={onClose} />
      
      <div className="relative w-full max-w-lg bg-[#0B1120] border border-white/10 rounded-[2.5rem] shadow-3xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-8 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <img src={user.avatar} className="w-20 h-20 rounded-3xl border-2 border-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.4)]" alt="Avatar" />
            <div>
              <h2 className="text-2xl font-black text-white uppercase tracking-tighter">{user.name}</h2>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-[10px] font-mono text-cyan-400 uppercase bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">{user.level}</span>
                <span className="text-[10px] font-mono text-slate-500 uppercase">{user.exp} EXP</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-3 text-slate-500 hover:text-white transition-colors"><X size={24} /></button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-10">
          
          {/* Multi-Bike Garage */}
          <section className="space-y-4">
            <div className="flex justify-between items-end">
              <h3 className="text-xs font-mono font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Bike size={14} /> {t('bikes')}
              </h3>
              <span className="text-[10px] text-cyan-500 font-mono">{t('bikesLimit')}</span>
            </div>
            
            <div className="grid grid-cols-3 gap-3">
              {bikes.map((bike, idx) => {
                const isActive = activeBikeIndex === idx;
                // Fix: Cast the results of Object.values to number array and provide types to reduce to avoid arithmetic operator errors
                const healthSum = (Object.values(bike.health) as number[]).reduce((a: number, b: number) => a + b, 0) / 5;
                
                return (
                  <button
                    key={bike.id}
                    onClick={() => setActiveBikeIndex(idx)}
                    className={`relative p-4 rounded-2xl border transition-all text-left flex flex-col gap-3 group ${
                      isActive ? 'bg-cyan-500/10 border-cyan-500/50 shadow-inner' : 'bg-white/5 border-white/5 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className={`p-2 rounded-xl ${isActive ? 'bg-cyan-500 text-white' : 'bg-white/5 text-slate-500 group-hover:text-white'}`}>
                        <Bike size={14} />
                      </div>
                      <span className={`text-[12px] font-mono font-black ${isActive ? 'text-cyan-400' : 'text-slate-500'}`}>
                        {Math.round(healthSum)}%
                      </span>
                    </div>
                    <div>
                      <p className={`text-[9px] font-mono uppercase truncate ${isActive ? 'text-white' : 'text-slate-500'}`}>{bike.name}</p>
                      <div className="h-1 w-full bg-black/40 rounded-full mt-1.5 overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-700 ${isActive ? 'bg-cyan-500' : 'bg-slate-700'}`}
                          style={{ width: `${healthSum}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Settings */}
          <div className="grid grid-cols-2 gap-8">
            {/* Language Selector */}
            <section className="space-y-4">
              <h3 className="text-xs font-mono font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Globe size={14} /> {t('language')}
              </h3>
              <div className="flex gap-2">
                {(['RU', 'EN'] as const).map(lang => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`flex-1 py-3 rounded-xl border font-mono font-black text-xs transition-all ${
                      language === lang 
                        ? 'bg-white text-black border-white shadow-xl' 
                        : 'bg-white/5 border-white/5 text-slate-500 hover:text-white'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </section>

            {/* Account Actions */}
            <section className="space-y-4">
              <h3 className="text-xs font-mono font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Zap size={14} /> Session
              </h3>
              <button 
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 py-3 bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl hover:bg-red-500 hover:text-white transition-all font-mono font-black text-xs uppercase"
              >
                <LogOut size={14} /> Logout
              </button>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
