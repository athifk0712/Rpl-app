import "dotenv/config";
import { createPgAdapter } from "../src/server/pg-adapter";
import { PrismaClient } from "../src/generated/prisma/client";
import { CATEGORIES, PRODUCTS, SUPPLIERS } from "./seed-data";
import { DEMO_USERS, seedDemoUsers } from "./demo-users";

const prisma = new PrismaClient({ adapter: createPgAdapter(process.env.DATABASE_URL!) });

async function main() {
  await prisma.$transaction([
    prisma.quoteRequest.deleteMany(),
    prisma.session.deleteMany(),
    prisma.user.deleteMany(),
    prisma.supplierProduct.deleteMany(),
    prisma.shippingOption.deleteMany(),
    prisma.shippingRate.deleteMany(),
    prisma.supplier.deleteMany(),
    prisma.product.deleteMany(),
    prisma.category.deleteMany(),
  ]);

  for (const name of CATEGORIES) {
    await prisma.category.create({ data: { name } });
  }

  for (const { category, ...product } of PRODUCTS) {
    await prisma.product.create({ data: { ...product, category: { connect: { name: category } } } });
  }

  for (const { categories, shippingOptions, shippingCost, products, ...supplier } of SUPPLIERS) {
    await prisma.supplier.create({
      data: {
        ...supplier,
        categories: { connect: categories.map((name) => ({ name })) },
        shippingOptions: { create: shippingOptions.map((name) => ({ name })) },
        shippingRates: { create: Object.entries(shippingCost).map(([zone, cost]) => ({ zone, cost })) },
        products: { create: products },
      },
    });
  }

  await seedDemoUsers(prisma);

  console.log(
    `Seed selesai: ${CATEGORIES.length} kategori, ${PRODUCTS.length} produk, ${SUPPLIERS.length} supplier, ${DEMO_USERS.length} akun demo.`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
