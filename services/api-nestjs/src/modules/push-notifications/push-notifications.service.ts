import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NotificationsService } from '../notifications/notifications.service';
import { DeviceToken } from './models/device-token.model';
import { RegisterDeviceTokenDto } from './dto/register-device-token.dto';
import { SendNotificationDto } from './dto/send-notification.dto';

@Injectable()
export class PushNotificationsService {
  private readonly tokensByUserId = new Map<string, DeviceToken[]>();

  constructor(
    private readonly config: ConfigService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async registerDeviceToken(dto: RegisterDeviceTokenDto) {
    if (!dto.userId) throw new BadRequestException('userId is required');

    const list = this.tokensByUserId.get(dto.userId) ?? [];
    const existingIdx = list.findIndex((t) => t.deviceToken === dto.deviceToken);
    const now = new Date();

    if (existingIdx >= 0) {
      list[existingIdx] = {
        ...list[existingIdx],
        platform: dto.platform,
      };
    } else {
      list.push({
        userId: dto.userId,
        deviceToken: dto.deviceToken,
        platform: dto.platform,
        createdAt: now,
      });
    }

    this.tokensByUserId.set(dto.userId, list);
    return { registered: true };
  }

  async send(dto: SendNotificationDto) {
    const targetTokens = this.tokensByUserId.get(dto.userId) ?? [];

    const title = dto.title ?? dto.type;
    const body = dto.body ?? `Notification: ${dto.type}`;

    // Persist a notification record (targeted) using existing service
    await this.notificationsService.createForUser(dto.userId, {
      title,
      message: body,
      type: dto.type as any,
    } as any);

    // FCM integration TODO (credentials via env only)
    // Expected env vars:
    // - FCM_SERVICE_ACCOUNT_JSON
    // - FCM_PROJECT_ID (optional)
    const fcmCredentialsAvailable = Boolean(this.config.get<string>('FCM_SERVICE_ACCOUNT_JSON'));

    if (!fcmCredentialsAvailable) {
      return {
        delivered: false,
        reason: 'TODO_MISSING_FCM_CREDENTIALS',
        targetTokensCount: targetTokens.length,
      };
    }

    // TODO: actual FCM send using firebase-admin or HTTP v1 API.
    return {
      delivered: false,
      reason: 'TODO_NOT_IMPLEMENTED',
      targetTokensCount: targetTokens.length,
    };
  }
}

