import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RegisterDeviceTokenDto } from './dto/register-device-token.dto';
import { SendNotificationDto } from './dto/send-notification.dto';
import { PushNotificationsService } from './push-notifications.service';
import { Request } from 'express';

@Controller('notifications')
export class PushNotificationsController {
  constructor(private readonly service: PushNotificationsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('device-token')
  async registerDeviceToken(@Req() req: Request, @Body() dto: RegisterDeviceTokenDto) {
    const userRef = (req.user as any)?.sub;
    if (!userRef) throw new Error('Missing user id');

    if (dto.userId !== userRef) {
      throw new Error('Forbidden: device token userId mismatch');
    }

    return this.service.registerDeviceToken(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('send')
  async send(@Req() req: Request, @Body() dto: SendNotificationDto) {
    const userRef = (req.user as any)?.sub;
    if (!userRef) throw new Error('Missing user id');

    if (dto.userId !== userRef) {
      throw new Error('Forbidden: send userId mismatch');
    }

    return this.service.send(dto);
  }
}


