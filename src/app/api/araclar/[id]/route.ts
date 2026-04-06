import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { vehicleCreateSchema } from "@/lib/validators/vehicle";
import { checkPermission } from "@/lib/permissions";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await checkPermission("vehicles", "view");
  if (!auth.authorized) return auth.response;

  const { id } = await params;
  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    include: {
      contracts: { orderBy: { createdAt: "desc" }, take: 10, include: { customer: true } },
      maintenances: { orderBy: { createdAt: "desc" }, take: 10 },
      damages: { orderBy: { createdAt: "desc" }, take: 10 },
      expenses: { orderBy: { createdAt: "desc" }, take: 10 },
    },
  });

  if (!vehicle) {
    return NextResponse.json({ error: "Araç bulunamadı" }, { status: 404 });
  }

  return NextResponse.json(vehicle);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await checkPermission("vehicles", "edit");
  if (!auth.authorized) return auth.response;

  const { id } = await params;
  const body = await req.json();
  const parsed = vehicleCreateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = { ...parsed.data } as Record<string, unknown>;
  if (data.sigortaBitis) data.sigortaBitis = new Date(data.sigortaBitis as string);
  if (data.muayeneBitis) data.muayeneBitis = new Date(data.muayeneBitis as string);
  if (data.kaskoVade) data.kaskoVade = new Date(data.kaskoVade as string);

  try {
    const vehicle = await prisma.vehicle.update({ where: { id }, data: data as never });
    return NextResponse.json(vehicle);
  } catch (e: unknown) {
    const error = e as { code?: string };
    if (error.code === "P2002") {
      return NextResponse.json({ error: "Bu plaka zaten kayıtlı" }, { status: 409 });
    }
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Araç bulunamadı" }, { status: 404 });
    }
    throw e;
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await checkPermission("vehicles", "delete");
  if (!auth.authorized) return auth.response;

  const { id } = await params;
  try {
    await prisma.vehicle.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Araç silinemedi" }, { status: 400 });
  }
}
