import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { SafetyIncident } from './safety-incident.model';
import { SafetyIncidentCategory, SafetyIncidentSeverity } from '../dto/safety-incident-response.dto';

@Injectable()
export class SafetyIncidentService {
  private readonly incidents: SafetyIncident[] = [];

  // MVP: Seed data once per service instance
  private seeded = false;

  private seedIfNeeded() {
    if (this.seeded) return;
    this.seeded = true;

    const now = new Date();
    const seed: Array<{
      latitude: number;
      longitude: number;
      category: SafetyIncidentCategory;
      severity: SafetyIncidentSeverity;
      createdAtOffsetMinutes: number;
    }> = [
      {
        latitude: 12.9716,
        longitude: 77.5946,
        category: 'Theft',
        severity: 'Moderate',
        createdAtOffsetMinutes: 120,
      },
      {
        latitude: 12.9352,
        longitude: 77.6245,
        category: 'Robbery',
        severity: 'High',
        createdAtOffsetMinutes: 420,
      },
      {
        latitude: 12.9611,
        longitude: 77.6387,
        category: 'Harassment',
        severity: 'Critical',
        createdAtOffsetMinutes: 720,
      },
      {
        latitude: 12.2958,
        longitude: 76.6394,
        category: 'Assault',
        severity: 'High',
        createdAtOffsetMinutes: 1800,
      },
    ];

    this.incidents.push(
      ...seed.map((s) => ({
        id: uuidv4(),
        latitude: s.latitude,
        longitude: s.longitude,
        category: s.category,
        severity: s.severity,
        createdAt: new Date(now.getTime() - s.createdAtOffsetMinutes * 60_000),
      })),
    );
  }

  async listAll() {
    this.seedIfNeeded();
    return this.incidents;
  }

  async getNearby(latitude: number, longitude: number, radiusMeters: number) {
    this.seedIfNeeded();

    const nearby = this.incidents.filter((i) => {
      const distance = haversineMeters(latitude, longitude, i.latitude, i.longitude);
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

