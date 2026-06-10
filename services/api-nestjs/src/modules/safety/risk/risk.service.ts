import { Injectable } from '@nestjs/common';
import { NearbyLocationDto } from '../dto/nearby-location.dto';
import { ScoreQueryDto } from '../dto/score-query.dto';
import { SafetyIncidentService } from '../safety-incident/safety-incident.service';
import { SafetyZoneService } from './safety-zone.service';
import { RiskLevel } from './risk-levels';

@Injectable()
export class RiskService {
  constructor(
    private readonly zoneService: SafetyZoneService,
    private readonly incidentService: SafetyIncidentService,
  ) {}

  async getAllRiskZones() {
    return this.zoneService.listAll();
  }

  async getNearbyRiskZones(query: NearbyLocationDto) {
    const radiusMeters = query.radius ?? 1500;
    return this.zoneService.getNearby(query.latitude, query.longitude, radiusMeters);
  }

  async getAllIncidents() {
    return this.incidentService.listAll();
  }

  async getNearbyIncidents(query: NearbyLocationDto) {
    const radiusMeters = query.radius ?? 1500;
    return this.incidentService.getNearby(query.latitude, query.longitude, radiusMeters);
  }

  async getSafetyScore(query: ScoreQueryDto): Promise<{
    score: number;
    riskLevel: RiskLevel;
    nearbyIncidentsCount: number;
  }> {
    const radiusMeters = 1200;
    const incidents = await this.incidentService.getNearby(query.latitude, query.longitude, radiusMeters);

    const nearbyIncidentsCount = incidents.length;

    const severityWeight = (s: any) => {
      switch (s) {
        case 'Low':
          return 1;
        case 'Moderate':
          return 2;
        case 'High':
          return 3;
        case 'Critical':
          return 4;
        default:
          return 1;
      }
    };

    const points = incidents.reduce((sum, i) => sum + severityWeight(i.severity), 0);

    const raw = points * 12 + nearbyIncidentsCount * 6;
    const score = Math.min(100, Math.round(raw));

    const riskLevel: RiskLevel = classifyRiskLevel(score);

    return {
      score,
      riskLevel,
      nearbyIncidentsCount,
    };
  }
}

function classifyRiskLevel(score: number): RiskLevel {
  if (score <= 24) return 'Low';
  if (score <= 49) return 'Moderate';
  if (score <= 74) return 'High';
  return 'Critical';
}


