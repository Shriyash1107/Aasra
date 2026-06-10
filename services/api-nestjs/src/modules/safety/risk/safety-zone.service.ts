import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { RiskZone } from './risk-zone.model';
import { RiskLevel } from './risk-levels';

@Injectable()
export class SafetyZoneService {
  private readonly zones: RiskZone[] = [];
  private seeded = false;

  private seedIfNeeded() {
    if (this.seeded) return;
    this.seeded = true;

    const now = new Date();

    const seed: Array<{
      latitude: number;
      longitude: number;
      radiusMeters: number;
      riskLevel: RiskLevel;
      source: string;
      createdAtOffsetMinutes: number;
    }> = [
      {
        latitude: 12.9716,
        longitude: 77.5946,
        radiusMeters: 800,
        riskLevel: 'Moderate',
        source: 'MVP-seed',
        createdAtOffsetMinutes: 180,
      },
      {
        latitude: 12.9352,
        longitude: 77.6245,
        radiusMeters: 1000,
        riskLevel: 'High',
        source: 'MVP-seed',
        createdAtOffsetMinutes: 600,
      },
      {
        latitude: 12.9611,
        longitude: 77.6387,
        radiusMeters: 900,
        riskLevel: 'Critical',
        source: 'MVP-seed',
        createdAtOffsetMinutes: 900,
      },
    ];

    this.zones.push(
      ...seed.map((z) => ({
        id: uuidv4(),
        latitude: z.latitude,
        longitude: z.longitude,
        radiusMeters: z.radiusMeters,
        riskLevel: z.riskLevel,
        source: z.source,
        createdAt: new Date(now.getTime() - z.createdAtOffsetMinutes * 60_000),
      })),
    );
  }

  async listAll() {
    this.seedIfNeeded();
    return this.zones;
  }

  async getNearby(latitude: number, longitude: number, radiusMeters: number) {
    this.seedIfNeeded();
    const nearby = this.zones.filter((z) => {
      const distance = haversineMeters(latitude, longitude, z.latitude, z.longitude);
      return distance <= radiusMeters;
    });

    return nearby;
  }
}

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371000; // meters

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

