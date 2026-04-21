
import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Float, ContactShadows, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { ComponentHealth, SafetyStatus } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  RotateCcw, 
  HeartPulse, 
  Zap, 
  X, 
  Plus, 
  Minus, 
  Maximize, 
  Minimize,
  Box,
  ShieldCheck,
  Info
} from 'lucide-react';

const getStatusInfo = (val: number) => {
  if (isNaN(val)) return { color: '#52525b', label: 'OFF', status: SafetyStatus.LOCKED };
  if (val > 80) return { color: '#00A0FF', label: 'OK', status: SafetyStatus.SAFE };
  if (val > 40) return { color: '#FFAA33', label: 'WARN', status: SafetyStatus.WARNING };
  return { color: '#FF0033', label: 'CRIT', status: SafetyStatus.CRITICAL };
};

const createGritTexture = () => {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#888888';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 5000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const pSize = Math.random() * 1.5;
      const lightness = Math.random() * 100 + 155;
      ctx.fillStyle = `rgb(${lightness}, ${lightness}, ${lightness})`;
      ctx.fillRect(x, y, pSize, pSize);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
};

const gritTexture = createGritTexture();

const MATERIALS = {
  carbon: new THREE.MeshStandardMaterial({ 
    color: '#0a0a0a', 
    metalness: 0.6, 
    roughness: 0.45, 
    roughnessMap: gritTexture,
    envMapIntensity: 1.5 
  }),
  steel: new THREE.MeshStandardMaterial({ 
    color: '#cccccc', 
    metalness: 1.0, 
    roughness: 0.05, 
    envMapIntensity: 2.8 
  }),
  aluminum: new THREE.MeshStandardMaterial({ 
    color: '#777777', 
    metalness: 0.85, 
    roughness: 0.35, 
    roughnessMap: gritTexture,
    envMapIntensity: 1.8 
  }),
  rubber: new THREE.MeshStandardMaterial({ 
    color: '#050505', 
    metalness: 0, 
    roughness: 0.95, 
    roughnessMap: gritTexture 
  }),
};

interface TooltipState {
  name: string;
  health: number;
  x: number;
  y: number;
}

const CyberPart: React.FC<React.PropsWithChildren<{ 
  health: number, 
  isSelected: boolean, 
  isHovered: boolean,
  onClick: () => void, 
  onHover: (e: any) => void,
  onUnhover: () => void,
  name: string,
  material?: THREE.Material
}>> = ({ 
  children, 
  health = 100, 
  isSelected, 
  isHovered,
  onClick,
  onHover,
  onUnhover,
  name,
  material
}) => {
  const meshRef = useRef<THREE.Group>(null);
  const { color } = useMemo(() => getStatusInfo(health), [health]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    const isCritical = health < 40;
    const basePulse = isCritical ? 1 + Math.sin(t * 12) * 0.6 : 0.3 + Math.sin(t * 1.5) * 0.1;
    const intensity = isSelected ? 1.5 : (isHovered ? 1.2 : basePulse);
    
    meshRef.current.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const meshChild = child as THREE.Mesh;
        const mat = meshChild.material as THREE.MeshStandardMaterial;
        if (mat && mat.emissive) {
          mat.emissive.set(isSelected ? '#ffffff' : color);
          mat.emissiveIntensity = intensity;
        }
      }
    });
  });

  return (
    <group 
      ref={meshRef} 
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onPointerOver={(e) => { e.stopPropagation(); onHover(e); }}
      onPointerMove={(e) => { e.stopPropagation(); onHover(e); }}
      onPointerOut={(e) => { e.stopPropagation(); onUnhover(); }}
    >
      {React.Children.map(children, (child) => 
        React.isValidElement(child) ? React.cloneElement(child as React.ReactElement<any>, {
          material: material || MATERIALS.carbon
        }) : child
      )}
    </group>
  );
};

const ChainLink = ({ position, rotation }: any) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0, 0, 0.015]} material={MATERIALS.steel}>
      <boxGeometry args={[0.04, 0.015, 0.005]} />
    </mesh>
    <mesh position={[0, 0, -0.015]} material={MATERIALS.steel}>
      <boxGeometry args={[0.04, 0.015, 0.005]} />
    </mesh>
    <mesh position={[0.015, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={MATERIALS.steel}>
      <cylinderGeometry args={[0.005, 0.005, 0.04, 8]} />
    </mesh>
    <mesh position={[-0.015, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={MATERIALS.steel}>
      <cylinderGeometry args={[0.005, 0.005, 0.04, 8]} />
    </mesh>
  </group>
);

const ChainSystem = ({ health, isSelected, hoveredName, onHover, onUnhover, onClick }: any) => {
  const chainRef = useRef<THREE.Group>(null);
  const links = useMemo(() => {
    const arr = [];
    const linkSpacing = 0.04;
    for(let x = -0.7; x <= 0.55; x += linkSpacing) {
      arr.push({ pos: [x, -0.32, 0.1], rot: [0, 0, 0] });
    }
    for(let x = -0.7; x <= 0.55; x += linkSpacing) {
      arr.push({ pos: [x, -0.58, 0.1], rot: [0, 0, 0] });
    }
    for(let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI - Math.PI/2;
      arr.push({ 
        pos: [0.55 + Math.cos(angle) * 0.13, -0.45 + Math.sin(angle) * 0.13, 0.1], 
        rot: [0, 0, angle + Math.PI/2] 
      });
    }
    for(let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI + Math.PI/2;
      arr.push({ 
        pos: [-0.72 + Math.cos(angle) * 0.11, -0.45 + Math.sin(angle) * 0.11, 0.1], 
        rot: [0, 0, angle + Math.PI/2] 
      });
    }
    return arr;
  }, []);

  useFrame((state) => {
    if(chainRef.current) {
      chainRef.current.position.y = -0.01 + Math.sin(state.clock.getElapsedTime() * 10) * 0.002;
    }
  });

  return (
    <group ref={chainRef}>
      <CyberPart 
        health={health} 
        isSelected={isSelected} 
        isHovered={hoveredName === 'chain'}
        onClick={onClick} 
        onHover={(e) => onHover('chain', health, e)}
        onUnhover={onUnhover}
        name="chain"
      >
        {links.map((l, i) => (
          <ChainLink key={i} position={l.pos} rotation={l.rot} />
        ))}
      </CyberPart>
    </group>
  );
};

const Wheel = ({ position, health, isSelected, hoveredName, onHover, onUnhover, onClick, name }: any) => {
  const wheelRef = useRef<THREE.Group>(null);
  useFrame(() => {
    if (wheelRef.current) wheelRef.current.rotation.z -= 0.03;
  });
  const spokes = useMemo(() => {
    const arr = [];
    const count = 24;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const direction = i % 2 === 0 ? 1 : -1;
      const offset = 0.1 * direction;
      arr.push({ angle, direction, offset });
    }
    return arr;
  }, []);

  const isPartHovered = hoveredName === name;

  return (
    <group position={position} ref={wheelRef}>
      <CyberPart 
        health={health} 
        isSelected={isSelected} 
        isHovered={isPartHovered}
        onClick={onClick} 
        onHover={(e) => onHover(name, health, e)}
        onUnhover={onUnhover}
        name={name} 
        material={MATERIALS.rubber}
      >
        <mesh><torusGeometry args={[0.7, 0.055, 12, 64]} /></mesh>
      </CyberPart>
      <CyberPart 
        health={health} 
        isSelected={isSelected} 
        isHovered={isPartHovered}
        onClick={onClick} 
        onHover={(e) => onHover(name, health, e)}
        onUnhover={onUnhover}
        name={name} 
        material={MATERIALS.aluminum}
      >
        <mesh><torusGeometry args={[0.66, 0.02, 10, 64]} /></mesh>
      </CyberPart>
      <group rotation={[Math.PI / 2, 0, 0]}>
        {spokes.map((s, i) => (
          <mesh 
            key={i} 
            rotation={[s.direction * 0.05, 0, s.angle]} 
            position={[0, 0, s.offset * 0.1]} 
            material={MATERIALS.steel}
          >
            <cylinderGeometry args={[0.002, 0.002, 1.3]} />
          </mesh>
        ))}
      </group>
      <mesh material={MATERIALS.aluminum} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.12, 16]} />
      </mesh>
      <mesh position={[0, 0, 0.07]} material={MATERIALS.steel}>
        <torusGeometry args={[0.16, 0.015, 6, 48]} />
      </mesh>
    </group>
  );
};

export const BicycleModel3D: React.FC<{ health: ComponentHealth; onReset?: () => void }> = ({ health, onReset }) => {
  const { t, ta } = useLanguage();
  const [showManifest, setShowManifest] = useState(true);
  const [focusedComponent, setFocusedComponent] = useState<string | null>(null);
  const [hoveredTooltip, setHoveredTooltip] = useState<TooltipState | null>(null);
  const [zoom, setZoom] = useState(4.2);

  const avgHealth = useMemo(() => {
    if (!health) return 0;
    const vals = Object.values(health) as unknown as number[];
    return Math.round(vals.reduce((a: number, b: number) => a + (isNaN(b) ? 0 : b), 0) / vals.length);
  }, [health]);

  const { color: avgColor } = useMemo(() => getStatusInfo(avgHealth), [avgHealth]);

  const handleZoom = (delta: number) => {
    setZoom(prev => Math.min(7, Math.max(1.5, prev + delta)));
  };

  const handleHover = (name: string, healthVal: number, event: any) => {
    setHoveredTooltip({ name, health: healthVal, x: event.clientX, y: event.clientY });
  };

  const handleUnhover = () => setHoveredTooltip(null);

  if (!health) return <div className="flex items-center justify-center h-full text-slate-500 font-mono text-xs uppercase tracking-widest">{t('analyzing')}</div>;

  return (
    <div className="h-full w-full relative bg-[#020617] group/viewport overflow-hidden cursor-crosshair">
      {/* 2D Tooltip */}
      {hoveredTooltip && (
        <div className="fixed pointer-events-none z-[100]" style={{ left: hoveredTooltip.x + 15, top: hoveredTooltip.y - 40 }}>
          <div className="bg-black/90 backdrop-blur-xl border border-white/20 rounded-xl px-4 py-2 shadow-2xl flex items-center gap-3">
            <div className="w-1.5 h-1.5 rounded-full animate-pulse shadow-[0_0_10px]" style={{ backgroundColor: getStatusInfo(hoveredTooltip.health).color }} />
            <div className="flex flex-col">
              <span className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-tighter">{t(hoveredTooltip.name as any)} {t('globalIntegrity' as any)}</span>
              <span className="text-sm font-mono font-black tracking-tighter" style={{ color: getStatusInfo(hoveredTooltip.health).color }}>{hoveredTooltip.health}%</span>
            </div>
          </div>
        </div>
      )}

      {/* Global Health HUD */}
      <div className="absolute top-0 inset-x-0 z-50 pointer-events-none">
        <div className="max-w-md mx-auto mt-6 px-6">
          <div className="bg-black/80 backdrop-blur-xl rounded-full border border-white/10 p-1 px-4 flex items-center gap-4 pointer-events-auto shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            <div className="p-1.5 rounded-full bg-white/5 border border-white/5">
              <ShieldCheck size={14} style={{ color: avgColor }} className="animate-pulse" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex justify-between items-center">
                <p className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest">{t('globalIntegrity')}</p>
                <p className="text-[11px] font-mono font-black tracking-tighter" style={{ color: avgColor }}>{avgHealth}%</p>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full transition-all duration-1000 ease-out" style={{ width: `${avgHealth}%`, backgroundColor: avgColor, boxShadow: `0 0 10px ${avgColor}44` }} />
              </div>
            </div>
            <button onClick={onReset} className="p-1.5 text-slate-500 hover:text-white transition-colors pointer-events-auto"><RotateCcw size={14} /></button>
          </div>
        </div>
      </div>

      {/* Status Bar Indicators */}
      <div className="absolute top-20 left-6 z-20 pointer-events-none space-y-2">
        <div className="bg-black/60 backdrop-blur-md p-3 rounded-2xl border border-white/10 pointer-events-auto">
          <div className="flex gap-1.5 mb-1.5">
            {Object.entries(health).map(([key, h]) => (
              <div key={key} className="group relative">
                <div className="w-1.5 h-6 rounded-full bg-white/5 overflow-hidden">
                  <div className="w-full transition-all duration-1000" style={{ height: `${h}%`, backgroundColor: getStatusInfo(h as number).color, marginTop: 'auto' }} />
                </div>
              </div>
            ))}
          </div>
          <p className="text-[8px] font-mono text-cyan-500 font-black uppercase tracking-widest text-center">{t('diagnosticSync')}</p>
        </div>
      </div>

      <Canvas shadows onPointerMissed={() => { setFocusedComponent(null); handleUnhover(); }}>
        <PerspectiveCamera makeDefault position={[0, 0, zoom]} fov={35} />
        <ambientLight intensity={0.5} />
        <pointLight position={[5, 10, 5]} intensity={2.5} color="#00A0FF" />
        <pointLight position={[-5, 5, -5]} intensity={1.5} color="#FFAA33" />
        <Environment preset="night" />
        
        <Float speed={1.8} rotationIntensity={0.15} floatIntensity={0.3}>
          <group position={[0, -0.2, 0]}>
            <CyberPart name="frame" health={health.frame} isSelected={focusedComponent === 'frame'} isHovered={hoveredTooltip?.name === 'frame'} onClick={() => setFocusedComponent('frame')} onHover={(e) => handleHover('frame', health.frame, e)} onUnhover={handleUnhover} material={MATERIALS.carbon}>
              <mesh position={[-0.5, 0.2, 0]} rotation={[0,0,0.15]}><cylinderGeometry args={[0.07, 0.05, 1.25]} /></mesh>
              <mesh position={[-0.1, -0.1, 0]} rotation={[0,0,-1.15]}><cylinderGeometry args={[0.06, 0.06, 1.25]} /></mesh>
              <mesh position={[-0.1, 0.65, 0]} rotation={[0,0,-1.57]}><cylinderGeometry args={[0.05, 0.045, 1.25]} /></mesh>
              <mesh position={[0.55, 0.6, 0]} rotation={[0,0,0.3]}><cylinderGeometry args={[0.08, 0.08, 0.35, 32]} /></mesh>
            </CyberPart>

            <CyberPart name="transmission" health={health.transmission} isSelected={focusedComponent === 'transmission'} isHovered={hoveredTooltip?.name === 'transmission'} onClick={() => setFocusedComponent('transmission')} onHover={(e) => handleHover('transmission', health.transmission, e)} onUnhover={handleUnhover} material={MATERIALS.steel}>
               <mesh position={[-0.72, -0.45, 0.08]} rotation={[Math.PI/2, 0, 0]}>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <mesh key={i} position={[0, 0, i * 0.012]}>
                      <cylinderGeometry args={[0.11 - i * 0.01, 0.11 - i * 0.01, 0.01, 32]} />
                    </mesh>
                  ))}
               </mesh>
            </CyberPart>

            <ChainSystem health={health.chain} isSelected={focusedComponent === 'chain'} hoveredName={hoveredTooltip?.name} onHover={handleHover} onUnhover={handleUnhover} onClick={() => setFocusedComponent('chain')} />

            <Wheel position={[-1.35, -0.45, 0]} health={health.tires} isSelected={focusedComponent === 'tires'} hoveredName={hoveredTooltip?.name} onHover={handleHover} onUnhover={handleUnhover} onClick={() => setFocusedComponent('tires')} name="tires" />
            <Wheel position={[1.35, -0.45, 0]} health={health.tires} isSelected={focusedComponent === 'tires'} hoveredName={hoveredTooltip?.name} onHover={handleHover} onUnhover={handleUnhover} onClick={() => setFocusedComponent('tires')} name="tires" />
          </group>
        </Float>

        <ContactShadows position={[0, -1.2, 0]} opacity={0.7} scale={18} blur={3.0} far={5} />
        <OrbitControls enableZoom={false} autoRotate={!focusedComponent && !hoveredTooltip} autoRotateSpeed={0.5} maxPolarAngle={Math.PI/1.7} minPolarAngle={Math.PI/2.4} />
      </Canvas>

      {focusedComponent && (
        <div className="absolute bottom-10 left-10 right-10 z-40 animate-in slide-in-from-bottom-12 duration-1000">
          <div className="bg-[#0B1120]/95 backdrop-blur-3xl border border-cyan-500/30 rounded-[3rem] p-10 shadow-2xl flex items-center justify-between">
            <div className="flex items-center gap-10">
               <div className="p-6 bg-cyan-500/10 rounded-[2rem] border border-cyan-500/20">
                 <Zap className="text-cyan-400" size={36} />
               </div>
               <div>
                 <div className="flex items-center gap-4 mb-3">
                   <h4 className="text-base font-mono font-black text-white uppercase tracking-[0.4em]">{t(focusedComponent as any)} {t('actionProtocol')}</h4>
                 </div>
                 <div className="flex flex-wrap gap-4">
                   {ta(`steps_${focusedComponent}`).map((step, i) => (
                     <span key={i} className="text-xs bg-white/5 px-5 py-2.5 rounded-2xl text-slate-300 border border-white/5 flex items-center gap-3">
                       <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_12px_#06b6d4]" /> {step}
                     </span>
                   ))}
                 </div>
               </div>
            </div>
            <button onClick={() => setFocusedComponent(null)} className="p-5 text-slate-500 hover:text-white rounded-full transition-all"><X size={28} /></button>
          </div>
        </div>
      )}
    </div>
  );
};
