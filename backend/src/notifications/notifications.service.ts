import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsGateway } from './notifications.gateway';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { CurrentUserPayload } from '../common/decorators/current-user.decorator';
import { Role } from '../common/types/role';

const PAGE_SIZE = 20;

export interface NotificationForUser {
  id: string;
  notificationId: string;
  title: string;
  body: string;
  readAt: Date | null;
  createdAt: Date;
}

export interface NotificationSent {
  id: string;
  title: string;
  body: string;
  createdAt: Date;
  createdById: string;
  createdBy: { name: string; email: string };
  recipients: { user: { name: string; email: string } }[];
}

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: NotificationsGateway,
  ) {}

  async create(adminId: string, dto: CreateNotificationDto) {
    const userIds =
      dto.userIds?.length ?? 0 > 0
        ? dto.userIds!
        : (await this.prisma.user.findMany({ where: { role: 'USER' }, select: { id: true } })).map(
            (u) => u.id,
          );

    const notification = await this.prisma.notification.create({
      data: {
        title: dto.title,
        body: dto.body,
        createdById: adminId,
        recipients: {
          create: userIds.map((userId) => ({ userId })),
        },
      },
      include: {
        recipients: { include: { user: { select: { id: true, name: true, email: true } } } },
      },
    });

    for (const rec of notification.recipients) {
      const payload = {
        id: rec.id,
        notificationId: notification.id,
        title: notification.title,
        body: notification.body,
        readAt: null,
        createdAt: notification.createdAt,
      };
      this.gateway.sendToUser(rec.userId, 'notification:new', payload);
    }

    return {
      id: notification.id,
      title: notification.title,
      body: notification.body,
      createdAt: notification.createdAt,
      recipientCount: notification.recipients.length,
    };
  }

  async findForUser(
    user: CurrentUserPayload,
    page: number,
    filter?: 'all' | 'read' | 'unread',
  ): Promise<{ items: NotificationForUser[]; total: number; unreadCount: number }> {
    if (user.role !== Role.USER) {
      return { items: [], total: 0, unreadCount: 0 };
    }

    const where: Prisma.NotificationRecipientWhereInput = { userId: user.id };
    if (filter === 'read') where.readAt = { not: null };
    if (filter === 'unread') where.readAt = null;

    const [items, total, unreadCount] = await Promise.all([
      this.prisma.notificationRecipient.findMany({
        where,
        include: { notification: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      this.prisma.notificationRecipient.count({ where }),
      this.prisma.notificationRecipient.count({
        where: { userId: user.id, readAt: null },
      }),
    ]);

    return {
      items: items.map((r) => ({
        id: r.id,
        notificationId: r.notificationId,
        title: r.notification.title,
        body: r.notification.body,
        readAt: r.readAt,
        createdAt: r.createdAt,
      })),
      total,
      unreadCount,
    };
  }

  async markAsRead(recipientId: string, user: CurrentUserPayload) {
    const rec = await this.prisma.notificationRecipient.findFirst({
      where: { id: recipientId, userId: user.id },
    });
    if (!rec) throw new NotFoundException('Notificação não encontrada.');
    await this.prisma.notificationRecipient.update({
      where: { id: recipientId },
      data: { readAt: new Date() },
    });
    return { ok: true };
  }

  async markAllAsRead(user: CurrentUserPayload) {
    await this.prisma.notificationRecipient.updateMany({
      where: { userId: user.id, readAt: null },
      data: { readAt: new Date() },
    });
    return { ok: true };
  }

  async deleteRecipient(recipientId: string, user: CurrentUserPayload) {
    const rec = await this.prisma.notificationRecipient.findFirst({
      where: { id: recipientId, userId: user.id },
    });
    if (!rec) throw new NotFoundException('Notificação não encontrada.');
    await this.prisma.notificationRecipient.delete({ where: { id: recipientId } });
    return { ok: true };
  }

  async deleteMany(recipientIds: string[], user: CurrentUserPayload) {
    await this.prisma.notificationRecipient.deleteMany({
      where: { id: { in: recipientIds }, userId: user.id },
    });
    return { ok: true };
  }

  async deleteAllForUser(user: CurrentUserPayload) {
    await this.prisma.notificationRecipient.deleteMany({
      where: { userId: user.id },
    });
    return { ok: true };
  }

  async findSentByAdmin(adminId: string, page: number): Promise<{
    items: NotificationSent[];
    total: number;
  }> {
    const [items, total] = await Promise.all([
      this.prisma.notification.findMany({
        where: { createdById: adminId },
        include: {
          createdBy: { select: { name: true, email: true } },
          recipients: { include: { user: { select: { name: true, email: true } } } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      this.prisma.notification.count({ where: { createdById: adminId } }),
    ]);

    return {
      items: items.map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        createdAt: n.createdAt,
        createdById: n.createdById,
        createdBy: n.createdBy,
        recipients: n.recipients.map((r) => ({ user: r.user })),
      })),
      total,
    };
  }
}
