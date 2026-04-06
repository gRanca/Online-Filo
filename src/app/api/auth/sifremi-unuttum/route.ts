import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendPasswordResetEmail } from "@/lib/email";

function generateTempPassword(): string {
  // 8 karakter: büyük harf, küçük harf, rakam karışımı
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let password = "";
  for (let i = 0; i < 8; i++) {
    password += chars[crypto.randomInt(chars.length)];
  }
  return password;
}

// Rate limiting: basit in-memory tracker
const resetAttempts = new Map<string, { count: number; lastAttempt: number }>();

export async function POST(req: NextRequest) {
  const body = await req.json();
  const email = (body.email || "").trim().toLowerCase();

  if (!email) {
    return NextResponse.json({ error: "Email adresi zorunludur" }, { status: 400 });
  }

  // Rate limiting: aynı IP'den dakikada max 3 istek
  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
  const now = Date.now();
  const attempt = resetAttempts.get(ip);
  if (attempt) {
    // 5 dakika içinde 3'ten fazla istek engelle
    if (now - attempt.lastAttempt < 5 * 60 * 1000 && attempt.count >= 3) {
      return NextResponse.json(
        { message: "Eğer bu email adresi kayıtlıysa, yeni şifre gönderildi." },
        { status: 200 }
      );
    }
    if (now - attempt.lastAttempt > 5 * 60 * 1000) {
      resetAttempts.set(ip, { count: 1, lastAttempt: now });
    } else {
      attempt.count++;
      attempt.lastAttempt = now;
    }
  } else {
    resetAttempts.set(ip, { count: 1, lastAttempt: now });
  }

  // Her durumda aynı mesajı döndür (email enumeration'ı önle)
  const successMessage = "Eğer bu email adresi kayıtlıysa, yeni şifre gönderildi.";

  try {
    const user = await prisma.user.findUnique({ where: { email } });

    // Kullanıcı yoksa veya aktif değilse bile aynı mesajı döndür
    if (!user || !user.active) {
      return NextResponse.json({ message: successMessage }, { status: 200 });
    }

    // Geçici şifre oluştur
    const tempPassword = generateTempPassword();
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    // Kullanıcıyı güncelle
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        mustChangePassword: true,
        failedAttempts: 0,
        lockedAt: null, // Kilidi de kaldır
      },
    });

    // Email gönder
    try {
      await sendPasswordResetEmail(email, tempPassword);
    } catch (emailErr) {
      console.error("Email gönderilemedi:", emailErr);
      // Email gönderilemese bile geçici şifreyi konsola yaz (geliştirme için)
      console.log(`[DEV] Geçici şifre (${email}): ${tempPassword}`);
    }

    return NextResponse.json({ message: successMessage }, { status: 200 });
  } catch {
    return NextResponse.json({ message: successMessage }, { status: 200 });
  }
}
