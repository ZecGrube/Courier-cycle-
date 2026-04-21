
import React, { useState, useEffect, useMemo } from 'react';
import { useWinter } from '../contexts/WinterContext';
import { useProfile } from '../contexts/ProfileContext';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  Camera, 
  Zap, 
  Radio, 
  Loader2, 
  LayoutGrid, 
  Settings2, 
  ShieldCheck, 
  Plus, 
  X, 
  Microscope,
  ThermometerSnowflake,
  LifeBuoy,
  Wrench,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { analyzeBicyclePhotos, analyzeAcoustics } from '../services/geminiService';
import { DiagnosticResult, SafetyStatus, ComponentHealth } from '../types';
import { BicycleModel3D } from '../components/BicycleModel3D';
import { AudioVisualizer } from '../components/AudioVisualizer';

export const Dashboard: React.FC = () => {
  const { weather, setTemperature, theme, themeColor } = useWinter();
  const { bikes, activeBikeIndex, updateBikeHealth, resetActiveBike } = useProfile();
  const { t } = useLanguage();
  
  const [analyzing, setAnalyzing] = useState(false);
  const [sonicScanning, setSonicScanning] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [images, setImages] = useState<string[]>([]);
  
  const currentHealth = bikes[activeBikeIndex].health;
  const currentBikeName = bikes[activeBikeIndex].name;

  const isDark = theme === 'dark';
  const surfaceColor = isDark ? 'bg-[#162032]' : 'bg-white';
  const borderColor = isDark ? 'border-white/10' : 'border-slate-200';
  const textColor = isDark ? 'text-white' : 'text-slate-900';
  const mutedTextColor = isDark ? 'text-slate-400' : 'text-slate-500';

  useEffect(() => {
    setResult(null);
    setImages([]);
  }, [activeBikeIndex]);

  const startSonicProbe = async () => {
    setIsRecording(true);
    setSonicScanning(true);
    setTimeout(async () => {
      setIsRecording(false);
      const mockAudio = "UklGRjIAAABXQVZFZm10IBIAAAABAAEAQB8AAEAfAAABAAgAAABkYXRhAAAAAA==";
      const acousticResult = await analyzeAcoustics(mockAudio);
      
      const mergedHealth: ComponentHealth = {
        ...currentHealth,
        ...(acousticResult.healthImpact as Partial<ComponentHealth>)
      };
      
      updateBikeHealth(mergedHealth);
      setResult({
        component: "Sonic Analysis",
        status: SafetyStatus.SAFE,
        conditionDescription: acousticResult.note || "Spectral sync complete. No bearing anomalies detected.",
        maintenanceAdvice: "Drive train acoustics are optimal for current thermal state.",
        confidence: 0.94,
        socialProof: "Acoustic Probe OK",
        healthMap: mergedHealth
      });
      setSonicScanning(false);
    }, 3000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList) return;
    const files = Array.from(fileList) as File[];
    files.slice(0, 3).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => setImages(prev => [...prev, reader.result as string]);
      reader.readAsDataURL(file);
    });
  };

  const startAnalysis = async () => {
    if (images.length === 0) return;
    setAnalyzing(true);
    const diagnosis = await analyzeBicyclePhotos(images.map(img => img.split(',')[1]), weather.temperature);
    setResult(diagnosis);
    updateBikeHealth(diagnosis.healthMap);
    setAnalyzing(false);
  };

  // Situational Expert Advice
  const situationalAdvice = useMemo(() => {
    const temp = weather.temperature;
    if (temp < -15) return { 
      title: t('emergencyFix'), 
      text: t('language') === 'RU' 
        ? "Критический холод! Избегайте резкого торможения — сальники могут задубеть. Смажьте тросы WD-40 для вытеснения влаги."
        : "Arctic Alert! Seals might harden. Use moisture displacement on cables. Avoid sudden hard braking.",
      icon: <LifeBuoy size={18} className="text-red-400" />
    };
    if (temp < -5) return { 
      title: t('fieldRepair'), 
      text: t('language') === 'RU'
        ? "Гололед. Спустите давление в покрышках на 10-15% для увеличения пятна контакта. Опасайтесь черного льда."
        : "Icy conditions. Lower tire pressure by 10-15% for better grip. Beware of black ice in shadows.",
      icon: <Wrench size={18} className="text-cyan-400" />
    };
    return { 
      title: t('postShift'), 
      text: t('language') === 'RU'
        ? "Мягкий холод. Реагенты активны. После смены промойте трансмиссию теплой водой и нанесите Wet Lube."
        : "Mild cold. Salt spray is active. Rinse drivetrain with warm water post-shift and re-apply Wet Lube.",
      icon: <Sparkles size={18} className="text-orange-400" />
    };
  }, [weather.temperature, t]);

  return (
    <div className="space-y-6 pb-28 max-w-2xl mx-auto">
      
      {/* 1. Holo-Viewport with Sidebar Stats */}
      <div className="flex gap-4 h-[480px]">
        <div className={`relative flex-1 rounded-[3rem] overflow-hidden border ${borderColor} shadow-2xl bg-black`}>
          <BicycleModel3D health={currentHealth} onReset={resetActiveBike} />
          
          <div className="absolute top-8 left-8 pointer-events-none flex flex-col gap-2 z-10">
             <div className="bg-cyan-500/20 backdrop-blur-xl px-4 py-2 rounded-2xl border border-cyan-500/30 flex items-center gap-2">
               <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-black">{currentBikeName}</span>
             </div>
          </div>
        </div>

        {/* Quick Stats Widget */}
        <div className={`w-24 shrink-0 ${surfaceColor}/40 backdrop-blur-2xl border ${borderColor} rounded-[3rem] p-4 flex flex-col justify-between shadow-xl`}>
          {Object.entries(currentHealth).map(([key, val]) => (
            <div key={key} className="group relative flex flex-col items-center gap-1">
              <div className="w-1.5 h-16 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div 
                  className="w-full transition-all duration-1000" 
                  // Fix: Cast val to number to resolve operator comparison error in the health stat rendering
                  style={{ height: `${val}%`, backgroundColor: (val as number) > 80 ? '#00A0FF' : (val as number) > 40 ? '#FFAA33' : '#FF0033', marginTop: 'auto' }} 
                />
              </div>
              <span className="text-[7px] font-mono text-slate-500 uppercase font-black truncate w-full text-center">{t(key as any)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Command Console & Pro Tips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Environmental Control Widget */}
        <div className={`${surfaceColor}/70 backdrop-blur-3xl border ${borderColor} rounded-[2.5rem] p-6 shadow-xl space-y-4`}>
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] font-mono font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <ThermometerSnowflake size={14} /> {t('environmentControl')}
            </h3>
            <span className="text-xs font-mono font-black" style={{ color: themeColor }}>{weather.temperature}°C</span>
          </div>
          <input 
            type="range" min="-30" max="15" value={weather.temperature} 
            onChange={(e) => setTemperature(parseInt(e.target.value))}
            className="w-full h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer accent-cyan-500"
          />
          <div className="flex justify-between text-[8px] font-mono text-slate-500 uppercase font-black">
            <span>Arctic (-30)</span>
            <span>Thaw (+15)</span>
          </div>
        </div>

        {/* Master Tips Widget */}
        <div className={`${surfaceColor}/70 backdrop-blur-3xl border ${borderColor} rounded-[2.5rem] p-6 shadow-xl space-y-3 relative overflow-hidden group`}>
          <div className="flex items-center gap-2 text-[10px] font-mono font-black text-slate-500 uppercase tracking-widest">
            {situationalAdvice.icon}
            {t('proTips')}
          </div>
          <p className={`text-xs ${textColor} font-bold leading-relaxed`}>{situationalAdvice.text}</p>
          <div className="absolute -bottom-2 -right-2 opacity-5 group-hover:opacity-10 transition-opacity">
            <Zap size={64} className="text-cyan-400" />
          </div>
        </div>
      </div>

      {/* 3. Diagnostic Console */}
      <div className={`${surfaceColor}/70 backdrop-blur-3xl border ${borderColor} rounded-[2.5rem] overflow-hidden shadow-2xl`}>
        <div className="grid grid-cols-2 divide-x divide-white/10 border-b border-white/5">
          <button 
            onClick={startSonicProbe}
            disabled={sonicScanning}
            className={`flex items-center justify-center gap-4 py-6 font-mono text-[11px] font-black uppercase tracking-[0.3em] transition-all ${sonicScanning ? 'bg-cyan-500 text-white animate-pulse' : 'hover:bg-cyan-500/10 text-cyan-400'}`}
          >
            <Radio size={18} className={sonicScanning ? 'animate-spin' : ''} />
            {t('sonicPulse')}
          </button>
          <button 
            onClick={() => document.getElementById('cam-input')?.click()}
            className="flex items-center justify-center gap-4 py-6 font-mono text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-white hover:bg-white/5 transition-all"
          >
            <Camera size={18} />
            {t('visualSync')}
            <input id="cam-input" type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between gap-6">
            <div className="flex gap-3">
              {images.map((img, i) => (
                <div key={i} className="group relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-white/5 hover:border-cyan-500 transition-all shadow-xl">
                  <img src={img} className="w-full h-full object-cover" />
                  <button onClick={() => setImages(images.filter((_, idx) => idx !== i))} className="absolute inset-0 bg-red-600/90 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"><X size={18} className="text-white" /></button>
                </div>
              ))}
              {images.length > 0 && images.length < 3 && (
                <button onClick={() => document.getElementById('cam-input')?.click()} className="w-16 h-16 rounded-2xl border-2 border-dashed border-white/10 flex items-center justify-center text-slate-600 hover:border-cyan-500/50 hover:text-cyan-500 transition-all"><Plus size={20} /></button>
              )}
            </div>
            
            <button 
              onClick={startAnalysis}
              disabled={images.length === 0 || analyzing}
              className={`flex-1 py-4 rounded-2xl font-mono text-[11px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 ${images.length > 0 ? 'bg-cyan-600 text-white shadow-[0_15px_30px_rgba(8,145,178,0.4)] hover:-translate-y-1 active:translate-y-0' : 'bg-slate-800 text-slate-600'}`}
            >
              {analyzing ? <Loader2 size={18} className="animate-spin" /> : <Microscope size={18} />}
              {analyzing ? t('analyzing') : t('startScan')}
            </button>
          </div>

          {sonicScanning && <AudioVisualizer isRecording={isRecording} />}
        </div>
      </div>

      {/* 4. Global Diagnosis HUD */}
      {result && !analyzing && (
        <div className={`${surfaceColor}/95 backdrop-blur-3xl rounded-[3rem] border border-white/10 p-8 animate-in slide-in-from-bottom-10 duration-1000 shadow-3xl relative overflow-hidden`}>
          <div className="absolute -top-12 -right-12 opacity-5 pointer-events-none text-cyan-400 rotate-12 scale-150">
            <LayoutGrid size={200} />
          </div>
          
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-5">
              <div className={`w-4 h-4 rounded-full shadow-[0_0_20px] ${result.status === SafetyStatus.SAFE ? 'bg-green-500 shadow-green-500/50' : 'bg-orange-500 shadow-orange-500/50'}`} />
              <h4 className="text-sm font-mono font-black uppercase text-slate-300 tracking-[0.4em]">{result.component}</h4>
            </div>
            <div className={`text-[11px] font-mono font-black px-5 py-2 rounded-full border shadow-inner uppercase tracking-widest ${result.status === SafetyStatus.SAFE ? 'border-green-500/30 text-green-500 bg-green-500/5' : 'border-orange-500/30 text-orange-500 bg-orange-500/5'}`}>
              {t('healthStatus')}: {result.status}
            </div>
          </div>

          <p className="text-base leading-relaxed text-slate-400 mb-8 pl-6 border-l-4 border-white/10 italic">"{result.conditionDescription}"</p>
          
          <div className="bg-cyan-500/10 rounded-[2rem] p-6 border border-cyan-500/20 flex items-start gap-6 shadow-2xl">
            <div className="p-4 bg-cyan-500/20 rounded-2xl text-cyan-400 shadow-xl border border-cyan-500/30">
              <Zap size={24} />
            </div>
            <div>
              <p className="text-[11px] font-mono font-black text-cyan-400 uppercase tracking-[0.2em] mb-2">{t('technicianProtocol')}</p>
              <p className={`text-base ${textColor} font-bold leading-snug`}>{result.maintenanceAdvice}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
