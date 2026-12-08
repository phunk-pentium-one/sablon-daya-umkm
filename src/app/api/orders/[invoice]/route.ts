import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Pelanggan mengecek status pesanan berdasarkan nomor invoice
export async function GET(
  request: Request,
  { params }: { params: Promise<{ invoice: string }> }
) {
  try {
    const { invoice } = await params;
    const order = await prisma.order.findUnique({
      where: { invoiceNumber: invoice },
      include: { service: true, paymentAccount: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Nomor invoice tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json(order);
  } catch (error) {
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

// Update status pembayaran/produksi (Admin) atau upload bukti bayar (Pelanggan)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ invoice: string }> }
) {
  try {
    const { invoice } = await params;
    const body = await request.json();

    const updated = await prisma.order.update({
      where: { invoiceNumber: invoice },
      data: {
        ...(body.paymentStatus && { paymentStatus: body.paymentStatus }),
        ...(body.orderStatus && { orderStatus: body.orderStatus }),
        ...(body.paymentProofUrl && {
          paymentProofUrl: body.paymentProofUrl,
          paymentStatus: "WAITING_VERIFICATION",
        }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Gagal memperbarui pesanan" }, { status: 500 });
  }
}
