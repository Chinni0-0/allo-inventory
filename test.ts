import "dotenv/config";
import { prisma } from "@/lib/prisma";

async function main() {
  const count = await prisma.product.count();
  console.log("Products:", count);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });