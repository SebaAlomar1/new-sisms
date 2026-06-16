import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export class CategoryRepository {
  async findById(id: number) {
    return prisma.category.findUnique({ where: { id } });
  }

  async listAll() {
    return prisma.category.findMany({ orderBy: { id: "asc" } });
  }

  async create(data: Prisma.CategoryCreateInput) {
    return prisma.category.create({ data });
  }
}
