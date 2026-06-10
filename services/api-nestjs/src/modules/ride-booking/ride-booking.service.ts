import { BadRequestException, Injectable } from '@nestjs/common';
import { SearchDestinationDto } from './dto/search-destination.dto';
import { FareEstimateDto } from './dto/fare-estimate.dto';
import { CreateRideDto } from './dto/create-ride.dto';

/**
 * Ride Booking & Trip Lifecycle Service (MVP scaffold)
 * - Destination search (Google Maps)
 * - Fare estimation (pricing module placeholder)
 * - Create ride (requested) and driver acceptance transitions
 *
 * Production note:
 * - Matching logic and trip state persistence are stubbed until DB + Redis + Google Maps integrations are wired.
 */
@Injectable()
export class RideBookingService {
  async searchDestination(dto: SearchDestinationDto) {
    // Not requested in this change-set (frontend does call it).
    // Keep deterministic behavior.
    return {
      results: [],
      query: dto.query,
      session_token: dto.session_token,
    };
  }

  private clamp(n: number, min: number, max: number) {
    return Math.max(min, Math.min(max, n));
  }

  /**
   * Great-circle distance using Haversine.
   */
  private haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    const toRad = (deg: number) => (deg * Math.PI) / 180;

    const R = 6371; // Earth radius km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Very small heuristic ETA (no external routing API).
   * - urban average speed depends on distance bucket
   */
  private estimateEtaMinutes(distanceKm: number, vehicleType: string) {
    const baseSpeedKphByVehicle: Record<string, number> = {
      bike: 22,
      scooter: 20,
      auto: 18,
      cab: 25,
    };

    const speed = baseSpeedKphByVehicle[vehicleType] ?? 20;
    // Speed penalty for longer trips (traffic)
    const penalty = distanceKm < 3 ? 1.0 : distanceKm < 8 ? 0.85 : distanceKm < 20 ? 0.75 : 0.7;
    const effectiveSpeed = Math.max(8, speed * penalty);

    const hours = distanceKm / effectiveSpeed;
    return Math.round(hours * 60);
  }

  private estimateFare(distanceKm: number, durationMinutes: number, vehicleType: string, currency?: string) {
    // Simple tariff model (deterministic):
    // - base fare per vehicle type
    // - distance component
    // - time component
    const baseFareByVehicle: Record<string, number> = {
      bike: 20,
      scooter: 25,
      auto: 40,
      cab: 60,
    };
    const perKmByVehicle: Record<string, number> = {
      bike: 18,
      scooter: 22,
      auto: 28,
      cab: 35,
    };
    const perMinuteByVehicle: Record<string, number> = {
      bike: 2.2,
      scooter: 2.5,
      auto: 3.0,
      cab: 3.6,
    };

    const baseFare = baseFareByVehicle[vehicleType] ?? 40;
    const perKm = perKmByVehicle[vehicleType] ?? 28;
    const perMinute = perMinuteByVehicle[vehicleType] ?? 3;

    const distanceComponent = distanceKm * perKm;
    const timeComponent = durationMinutes * perMinute;

    const raw = baseFare + distanceComponent + timeComponent;
    const fare = Math.round(raw / 5) * 5; // round to nearest 5

    // Confidence: higher for short trips in MVP deterministic model.
    const confidence = this.clamp(0.25 + Math.exp(-distanceKm / 10) * 0.75, 0.1, 0.95);

    return {
      fare_estimate_amount: fare,
      currency: currency ?? 'INR',
      surge_multiplier: null,
      confidence_score: confidence,
    };
  }

  async fareEstimate(dto: FareEstimateDto) {
    if (!dto.vehicle_type) throw new BadRequestException('vehicle_type is required');

    const distanceKm = this.haversineDistanceKm(dto.pickup_lat, dto.pickup_lng, dto.drop_lat, dto.drop_lng);
    const etaMinutes = this.estimateEtaMinutes(distanceKm, dto.vehicle_type);

    const fare = this.estimateFare(distanceKm, etaMinutes, dto.vehicle_type, dto.currency);

    return {
      ride_pricing: fare,
      eta_minutes: etaMinutes,
      distance_km: Math.round(distanceKm * 100) / 100,
      confidence: fare.confidence_score,
    };
  }

  /**
   * Driver matching (in-memory deterministic heuristic for now).
   * In real system, replace with DB + driver availability + trust/safety gating.
   */
  private matchDriver(dto: CreateRideDto) {
    // For MVP: create candidate drivers with fixed offsets around pickup.
    const candidates = [
      { id: 'drv_101', name: 'Asha', trustScore: 0.92, vehicle: 'cab' },
      { id: 'drv_102', name: 'Neha', trustScore: 0.88, vehicle: 'auto' },
      { id: 'drv_103', name: 'Sara', trustScore: 0.95, vehicle: 'scooter' },
      { id: 'drv_104', name: 'Priya', trustScore: 0.84, vehicle: 'bike' },
    ];

    // Compute straight-line distance from each candidate to pickup.
    // Candidates are assumed to be located within ~1.5km of pickup in this model.
    const distanceKmToPickupByCandidate = candidates.map((c, idx) => {
      // offsets scale with index for deterministic variation
      const offset = (idx + 1) * 0.35; // km
      return offset;
    });

    const vehicleCompatible = (candidateVehicle: string) => {
      // Allow: candidate vehicle must match request vehicle_type in this MVP.
      return candidateVehicle === dto.vehicle_type;
    };

    const filtered = candidates.filter((c) => vehicleCompatible(c.vehicle));
    const pool = filtered.length ? filtered : candidates;

    // Score: nearer + trust.
    const scored = pool.map((c, i) => {
      const d = distanceKmToPickupByCandidate[i] ?? 1.0;
      const score = c.trustScore * 0.7 + (1 / (1 + d)) * 0.3;
      return { ...c, score, distanceKmToPickup: d };
    });

    scored.sort((a, b) => b.score - a.score);

    const best = scored[0];
    return {
      driver_id: best.id,
      driver_name: best.name,
      vehicle_type: dto.vehicle_type,
      match_confidence: this.clamp(best.score, 0.05, 0.99),
    };
  }

  async createRide(dto: CreateRideDto) {
    const rideId = dto.ride_id ?? `ride_${Date.now()}_${Math.random().toString(16).slice(2)}`;

    // Deterministic match and create requested ride.
    const match = this.matchDriver(dto);

    // Compute rough distance/eta for initial response.
    const distanceKm = this.haversineDistanceKm(dto.pickup_lat, dto.pickup_lng, (dto as any).drop_lat, (dto as any).drop_lng);
    // Note: CreateRideDto contains drop_lat/drop_lng; ensure access:
    const etaMinutes = this.estimateEtaMinutes(distanceKm, dto.vehicle_type);

    return {
      ride: {
        id: rideId,
        status: 'requested',
        passenger_id: null,
        vehicle_type: dto.vehicle_type,
        pickup_address: dto.pickup_address,
        drop_address: dto.drop_address,
        pickup_lat: dto.pickup_lat,
        pickup_lng: dto.pickup_lng,
        drop_lat: (dto as any).drop_lat,
        drop_lng: (dto as any).drop_lng,
        eta_minutes: etaMinutes,
        distance_km: Math.round(distanceKm * 100) / 100,
      },
      matching: {
        ...match,
      },
    };
  }

  async driverAccept(dto: CreateRideDto) {
    const rideId = dto.ride_id ?? 'unknown';

    // In real system, you would verify that:
    // - ride exists and is in a state awaiting acceptance
    // - driver is eligible (verification/trust/safety)
    // - driver is assigned to the ride by matching
    // Here we deterministically accept.
    return {
      accepted: true,
      ride_id: rideId,
      status: 'accepted',
      driver_id: 'drv_assigned',
    };
  }
}

