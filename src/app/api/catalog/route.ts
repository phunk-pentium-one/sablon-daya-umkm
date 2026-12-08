import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: { basePrice: "asc" },
    });
    const payments = await prisma.paymentAccount.findMany({
      where: { isActive: true },
    });
    const portfolios = await prisma.portfolio.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ services, payments, portfolios });
  } catch (error) {
    return NextResponse.json({ error: "Gagal memuat katalog" }, { status: 500 });
  }
}
