import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { RideBookingService } from '../ride-booking/ride-booking.service';
import { SosIncident } from '../sos/models/sos-incident.model';
import { SosService } from '../sos/sos.service';
import { GetAdminRidesDto } from './dto/get-admin-rides.dto';
import { GetAdminRideDto } from './dto/get-admin-ride.dto';
import { GetAdminRideStatsDto } from './dto/get-admin-ride-stats.dto';
import { GetAdminSosAlertsDto } from './dto/get-admin-sos-alerts.dto';

// MVP note:
// - Ride booking and SOS services are currently in-memory scaffolds.
// - This Admin module provides a deterministic admin view using those MVP structures.
// - TODO: Replace with DB queries + proper admin RBAC.

type AdminRideStatus = 'requested' | 'accepted' | 'started' | 'completed' | 'cancelled';

export type AdminRideListItem = {
  rideId: string;
  passengerName: string;
  driverName: string;
  pickup: { address?: string; lat?: number; lng?: number };
  destination: { address?: string; lat?: number; lng?: number };
  status: AdminRideStatus;
  startTime: Date;
};

export type AdminRideDetails = {
  rideId: string;
  status: AdminRideStatus;
  startTime: Date;
  passenger: { id: string; name: string };
  driver: { id: string; name: string };
  vehicle: { type: string };
  pickup: { address?: string; lat?: number; lng?: number };
  destination: { address?: string; lat?: number; lng?: number };
  timeline: Array<{ at: Date; event: string }>;
};

export type AdminRideStats = {
  activeRides: number;
  completedToday: number;
  cancelledToday: number;
  sosIncidentsToday: number;
};

export type AdminSosAlertPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export type AdminSosAlert = {
  rideId: string;
  passengerName: string;
  driverName: string;
  alertTime: Date;
  priority: AdminSosAlertPriority;
};

@Injectable()
export class AdminRidesService {
  // In-memory admin ride view scaffold.
  // TODO: Replace with DB + authoritative ride lifecycle state.
  private readonly rides = new Map<string, AdminRideListItem & { timeline: AdminRideDetails['timeline']; passengerRef: string; driverRef: string; vehicleType: string }>();

  private seeded = false;

  constructor(
    private readonly rideBookingService: RideBookingService,
    private readonly sosService: SosService,
  ) {}

  private seedIfNeeded() {
    if (this.seeded) return;
    this.seeded = true;

    const now = Date.now();

    const samples: Array<{
      rideId: string;
      passengerRef: string;
      driverRef: string;
      passengerName: string;
      driverName: string;
      vehicleType: string;
      pickupAddress: string;
      destinationAddress: string;
      status: AdminRideStatus;
      startTime: number;
    }> = [
      {
        rideId: 'ride_1',
        passengerRef: 'psg_1',
        driverRef: 'drv_101',
        passengerName: 'Asha Passenger',
        driverName: 'Asha Driver',
        vehicleType: 'cab',
        pickupAddress: 'MG Road',
        destinationAddress: 'Indiranagar',
        status: 'accepted',
        startTime: now - 1000 * 60 * 25,
      },
      {
        rideId: 'ride_2',
        passengerRef: 'psg_2',
        driverRef: 'drv_102',
        passengerName: 'Neha Passenger',
        driverName: 'Neha Driver',
        vehicleType: 'auto',
        pickupAddress: 'Koramangala',
        destinationAddress: 'Jayanagar',
        status: 'started',
        startTime: now - 1000 * 60 * 55,
      },
      {
        rideId: 'ride_3',
        passengerRef: 'psg_3',
        driverRef: 'drv_103',
        passengerName: 'Sara Passenger',
        driverName: 'Sara Driver',
        vehicleType: 'scooter',
        pickupAddress: 'HSR Layout',
        destinationAddress: 'Electronic City',
        status: 'completed',
        startTime: now - 1000 * 60 * 60 * 6,
      },
    ];

    for (const s of samples) {
      const item: AdminRideListItem & {
        timeline: AdminRideDetails['timeline'];
        passengerRef: string;
        driverRef: string;
        vehicleType: string;
      } = {
        rideId: s.rideId,
        passengerName: s.passengerName,
        driverName: s.driverName,
        pickup: { address: s.pickupAddress },
        destination: { address: s.destinationAddress },
        status: s.status,
        startTime: new Date(s.startTime),
        timeline: [
          { at: new Date(s.startTime), event: 'Ride started' },
          { at: new Date(s.startTime + 1000 * 60 * 2), event: 'Driver accepted' },
          { at: new Date(s.startTime + 1000 * 60 * 12), event: 'Driver arrived' },
          { at: new Date(s.startTime + 1000 * 60 * 22), event: 'Trip update' },
        ],
        passengerRef: s.passengerRef,
        driverRef: s.driverRef,
        vehicleType: s.vehicleType,
      };

      this.rides.set(s.rideId, item);
    }
  }

  private isToday(d: Date) {
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }

  async listRides(dto: GetAdminRidesDto): Promise<{ items: AdminRideListItem[]; page: number; limit: number; total: number }> {
    this.seedIfNeeded();

    const all = Array.from(this.rides.values());

    const filtered = dto.status ? all.filter((r) => r.status === dto.status) : all;

    filtered.sort((a, b) => b.startTime.getTime() - a.startTime.getTime());

    const page = dto.page ?? 1;
    const limit = dto.limit ?? 20;

    const start = (page - 1) * limit;
    const items = filtered.slice(start, start + limit);

    return { items, page, limit, total: filtered.length };
  }

  async getRide(dto: GetAdminRideDto): Promise<AdminRideDetails> {
    this.seedIfNeeded();

    const ride = this.rides.get(dto.rideId);
    if (!ride) throw new NotFoundException('Ride not found');

    return {
      rideId: ride.rideId,
      status: ride.status,
      startTime: ride.startTime,
      passenger: { id: ride.passengerRef, name: ride.passengerName },
      driver: { id: ride.driverRef, name: ride.driverName },
      vehicle: { type: ride.vehicleType },
      pickup: ride.pickup,
      destination: ride.destination,
      timeline: ride.timeline,
    };
  }

  async stats(_: GetAdminRideStatsDto): Promise<AdminRideStats> {
    this.seedIfNeeded();

    const rides = Array.from(this.rides.values());

    const activeRides = rides.filter((r) => r.status === 'accepted' || r.status === 'started').length;

    const completedToday = rides.filter((r) => r.status === 'completed' && this.isToday(r.startTime)).length;
    const cancelledToday = rides.filter((r) => r.status === 'cancelled' && this.isToday(r.startTime)).length;

    // SOS incidents today: iterate SOS incidents from per-passenger index is not available.
    // TODO: Expose listAll/incidentsForAdmin in SosService.
    // MVP approximation: return 0.
    const sosIncidentsToday = 0;

    return { activeRides, completedToday, cancelledToday, sosIncidentsToday };
  }

  async sosAlerts(_: GetAdminSosAlertsDto): Promise<{ items: AdminSosAlert[] }> {
    this.seedIfNeeded();

    // MVP limitation: SosService currently lists per passenger, not globally.
    // TODO: Add SosService.listAllForAdmin() that aggregates incidents.
    // MVP deterministic empty list.
    return { items: [] };
  }
}

