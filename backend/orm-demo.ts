import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
const prisma = new PrismaClient({ adapter, log: ["query"] });

async function main() {
  const userCount = await prisma.users.count();
  const taskCount = await prisma.tasks.count();
  console.log({ userCount, taskCount });

  const tasks = await prisma.tasks.findMany({
    take: 5,
    orderBy: { id: "asc" },
    select: { id: true, text: true, done: true },
  });
  console.log(tasks);
}

main().finally(() => prisma.$disconnect());