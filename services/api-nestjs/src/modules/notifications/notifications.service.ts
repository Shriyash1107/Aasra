import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { MarkNotificationReadDto } from './dto/mark-notification-read.dto';
import { Notification, NotificationType } from './models/notification.model';

@Injectable()
export class NotificationsService {
  // MVP/in-memory store (replace with DB later)
  private readonly notificationsByUser = new Map<string, Notification[]>();

  constructor(private readonly config: ConfigService) {}

  private createNotification(userId: string, dto: CreateNotificationDto): Notification {
    const now = new Date();
    return {
      id: `notif_${Date.now()}_${Math.random().toString(16).slice(2)}`,
      userId,
      title: dto.title,
      message: dto.message,
      type: dto.type as NotificationType,
      isRead: false,
      createdAt: now,
      updatedAt: now,
    };
  }

  async listForUser(userId: string): Promise<{ items: Notification[] }> {
    const items = this.notificationsByUser.get(userId) ?? [];
    items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return { items };
  }

  async createForUser(userId: string, dto: CreateNotificationDto): Promise<Notification> {
    const notification = this.createNotification(userId, dto);
    const list = this.notificationsByUser.get(userId) ?? [];
    list.push(notification);
    this.notificationsByUser.set(userId, list);
    return notification;
  }

  async markRead(userId: string, id: string, dto: MarkNotificationReadDto): Promise<Notification> {
    const list = this.notificationsByUser.get(userId) ?? [];
    const idx = list.findIndex((n) => n.id === id);
    if (idx === -1) throw new NotFoundException('Notification not found');

    const existing = list[idx];
    const updated: Notification = {
      ...existing,
      isRead: dto.isRead,
      updatedAt: new Date(),
    };
    list[idx] = updated;
    this.notificationsByUser.set(userId, list);
    return updated;
  }

}

