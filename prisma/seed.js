const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const email = (
    process.env.SUPER_ADMIN_EMAIL || "admin@hope-pharma.com"
  ).toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD || "HopeAdmin@2026";
  const name = process.env.SUPER_ADMIN_NAME || "Super Admin";

  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    await prisma.user.update({
      where: { email },
      data: { role: "SUPER_ADMIN", isActive: true },
    });
    console.log(`Super Admin already exists: ${email} (role ensured)`);
  } else {
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: {
        email,
        name,
        role: "SUPER_ADMIN",
        passwordHash,
        permissions: "[]",
      },
    });
    console.log(`Super Admin created: ${email}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
