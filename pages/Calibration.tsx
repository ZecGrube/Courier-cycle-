
import React from 'react';
import { useWinter } from '../contexts/WinterContext';
import { useLanguage } from '../contexts/LanguageContext';
import { CheckCircle, Clock, Lock, Users, Wrench, ShieldCheck, Zap } from 'lucide-react';

export const Calibration: React.FC = () => {
  const { calibration, performCalibration } = useWinter();
  const { t } = useLanguage();
  
  const progress = Math.min(100, Math.max(0, (calibration.daysUntilNext / 90) * 100));
  const progressColor = progress < 20 ? 'bg-red-500' : 'bg-cyan-500';

  return (
    <div className="space-y-10 pb-24 max-w-lg mx-auto">
      <div className="text-center space-y-3">
        <h2 className="text-3xl font-black font-mono tracking-tighter uppercase text-white">{t('calibration')}</h2>
        <p className="text-slate-500 text-xs font-medium leading-relaxed uppercase tracking-widest">
          Winter sync algorithm v.2.4
        </p>
      </div>

      <div className="bg-black/40 backdrop-blur-2xl border border-white/10 p-8 rounded-[3rem] relative overflow-hidden shadow-3xl">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-white/5 rounded-xl text-slate-400"><Clock size={18} /></div>
             <span className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest">{t('nextCycle')}</span>
          </div>
          <span className={`text-3xl font-black font-mono tracking-tighter ${calibration.daysUntilNext < 5 ? 'text-red-500' : 'text-white'}`}>
            {calibration.daysUntilNext} {t('days')}
          </span>
        </div>
        
        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
          <div className={`h-full ${progressColor} transition-all duration-1000 shadow-[0_0_15px]`} style={{ width: `${progress}%` }} />
        </div>
        
        {calibration.isLocked && (
          <div className="mt-8 flex items-center gap-3 text-red-500 bg-red-500/10 p-5 rounded-2xl border border-red-500/20">
            <Lock size={20} />
            <span className="text-xs font-black uppercase tracking-widest">{t('systemLocked')}</span>
          </div>
        )}
      </div>

      <div className="space-y-5">
        <h3 className="text-[10px] font-mono font-black uppercase text-slate-500 tracking-[0.3em] pl-4">{t('ritualProcedure')}</h3>
        
        <div className="bg-white/5 border border-white/5 rounded-[2rem] p-6 flex gap-6 items-center hover:bg-white/10 transition-colors cursor-default">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-black font-mono border border-cyan-500/20 shrink-0 shadow-lg">01</div>
          <div>
            <h4 className="font-black text-white text-sm uppercase tracking-tight">{t('physicalInspection')}</h4>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{t('physicalNote')}</p>
          </div>
        </div>

        <div className="bg-white/5 border border-white/5 rounded-[2rem] p-6 flex gap-6 items-center hover:bg-white/10 transition-colors cursor-default">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-black font-mono border border-cyan-500/20 shrink-0 shadow-lg">02</div>
          <div>
            <h4 className="font-black text-white text-sm uppercase tracking-tight">{t('socialSync')}</h4>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{t('socialNote')}</p>
          </div>
        </div>
      </div>

      <div className="pt-4">
        <button onClick={performCalibration} className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-black py-5 rounded-[2rem] transition-all shadow-2xl flex items-center justify-center gap-3 uppercase text-xs tracking-[0.2em] group">
          <Wrench size={20} className="group-hover:rotate-45 transition-transform" />
          {t('performRitual')}
        </button>
        <p className="text-center text-[9px] text-slate-500 mt-6 uppercase font-mono tracking-widest">{t('calibrationNote')}</p>
      </div>

      <div className="bg-gradient-to-br from-cyan-900/20 to-blue-900/20 p-6 rounded-[2.5rem] border border-white/5 flex items-center gap-5 shadow-inner">
        <div className="p-3 bg-cyan-500/20 rounded-2xl text-cyan-400"><Zap size={24} /></div>
        <div>
           <p className="text-xs text-white font-black uppercase tracking-tight">{t('communityBonus')}</p>
           <p className="text-[10px] text-slate-400 mt-1 leading-snug">{t('bonusNote')}</p>
        </div>
      </div>
    </div>
  );
};
