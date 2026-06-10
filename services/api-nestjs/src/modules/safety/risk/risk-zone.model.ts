import { RiskLevel } from './risk-levels';

export type RiskZone = {
  id: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  riskLevel: RiskLevel;
  source: string;
  createdAt: Date;
};

