import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const userUid = "ADV001";
  const password = "ChangeMe123";

  const existing = await prisma.user.findFirst({ where: { userUid } });
  if (existing) {
    console.log(`User ${userUid} already exists — skipping.`);
    return;
  }

  await prisma.user.create({
    data: {
      userUid,
      name: "Admin",
      email: "admin@advisorpro.local",
      password: await bcrypt.hash(password, 10),
      role: "ADMIN",
      status: "ACTIVE",
    },
  });

  console.log(`Seeded admin user ${userUid} / ${password} — change the password after first login.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
