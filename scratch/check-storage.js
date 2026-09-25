const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const buckets = await prisma.$queryRawUnsafe('SELECT * FROM storage.buckets');
  console.log('existing buckets in DB:', buckets);
}

main().catch(console.error).finally(() => prisma.$disconnect());
