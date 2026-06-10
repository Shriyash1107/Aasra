import { Body, Controller, Get, Patch, Post, Param, Req, UseGuards } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { MarkNotificationReadDto } from './dto/mark-notification-read.dto';
import { Request } from 'express';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get()
  async list(@Req() req: Request) {
    const userId = (req.user as any)?.sub;
    if (!userId) throw new Error('Missing user id');
    return this.service.listForUser(userId);
  }

  @Post()
  async create(@Req() req: Request, @Body() dto: CreateNotificationDto) {
    const userId = (req.user as any)?.sub;
    if (!userId) throw new Error('Missing user id');
    return this.service.createForUser(userId, dto);
  }

  @Patch(':id/read')
  async markRead(@Req() req: Request, @Param('id') id: string, @Body() dto: MarkNotificationReadDto) {
    const userId = (req.user as any)?.sub;
    if (!userId) throw new Error('Missing user id');
    return this.service.markRead(userId, id, dto);
  }
}

