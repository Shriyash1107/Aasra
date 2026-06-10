import { Module } from '@nestjs/common';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { EmergencyNotificationService } from './notifications.emergency-notification.service';

@Module({
  controllers: [NotificationsController],
  providers: [NotificationsService, EmergencyNotificationService],
  exports: [NotificationsService],
})
export class NotificationsModule {}



