import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const payments = await prisma.paymentAccount.findMany({
      orderBy: { method: "asc" },
    });
    const services = await prisma.service.findMany({
      orderBy: { basePrice: "asc" },
    });
    return NextResponse.json({ payments, services });
  } catch {
    return NextResponse.json({ error: "Gagal memuat data" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    if (body.type === "payment") {
      const updated = await prisma.paymentAccount.update({
        where: { id: body.id },
        data: {
          accountNumber: body.accountNumber,
          accountName: body.accountName,
          qrisImageUrl: body.qrisImageUrl,
          isActive: body.isActive,
        },
      });
      return NextResponse.json(updated);
    }
    if (body.type === "service") {
      const updated = await prisma.service.update({
        where: { id: body.id },
        data: {
          name: body.name,
          basePrice: Number(body.basePrice),
          minOrder: Number(body.minOrder),
          isActive: body.isActive,
        },
      });
      return NextResponse.json(updated);
    }
    return NextResponse.json({ error: "Tipe tidak valid" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui data" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (body.type === "service") {
      const created = await prisma.service.create({
        data: {
          name: body.name,
          description: body.description || "Layanan sablon berkualitas tinggi.",
          basePrice: Number(body.basePrice),
          minOrder: Number(body.minOrder || 1),
        },
      });
      return NextResponse.json(created, { status: 201 });
    }
    return NextResponse.json({ error: "Tipe tidak valid" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Gagal menambah data" }, { status: 500 });
  }
}
