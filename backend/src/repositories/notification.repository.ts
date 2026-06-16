import type { Prisma, NotificationType, Role } from "@prisma/client";
import { shouldDeliverNotificationToUser } from "../domain/notification-audience.js";
import { prisma } from "../lib/prisma.js";

export class NotificationRepository {
  async create(data: Prisma.NotificationCreateInput) {
    return prisma.notification.create({ data });
  }

  async listUnreadForUser(userId: string) {
    return prisma.notification.findMany({
      where: { userId, isRead: false },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        incident: { select: { id: true, title: true, creatorId: true, technicianId: true } },
      },
    });
  }

  async listUnreadForUserScoped(userId: string, role: Role, email: string) {
    const rows = await this.listUnreadForUser(userId);
    return rows.filter((row) =>
      shouldDeliverNotificationToUser(userId, role, email, {
        type: row.type,
        incident: row.incident,
      })
    );
  }

  async markRead(id: number, userId: string) {
    return prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });
  }

  async notifyUsers(userIds: string[], payload: { message: string; incidentId?: number; type: NotificationType }) {
    await prisma.notification.createMany({
      data: userIds.map((userId) => ({
        userId,
        message: payload.message,
        incidentId: payload.incidentId ?? null,
        type: payload.type,
      })),
    });
  }
}
