import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export class KnowledgeBaseRepository {
  async create(data: Prisma.KnowledgeBaseCreateInput) {
    return prisma.knowledgeBase.create({ data });
  }

  async findById(id: number) {
    return prisma.knowledgeBase.findUnique({
      where: { id },
      include: { author: { select: { id: true, fullName: true } }, category: true },
    });
  }

  async searchPublished(query: string) {
    return prisma.knowledgeBase.findMany({
      where: {
        isPublished: true,
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { content: { contains: query, mode: "insensitive" } },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { category: true, author: { select: { id: true, fullName: true } } },
    });
  }

  async suggestPublished(query: string, limit = 8) {
    const rows = await prisma.knowledgeBase.findMany({
      where: {
        isPublished: true,
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { content: { contains: query, mode: "insensitive" } },
        ],
      },
      select: {
        id: true,
        title: true,
        category: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: Math.min(limit * 2, 20),
    });

    const needle = query.trim().toLowerCase();
    return rows
      .sort((a, b) => {
        const aInTitle = a.title.toLowerCase().includes(needle) ? 0 : 1;
        const bInTitle = b.title.toLowerCase().includes(needle) ? 0 : 1;
        if (aInTitle !== bInTitle) return aInTitle - bInTitle;
        return a.title.localeCompare(b.title, "ar");
      })
      .slice(0, limit);
  }

  async countPublished() {
    return prisma.knowledgeBase.count({ where: { isPublished: true } });
  }

  async listPublishedCategories() {
    return prisma.category.findMany({
      where: { knowledge: { some: { isPublished: true } } },
      select: {
        id: true,
        name: true,
        _count: { select: { knowledge: { where: { isPublished: true } } } },
      },
      orderBy: { name: "asc" },
    });
  }

  async listPublished(opts?: { categoryId?: number; limit?: number }) {
    const take = Math.min(opts?.limit ?? 100, 100);
    return prisma.knowledgeBase.findMany({
      where: {
        isPublished: true,
        ...(opts?.categoryId ? { categoryId: opts.categoryId } : {}),
      },
      orderBy: { createdAt: "desc" },
      take,
      include: {
        category: { select: { id: true, name: true } },
        author: { select: { id: true, fullName: true } },
      },
    });
  }

  async firstPublishedByCategory(categoryId: number) {
    return prisma.knowledgeBase.findFirst({
      where: { isPublished: true, categoryId },
      orderBy: { id: "asc" },
    });
  }

  async update(id: number, data: Prisma.KnowledgeBaseUpdateInput) {
    return prisma.knowledgeBase.update({ where: { id }, data });
  }

  async listUnpublished() {
    return prisma.knowledgeBase.findMany({
      where: { isPublished: false },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        category: true,
        author: { select: { id: true, fullName: true, email: true } },
      },
    });
  }

  async deleteById(id: number) {
    await prisma.aiAnalysis.updateMany({
      where: { suggestedKbId: id },
      data: { suggestedKbId: null },
    });
    return prisma.knowledgeBase.delete({ where: { id } });
  }
}
