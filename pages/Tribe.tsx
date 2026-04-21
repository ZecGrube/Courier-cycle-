
import React, { useState, useEffect } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Cell } from 'recharts';
import { MOCK_HAZARDS } from '../constants';
import { MapPin, Shield, Plus, X, CheckCircle, AlertTriangle, Clock, Info } from 'lucide-react';
import { useWinter } from '../contexts/WinterContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Hazard, HazardType } from '../types';

export const Tribe: React.FC = () => {
  const { themeColor, theme } = useWinter();
  const { t } = useLanguage();
  const [hazards, setHazards] = useState<Hazard[]>(MOCK_HAZARDS);
  const [selectedHazard, setSelectedHazard] = useState<Hazard | null>(null);
  const [isReporting, setIsReporting] = useState(false);
  const [reportStep, setReportStep] = useState<'details' | 'confirm'>('details');
  const [newHazard, setNewHazard] = useState<{ type: HazardType; location: string }>({ type: 'ice', location: '' });

  const isDark = theme === 'dark';
  const borderColor = isDark ? 'border-white/10' : 'border-slate-200';
  const surfaceColor = isDark ? 'bg-[#162032]' : 'bg-white';
  const textColor = isDark ? 'text-white' : 'text-slate-900';
  const mutedTextColor = isDark ? 'text-slate-400' : 'text-slate-500';

  const handleReportSubmit = () => {
    const freshHazard: Hazard = {
      id: Math.random().toString(36).substr(2, 9),
      type: newHazard.type,
      location: newHazard.location,
      reporterLevel: 'rookie',
      timestamp: new Date().toISOString(),
      coordinates: { x: 30 + Math.random() * 40, y: 30 + Math.random() * 40 }
    };
    setHazards([freshHazard, ...hazards]);
    setIsReporting(false);
    setReportStep('details');
    setNewHazard({ type: 'ice', location: '' });
  };

  const HazardIcon = ({ type, className }: { type: HazardType; className?: string }) => {
    switch (type) {
      case 'ice': return <div className={`w-3 h-3 rounded-full bg-blue-500 ${className}`} />;
      case 'salt': return <div className={`w-3 h-3 rounded-full bg-orange-400 ${className}`} />;
      case 'traffic': return <div className={`w-3 h-3 rounded-full bg-red-600 ${className}`} />;
    }
  };

  return (
    <div className="relative space-y-6 pb-24 min-h-full">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold font-mono uppercase tracking-tighter">{t('tribe')}</h2>
          <p className="text-[10px] text-slate-400 font-mono flex items-center gap-2 uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Live Hazard Graph • Zone 4
          </p>
        </div>
      </div>

      <div className={`${surfaceColor} p-4 rounded-3xl border ${borderColor} h-64 relative overflow-hidden shadow-2xl bg-black`}>
        <div className="absolute top-4 left-4 z-10">
           <span className="text-[9px] font-mono bg-black/60 px-3 py-1 rounded-full text-cyan-400 backdrop-blur-md border border-white/5 uppercase tracking-widest font-black">Network Connected</span>
        </div>
        
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#ffffff10" : "#00000010"} />
            <XAxis type="number" dataKey="coordinates.x" hide domain={[0, 100]} />
            <YAxis type="number" dataKey="coordinates.y" hide domain={[0, 100]} />
            <Scatter name="Hazards" data={hazards} onClick={(data) => setSelectedHazard(data)} className="cursor-pointer">
              {hazards.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.type === 'ice' ? '#00A0FF' : entry.type === 'salt' ? '#FFAA33' : '#FF0033'} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h3 className={`text-[10px] font-mono uppercase ${mutedTextColor} tracking-[0.2em]`}>{t('intelFeed')}</h3>
          <button onClick={() => setIsReporting(true)} className="flex items-center gap-2 text-[9px] font-mono text-cyan-500 bg-cyan-500/10 px-4 py-2 rounded-full border border-cyan-500/20 font-black uppercase">
            <Plus className="w-3 h-3" /> {t('reportSignal')}
          </button>
        </div>
        
        <div className="space-y-3">
          {hazards.map((hazard) => (
            <div key={hazard.id} onClick={() => setSelectedHazard(hazard)} className={`${surfaceColor} p-5 rounded-3xl border ${borderColor} hover:border-cyan-500/50 transition-all flex gap-5 cursor-pointer shadow-sm`}>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${hazard.type === 'ice' ? 'bg-blue-500/10 text-blue-400' : hazard.type === 'salt' ? 'bg-orange-500/10 text-orange-400' : 'bg-red-500/10 text-red-400'}`}>
                <MapPin className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h4 className={`font-black text-sm uppercase tracking-tight ${textColor}`}>{hazard.location}</h4>
                  <span className={`text-[9px] ${mutedTextColor} font-mono flex items-center gap-1`}>
                    <Clock className="w-3 h-3" /> {new Date(hazard.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <HazardIcon type={hazard.type} />
                  <p className={`text-[10px] ${mutedTextColor} uppercase tracking-widest font-mono font-black`}>{t(hazard.type as any)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedHazard && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setSelectedHazard(null)} />
          <div className={`relative w-full max-w-sm ${surfaceColor} border ${borderColor} rounded-[2.5rem] p-8 shadow-3xl`}>
            <button onClick={() => setSelectedHazard(null)} className="absolute top-6 right-6 p-2 text-slate-500 hover:text-white"><X size={20} /></button>
            <div className="space-y-6">
              <div>
                <span className="text-[10px] font-mono font-black text-cyan-400 uppercase tracking-widest bg-cyan-500/10 px-3 py-1 rounded-full">{t('intelNote')}</span>
                <h3 className="text-2xl font-black text-white mt-4 uppercase tracking-tighter">{selectedHazard.location}</h3>
              </div>
              <div className="space-y-4">
                <div className="bg-white/5 p-4 rounded-2xl border border-white/5 flex items-center gap-4">
                  <Shield size={20} className="text-cyan-400" />
                  <div>
                    <p className="text-[9px] font-mono text-slate-500 uppercase">{t('reporterStatus')}</p>
                    <p className="text-xs font-black text-white uppercase">{selectedHazard.reporterLevel}</p>
                  </div>
                </div>
                <div className="bg-cyan-500/5 p-5 rounded-2xl border-l-4 border-cyan-500">
                  <p className="text-xs text-slate-300 italic leading-relaxed">
                    {selectedHazard.type === 'ice' ? 'Traction loss imminent. Suggest PSI reduction by 10%.' : selectedHazard.type === 'salt' ? 'Corrosive spray active. Protect drivetrain with Wet Lube post-shift.' : 'High courier density. Corridor obstructed.'}
                  </p>
                </div>
              </div>
              <button onClick={() => setSelectedHazard(null)} className="w-full py-4 rounded-2xl bg-white/5 border border-white/10 text-[11px] font-mono font-black uppercase text-slate-400 hover:text-white transition-colors">
                {t('dismissIntel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {isReporting && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={() => setIsReporting(false)} />
          <div className={`relative w-full max-w-sm ${surfaceColor} border ${borderColor} rounded-[2.5rem] p-8 shadow-3xl`}>
            {reportStep === 'details' ? (
              <div className="space-y-8">
                <h4 className="text-lg font-black text-white uppercase tracking-tighter">{t('newHazard')}</h4>
                <div className="space-y-4">
                  <label className="text-[10px] font-mono font-black text-slate-500 uppercase tracking-widest">{t('signalType')}</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['ice', 'salt', 'traffic'] as HazardType[]).map(type => (
                      <button key={type} onClick={() => setNewHazard({ ...newHazard, type })} className={`py-3 rounded-xl border font-mono text-[10px] font-black uppercase transition-all ${newHazard.type === type ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' : 'bg-white/5 border-white/5 text-slate-500'}`}>
                        {t(type as any)}
                      </button>
                    ))}
                  </div>
                  <label className="text-[10px] font-mono font-black text-slate-500 uppercase tracking-widest block mt-4">{t('locationID')}</label>
                  <input type="text" value={newHazard.location} onChange={(e) => setNewHazard({ ...newHazard, location: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-sm outline-none focus:border-cyan-500" placeholder="e.g., Gate 5 Hub" />
                </div>
                <button onClick={() => setReportStep('confirm')} disabled={!newHazard.location} className="w-full py-4 bg-cyan-600 text-white rounded-2xl font-mono font-black uppercase tracking-widest shadow-xl disabled:opacity-30">{t('verifySignal')}</button>
              </div>
            ) : (
              <div className="space-y-8 text-center">
                <div className="w-16 h-16 bg-red-500/20 border border-red-500/30 rounded-full flex items-center justify-center mx-auto text-red-500"><AlertTriangle size={32} /></div>
                <h4 className="text-xl font-black text-white uppercase">{t('integrityCheck')}</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{t('integrityWarn')}</p>
                <div className="flex gap-3">
                   <button onClick={() => setReportStep('details')} className="flex-1 py-4 border border-white/10 rounded-2xl text-[10px] font-mono font-black uppercase text-slate-400">{t('revise')}</button>
                   <button onClick={handleReportSubmit} className="flex-[2] py-4 bg-green-600 text-white rounded-2xl font-mono font-black uppercase tracking-widest">{t('finalBroadcast')}</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
