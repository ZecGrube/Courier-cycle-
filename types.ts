
export enum SafetyStatus {
  SAFE = 'SAFE',
  WARNING = 'WARNING',
  CRITICAL = 'CRITICAL',
  LOCKED = 'LOCKED'
}

export type ThemeMode = 'dark' | 'light';
export type AppLanguage = 'RU' | 'EN';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  level: 'rookie' | 'expert' | 'master';
  exp: number;
}

export interface ComponentHealth {
  brakes: number;
  chain: number;
  tires: number;
  frame: number;
  transmission: number;
}

export interface BicycleProfile {
  id: string;
  name: string;
  health: ComponentHealth;
}

export interface CalibrationState {
  lastCalibrationDate: string;
  isLocked: boolean;
  daysUntilNext: number;
}

export interface DiagnosticResult {
  component: string;
  status: SafetyStatus;
  conditionDescription: string;
  maintenanceAdvice: string;
  confidence: number;
  socialProof: string;
  healthMap: ComponentHealth;
  acousticNote?: string;
}

export interface WeatherState {
  temperature: number;
  condition: 'clear' | 'snow' | 'ice_storm';
}

export type HazardType = 'ice' | 'salt' | 'traffic';

export interface Hazard {
  id: string;
  type: HazardType;
  location: string;
  reporterLevel: 'rookie' | 'expert' | 'master';
  timestamp: string;
  coordinates: { x: number; y: number };
}
