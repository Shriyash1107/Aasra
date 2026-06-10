import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateNotificationDto } from '../notifications/dto/create-notification.dto';
import { TriggerSosDto } from './dto/trigger-sos.dto';
import { UpdateSosStatusDto } from './dto/update-sos-status.dto';
import {
  SosIncident,
  SosIncidentStatus,
} from './models/sos-incident.model';

@Injectable()
export class SosService {
  // MVP/in-memory store.
  private readonly incidentsById = new Map<string, SosIncident>();
  // Optional indexing for per-passenger list.
  private readonly incidentsByPassenger = new Map<string, string[]>();

  // Using numeric-like IDs is not required; keep it deterministic and string-based.
  private generateId() {
    return `sos_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  }

  constructor(private readonly notificationsService: NotificationsService) {}

  async trigger(dto: TriggerSosDto, triggeredByUserRef: string): Promise<SosIncident> {
    if (!dto.ride_id) throw new BadRequestException('ride_id is required');

    const incidentId = dto.incident_id?.trim() || this.generateId();

    if (this.incidentsById.has(incidentId)) {
      throw new BadRequestException('incident_id already exists');
    }

    const initialStatus: SosIncidentStatus = (dto.initial_status ?? 'Open') as SosIncidentStatus;

    const incident: SosIncident = {
      id: incidentId,
      rideId: dto.ride_id,
      passengerRef: dto.passenger_ref,
      driverRef: dto.driver_ref,
      status: initialStatus,
      location: {
        lat: dto.lat,
        lng: dto.lng,
        address: dto.address,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
      triggeredByUserRef,
    };

    this.incidentsById.set(incidentId, incident);

    const existing = this.incidentsByPassenger.get(dto.passenger_ref) ?? [];
    existing.unshift(incidentId);
    this.incidentsByPassenger.set(dto.passenger_ref, existing);

    // Create notification via existing NotificationsService.
    // No external SMS integration.
    const notificationDto: CreateNotificationDto = {
      type: 'SOS_TRIGGERED' as any,
      title: 'SOS triggered',
      message: `SOS incident created for ride ${dto.ride_id}. Status: ${incident.status}`,
    };

    // TODO: Determine correct notification recipient(s) & escalation routing.
    // Example: notify driver, emergency contacts, and safety/admin channels.
    await this.notificationsService.createForUser(dto.passenger_ref, notificationDto);

    return incident;
  }

  async listForPassenger(passengerRef: string): Promise<{ items: SosIncident[] }> {
    const ids = this.incidentsByPassenger.get(passengerRef) ?? [];
    const items = ids
      .map((id) => this.incidentsById.get(id))
      .filter(Boolean) as SosIncident[];

    items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return { items };
  }

  async getById(id: string): Promise<SosIncident> {
    const incident = this.incidentsById.get(id);
    if (!incident) throw new NotFoundException('SOS incident not found');
    return incident;
  }

  async updateStatus(id: string, dto: UpdateSosStatusDto): Promise<SosIncident> {
    const incident = this.incidentsById.get(id);
    if (!incident) throw new NotFoundException('SOS incident not found');

    const nextStatus = dto.status as SosIncidentStatus;

    // Minimal transition validation; can be expanded with real RBAC + state machine later.
    const allowed: SosIncidentStatus[] = ['Open', 'Investigating', 'Escalated', 'Resolved'];
    if (!allowed.includes(nextStatus)) {
      throw new BadRequestException('Invalid status transition');
    }

    incident.status = nextStatus;
    incident.updatedAt = new Date();

    // TODO: Persist incident status and maintain incident timeline/audit log.

    // TODO: Notify interested parties on status change.

    return incident;
  }
}

