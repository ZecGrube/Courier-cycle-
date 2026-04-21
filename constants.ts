import { SafetyStatus } from './types';

export const COLORS = {
  [SafetyStatus.SAFE]: '#00A0FF',     // Arctic Ice
  [SafetyStatus.WARNING]: '#FFAA33',  // Winter Sunset
  [SafetyStatus.CRITICAL]: '#8A0303', // Frozen Blood
  [SafetyStatus.LOCKED]: '#52525b',   // Grey/Disabled
};

export const MOCK_HAZARDS = [
  { id: '1', type: 'salt', location: 'Downtown Hub', reporterLevel: 'master', timestamp: '2023-11-15T08:30:00Z', coordinates: { x: 20, y: 40 } },
  { id: '2', type: 'ice', location: 'Bridge North', reporterLevel: 'expert', timestamp: '2023-11-15T09:15:00Z', coordinates: { x: 60, y: 70 } },
  { id: '3', type: 'traffic', location: 'Market St', reporterLevel: 'rookie', timestamp: '2023-11-15T09:20:00Z', coordinates: { x: 45, y: 20 } },
];
