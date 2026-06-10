export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Critical';

export class RiskZone {
  id!: string;
  latitude!: number;
  longitude!: number;
  radiusMeters!: number;
  riskLevel!: RiskLevel;
  source!: string;
  createdAt!: Date;
}

