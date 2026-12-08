import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Ambil semua pesanan (untuk Dashboard Admin)
export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: {
        service: true,
        paymentAccount: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(orders);
  } catch (error) {
    return NextResponse.json({ error: "Gagal memuat pesanan" }, { status: 500 });
  }
}

// Buat pesanan baru dari pelanggan
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const invoiceNumber = `INV-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(100 + Math.random() * 900)}`;

    const newOrder = await prisma.order.create({
      data: {
        invoiceNumber,
        customerName: body.customerName,
        customerPhone: body.customerPhone,
        shippingAddress: body.shippingAddress,
        serviceId: body.serviceId,
        shirtMaterial: body.shirtMaterial,
        shirtColor: body.shirtColor,
        sizeDetails: body.sizeDetails,
        totalQuantity: Number(body.totalQuantity),
        totalPrice: Number(body.totalPrice),
        designFileUrl: body.designFileUrl,
        notes: body.notes || "",
        paymentAccountId: body.paymentAccountId,
        paymentProofUrl: body.paymentProofUrl || null,
        paymentStatus: body.paymentProofUrl ? "WAITING_VERIFICATION" : "UNPAID",
      },
      include: {
        service: true,
        paymentAccount: true,
      },
    });

    return NextResponse.json(newOrder, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal membuat pesanan" }, { status: 500 });
  }
}
