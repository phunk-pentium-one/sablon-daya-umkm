import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    const admin = await prisma.admin.findUnique({ where: { email } });

    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
    }

    const response = NextResponse.json({
      message: "Login berhasil",
      admin: { id: admin.id, name: admin.name, email: admin.email },
    });

    // Simpan sesi admin di HTTP-only cookie
    response.cookies.set("admin_session", admin.id, {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24, // 1 hari
    });

    return response;
  } catch (error) {
    return NextResponse.json({ error: "Gagal memproses login" }, { status: 500 });
  }
}
