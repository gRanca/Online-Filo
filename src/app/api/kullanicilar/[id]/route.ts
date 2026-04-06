import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkPermission } from "@/lib/permissions";
import bcrypt from "bcryptjs";
import crypto from "crypto";

// Admin: Kullanıcı bilgilerini güncelle (rol, aktif durum, kilit kaldır)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await checkPermission("users", "edit");
  if (!auth.authorized) return auth.response;

  const { id } = await params;
  const body = await req.json();

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) return NextResponse.json({ error: "Kullanıcı bulunamadı" }, { status: 404 });

  const updateData: Record<string, unknown> = {};

  // Rol değiştirme
  if (body.role && ["admin", "manager", "operator"].includes(body.role)) {
    updateData.role = body.role;
  }

  // Aktif/pasif
  if (body.active !== undefined) {
    updateData.active = Boolean(body.active);
  }

  // Hesap kilidi kaldırma
  if (body.unlock === true) {
    updateData.lockedAt = null;
    updateData.failedAttempts = 0;
  }

  // Şifre sıfırlama (admin tarafından)
  if (body.resetPassword === true) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
    let tempPassword = "";
    for (let i = 0; i < 8; i++) {
      tempPassword += chars[crypto.randomInt(chars.length)];
    }
    updateData.passwordHash = await bcrypt.hash(tempPassword, 10);
    updateData.mustChangePassword = true;
    updateData.failedAttempts = 0;
    updateData.lockedAt = null;

    const updated = await prisma.user.update({ where: { id }, data: updateData as never });
    return NextResponse.json({
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      active: updated.active,
      lockedAt: updated.lockedAt,
      tempPassword, // Admin'e göster
    });
  }

  if (Object.keys(updateData).length === 0) {
    return NextResponse.json({ error: "Güncellenecek alan yok" }, { status: 400 });
  }

  const updated = await prisma.user.update({ where: { id }, data: updateData as never });
  return NextResponse.json({
    id: updated.id,
    name: updated.name,
    email: updated.email,
    role: updated.role,
    active: updated.active,
    lockedAt: updated.lockedAt,
  });
}
