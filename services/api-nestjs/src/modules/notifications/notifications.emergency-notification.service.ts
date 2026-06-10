import { Injectable } from '@nestjs/common';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { NotificationsService } from './notifications.service';

/**
 * EmergencyNotificationService
 *
 * Business intent:
 * - notifyEmergencyContacts()
 * - notifyTrustedCircle()
 *
 * Actual SMS/WhatsApp/Push integration is intentionally left as TODO.
 */
@Injectable()
export class EmergencyNotificationService {
  constructor(private readonly notifications: NotificationsService) {}

  async notifyEmergencyContacts(userId: string, rideId: string): Promise<void> {
    // TODO: integrate SMS/WhatsApp providers
    // TODO: integrate push notifications

    const dto: CreateNotificationDto = {
      type: 'SOS_TRIGGERED',
      title: 'Emergency SOS triggered',
      message: `SOS triggered for ride ${rideId}. Safety team will respond shortly.`,
    };

    this.notifications.createForUser(userId, dto);
  }

  async notifyTrustedCircle(userId: string, rideId: string): Promise<void> {
    // TODO: integrate notification providers (SMS/WhatsApp/Push)
    const dto: CreateNotificationDto = {
      type: 'SOS_TRIGGERED',
      title: 'Emergency SOS',
      message: `A safety alert was triggered for ride ${rideId}.`,
    };

    this.notifications.createForUser(userId, dto);
  }
}

