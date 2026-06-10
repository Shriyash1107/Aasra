import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NotificationsModule } from '../notifications/notifications.module';
import { PushNotificationsController } from './push-notifications.controller';
import { PushNotificationsService } from './push-notifications.service';

@Module({
  imports: [NotificationsModule],
  controllers: [PushNotificationsController],
  providers: [ConfigService, PushNotificationsService],
})
export class PushNotificationsModule {}

