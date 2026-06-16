import { PrismaClient, Role, IncidentPriority, IncidentStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { formatKbArticleContent, KB_ARTICLES_SEED } from "../src/domain/kb-articles-data.js";
import { CITIES_SEED } from "../src/domain/cities.js";
import { ORG_DEPARTMENTS_SEED } from "../src/domain/org-departments.js";
import { PUBLIC_EMERGENCY_CATEGORIES } from "../src/domain/categories.js";

const prisma = new PrismaClient();

function agencyEmail(deptCode: string, cityCode: string): string {
  return `agency-${deptCode.toLowerCase()}-${cityCode.toLowerCase()}@sisms.local`;
}

async function main() {
  await prisma.slaPolicy.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.aiAnalysis.deleteMany();
  await prisma.slaManagement.deleteMany();
  await prisma.incident.deleteMany();
  await prisma.knowledgeBase.deleteMany();
  await prisma.category.deleteMany();
  await prisma.serviceDepartment.deleteMany();
  await prisma.city.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("Password123!", 10);

  const admin = await prisma.user.create({
    data: {
      fullName: "System Admin",
      email: "admin@sisms.local",
      passwordHash,
      role: Role.ADMIN,
      department: "Operations",
    },
  });

  const approver = await prisma.user.create({
    data: {
      fullName: "موظف المعالجة — أحمد",
      email: "employee@sisms.local",
      passwordHash,
      role: Role.ADMIN,
      department: "غرفة العمليات",
    },
  });

  const citizens = await Promise.all([
    prisma.user.create({
      data: {
        fullName: "Citizen — User",
        email: "user@sisms.local",
        passwordHash,
        role: Role.EMPLOYEE,
        department: "Citizen",
      },
    }),
    prisma.user.create({
      data: {
        fullName: "مستخدم تجريبي — سارة",
        email: "user2@sisms.local",
        passwordHash,
        role: Role.EMPLOYEE,
        department: "Citizen",
      },
    }),
  ]);

  await prisma.user.create({
    data: {
      fullName: "فني الدعم — Tech",
      email: "tech@sisms.local",
      passwordHash,
      role: Role.TECHNICIAN,
      department: "الدعم الفني",
    },
  });

  const cities = [];
  for (const city of CITIES_SEED) {
    cities.push(
      await prisma.city.create({
        data: {
          code: city.code,
          nameAr: city.nameAr,
          nameEn: city.nameEn,
          sortOrder: city.sortOrder,
          isActive: true,
        },
      })
    );
  }

  for (const city of cities) {
    await prisma.slaPolicy.create({
      data: {
        cityId: city.id,
        highPriorityDays: 2,
        mediumPriorityDays: 3,
        lowPriorityDays: 7,
        waitPeriodDays: 1,
      },
    });
  }

  const deptByCityCode = new Map<string, Map<string, { id: number; techId: string }>>();
  for (const city of cities) {
    const byCode = new Map<string, { id: number; techId: string }>();
    for (const dept of ORG_DEPARTMENTS_SEED) {
      const email = agencyEmail(dept.code, city.code);
      const agencyUser = await prisma.user.create({
        data: {
          fullName: `${dept.nameAr} — ${city.nameAr}`,
          email,
          passwordHash,
          role: Role.TECHNICIAN,
          department: dept.technician.department,
        },
      });
      const serviceDept = await prisma.serviceDepartment.create({
        data: {
          code: dept.code,
          nameAr: dept.nameAr,
          nameEn: dept.nameEn,
          sortOrder: dept.sortOrder,
          isActive: true,
          cityId: city.id,
          defaultTechnicianId: agencyUser.id,
        },
      });
      byCode.set(dept.code, { id: serviceDept.id, techId: agencyUser.id });
    }
    deptByCityCode.set(city.code, byCode);
  }

  const categoryByCode = new Map<string, { id: number; name: string }>();
  for (const c of PUBLIC_EMERGENCY_CATEGORIES) {
    const created = await prisma.category.create({
      data: { name: c.name, description: c.description },
    });
    categoryByCode.set(c.code, created);
  }
  const electricityCat = categoryByCode.get("ELECTRICITY")!;
  const waterCat = categoryByCode.get("WATER")!;

  const kbCategoryByName = new Map(
    [...categoryByCode.values()].map((c) => [c.name, c.id] as const)
  );

  for (const article of KB_ARTICLES_SEED) {
    const categoryId = kbCategoryByName.get(article.categoryName);
    if (!categoryId) {
      throw new Error(`Missing public-emergency category for KB article: ${article.categoryName}`);
    }
    await prisma.knowledgeBase.create({
      data: {
        title: article.title,
        content: formatKbArticleContent(article),
        categoryId,
        authorId: approver.id,
        isPublished: true,
      },
    });
  }

  const idlib = cities.find((c) => c.code === "IDLIB")!;
  const damascus = cities.find((c) => c.code === "DAMASCUS")!;

  const sample = await prisma.incident.create({
    data: {
      title: "انقطاع التيار الكهربائي في الحي",
      description: "انقطعت الكهرباء عن أكثر من 20 منزلًا في الحي منذ ساعة، ولا توجد عاصفة.",
      location: "حي النصر، شارع 12",
      priority: IncidentPriority.HIGH,
      status: IncidentStatus.NEW,
      creatorId: citizens[0].id,
      categoryId: electricityCat.id,
      cityId: damascus.id,
    },
  });

  await prisma.slaManagement.create({
    data: {
      incidentId: sample.id,
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      escalationLevel: 0,
      isEscalated: false,
    },
  });

  await prisma.aiAnalysis.create({
    data: {
      incidentId: sample.id,
      predictedCategoryId: electricityCat.id,
      confidenceScore: 0.93,
    },
  });

  // Resolved demo incidents for department priority performance charts.
  const perfSpecs: {
    cityCode: string;
    deptCode: string;
    priority: IncidentPriority;
    avgDays: number;
    count: number;
  }[] = [
    { cityCode: "IDLIB", deptCode: "WATER", priority: IncidentPriority.HIGH, avgDays: 3, count: 4 },
    { cityCode: "IDLIB", deptCode: "WATER", priority: IncidentPriority.MEDIUM, avgDays: 6, count: 3 },
    { cityCode: "IDLIB", deptCode: "WATER", priority: IncidentPriority.LOW, avgDays: 9, count: 2 },
    { cityCode: "IDLIB", deptCode: "ELECTRICITY", priority: IncidentPriority.HIGH, avgDays: 2.5, count: 3 },
    { cityCode: "ALEPPO", deptCode: "WATER", priority: IncidentPriority.HIGH, avgDays: 4, count: 2 },
    { cityCode: "DAMASCUS", deptCode: "FIRE", priority: IncidentPriority.HIGH, avgDays: 1.5, count: 5 },
  ];

  const now = Date.now();
  for (const spec of perfSpecs) {
    const city = cities.find((c) => c.code === spec.cityCode)!;
    const dept = deptByCityCode.get(spec.cityCode)!.get(spec.deptCode)!;
    const category = categoryByCode.get(spec.deptCode)!;
    for (let i = 0; i < spec.count; i += 1) {
      const createdAt = new Date(now - (spec.avgDays + i) * 24 * 60 * 60 * 1000);
      const resolvedAt = new Date(createdAt.getTime() + spec.avgDays * 24 * 60 * 60 * 1000);
      await prisma.incident.create({
        data: {
          title: `Demo ${spec.deptCode} ${spec.priority} #${i + 1}`,
          description: "Seeded resolved incident for analytics.",
          location: `${city.nameEn} district ${i + 1}`,
          priority: spec.priority,
          status: IncidentStatus.RESOLVED,
          creatorId: citizens[i % citizens.length].id,
          technicianId: dept.techId,
          serviceDepartmentId: dept.id,
          categoryId: category.id,
          cityId: city.id,
          createdAt,
          resolvedAt,
        },
      });
    }
  }

  void idlib;
  void waterCat;

  // eslint-disable-next-line no-console
  console.log("Seed complete", {
    admin: admin.email,
    approver: approver.email,
    cities: cities.map((c) => c.code),
    samplePendingReport: sample.id,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
