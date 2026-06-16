import type { Role } from "@prisma/client";
import { AppError } from "../errors/AppError.js";
import { CategoryRepository } from "../repositories/category.repository.js";
import { KnowledgeBaseRepository } from "../repositories/knowledge-base.repository.js";

export class KnowledgeBaseService {
  constructor(
    private readonly kb: KnowledgeBaseRepository,
    private readonly categories: CategoryRepository
  ) {}

  searchPublished(query: string) {
    return this.kb.searchPublished(query);
  }

  async publishedOverview(categoryId?: number) {
    const [articles, categories, articleCount] = await Promise.all([
      this.kb.listPublished({ categoryId }),
      this.kb.listPublishedCategories(),
      this.kb.countPublished(),
    ]);
    return {
      articles,
      categories: categories.map((c) => ({
        id: c.id,
        name: c.name,
        articleCount: c._count.knowledge,
      })),
      stats: {
        articleCount,
        categoryCount: categories.length,
      },
    };
  }

  suggestPublished(query: string) {
    return this.kb.suggestPublished(query);
  }

  async listCategories() {
    const rows = await this.categories.listAll();
    return rows.map((c) => ({ id: c.id, name: c.name }));
  }

  async listUnpublishedDrafts(role: Role) {
    if (role !== "ADMIN") {
      throw new AppError(403, "Only administrators can list drafts");
    }
    return this.kb.listUnpublished();
  }

  async createDraft(
    authorId: string,
    role: Role,
    input: { title: string; content: string; categoryId: number; attachmentsUrl?: string | null }
  ) {
    if (role !== "TECHNICIAN" && role !== "ADMIN") {
      throw new AppError(403, "Only technicians can draft articles");
    }
    return this.kb.create({
      title: input.title,
      content: input.content,
      attachmentsUrl: input.attachmentsUrl ?? null,
      isPublished: false,
      category: { connect: { id: input.categoryId } },
      author: { connect: { id: authorId } },
    });
  }

  private async requireUnpublishedDraft(articleId: number) {
    const article = await this.kb.findById(articleId);
    if (!article) throw new AppError(404, "Article not found");
    if (article.isPublished) {
      throw new AppError(400, "Only unpublished drafts can be changed");
    }
    return article;
  }

  async publish(articleId: number, _adminId: string, role: Role) {
    if (role !== "ADMIN") {
      throw new AppError(403, "Only admins can publish");
    }
    await this.requireUnpublishedDraft(articleId);
    return this.kb.update(articleId, { isPublished: true });
  }

  async updateDraft(
    articleId: number,
    role: Role,
    input: { title: string; content: string; categoryId: number; attachmentsUrl?: string | null }
  ) {
    if (role !== "ADMIN") {
      throw new AppError(403, "Only admins can edit drafts");
    }
    await this.requireUnpublishedDraft(articleId);
    const category = await this.categories.findById(input.categoryId);
    if (!category) throw new AppError(404, "Category not found");
    return this.kb.update(articleId, {
      title: input.title,
      content: input.content,
      attachmentsUrl: input.attachmentsUrl ?? null,
      category: { connect: { id: input.categoryId } },
    });
  }

  async deleteDraft(articleId: number, role: Role) {
    if (role !== "ADMIN") {
      throw new AppError(403, "Only admins can delete drafts");
    }
    await this.requireUnpublishedDraft(articleId);
    await this.kb.deleteById(articleId);
  }
}
