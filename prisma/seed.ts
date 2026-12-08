import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // 1. Buat Akun Admin Default
  const hashedPassword = await bcrypt.hash("admin123", 10);
  await prisma.admin.upsert({
    where: { email: "admin@sablondaya.com" },
    update: {},
    create: {
      email: "admin@sablondaya.com",
      name: "Admin Sablon Daya",
      password: hashedPassword,
    },
  });

  // 2. Buat Layanan Sablon
  const servicesCount = await prisma.service.count();
  if (servicesCount === 0) {
    await prisma.service.createMany({
      data: [
        {
          name: "Sablon Plastisol Premium",
          description: "Tinta berbasis minyak dengan warna pekat, detail tajam, dan daya tahan sangat kuat (standar distro).",
          basePrice: 55000,
          minOrder: 12,
        },
        {
          name: "Sablon DTF (Direct Transfer Film)",
          description: "Cocok untuk desain full color/gradasi tanpa batasan warna. Bisa pesan satuan tanpa minimal order.",
          basePrice: 45000,
          minOrder: 1,
        },
        {
          name: "Sablon Rubber / GL",
          description: "Tinta berbasis air yang elastis, lembut di permukaan kain, dan ekonomis untuk kaos event/komunitas.",
          basePrice: 42000,
          minOrder: 12,
        },
      ],
    });
  }

  // 3. Buat Metode Pembayaran (QRIS, DANA, OVO, Bank Lokal)
  const paymentCount = await prisma.paymentAccount.count();
  if (paymentCount === 0) {
    await prisma.paymentAccount.createMany({
      data: [
        {
          method: "QRIS",
          providerName: "QRIS All Payment (Gopay/ShopeePay/Mobile Banking)",
          accountName: "Sablon Daya UMKM",
          qrisImageUrl: "/qris-contoh.png", // Bisa diganti lewat Dashboard Admin nanti
        },
        {
          method: "DANA",
          providerName: "DANA",
          accountNumber: "081234567890",
          accountName: "Sablon Daya",
        },
        {
          method: "OVO",
          providerName: "OVO",
          accountNumber: "081234567890",
          accountName: "Sablon Daya",
        },
        {
          method: "BANK_TRANSFER",
          providerName: "Bank BCA",
          accountNumber: "1234567890",
          accountName: "Sablon Daya UMKM",
        },
        {
          method: "BANK_TRANSFER",
          providerName: "Bank BRI",
          accountNumber: "0987654321001",
          accountName: "Sablon Daya UMKM",
        },
      ],
    });
  }

  console.log("Data awal berhasil dimasukkan!");
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
