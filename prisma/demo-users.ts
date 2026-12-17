import type { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/server/password";

// Akun demo untuk presentasi & pengujian. Password hanya untuk data demo, bukan akun sungguhan.
export const DEMO_USERS = [
  {
    email: "admin@supplierhub.id",
    password: "Admin#2026",
    name: "Admin SupplierHub",
    role: "ADMIN",
    businessName: null,
    phone: null,
  },
  {
    email: "sari@umkm.id",
    password: "Sari#2026",
    name: "Sari Wulandari",
    role: "PENGGUNA",
    businessName: "Toko Kue Mawar",
    phone: "6281298765432",
  },
  {
    email: "budi@umkm.id",
    password: "Budi#2026",
    name: "Budi Santoso",
    role: "PENGGUNA",
    businessName: "Kedai Kopi Senja",
    phone: "6281377712345",
  },
] as const;

export const [DEMO_ADMIN, DEMO_SARI, DEMO_BUDI] = DEMO_USERS;

// Buat atau perbarui akun demo berdasarkan email. Aman dijalankan berulang dan tidak menyentuh data lain.
export async function seedDemoUsers(prisma: PrismaClient) {
  for (const { password, ...user } of DEMO_USERS) {
    const passwordHash = await hashPassword(password);
    await prisma.user.upsert({
      where: { email: user.email },
      create: { ...user, passwordHash },
      update: { ...user, passwordHash },
    });
  }
}
