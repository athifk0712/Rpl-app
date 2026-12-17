import "dotenv/config";
import { createPgAdapter } from "../src/server/pg-adapter";
import { PrismaClient } from "../src/generated/prisma/client";
import { DEMO_USERS, seedDemoUsers } from "./demo-users";

// Hanya membuat/memperbarui akun demo. Berbeda dengan seed.ts, script ini TIDAK menghapus data lain,
// jadi aman dijalankan ke database yang sudah dipakai (npm run db:seed-users).
const prisma = new PrismaClient({ adapter: createPgAdapter(process.env.DATABASE_URL!) });

seedDemoUsers(prisma)
  .then(() => console.log(`Akun demo siap: ${DEMO_USERS.map((u) => `${u.email} (${u.role})`).join(", ")}.`))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
