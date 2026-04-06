import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "./auth";

export type Role = "admin" | "manager" | "operator";
export type Action = "view" | "create" | "edit" | "delete";

// Her modül için hangi roller hangi işlemleri yapabilir
const PERMISSIONS: Record<string, Record<Action, Role[]>> = {
  vehicles: {
    view: ["admin", "manager", "operator"],
    create: ["admin", "manager"],
    edit: ["admin", "manager"],
    delete: ["admin"],
  },
  customers: {
    view: ["admin", "manager", "operator"],
    create: ["admin", "manager"],
    edit: ["admin", "manager"],
    delete: ["admin"],
  },
  contracts: {
    view: ["admin", "manager", "operator"],
    create: ["admin", "manager"],
    edit: ["admin", "manager"],
    delete: ["admin"],
  },
  payments: {
    view: ["admin", "manager", "operator"],
    create: ["admin", "manager", "operator"],
    edit: ["admin", "manager"],
    delete: ["admin"],
  },
  expenses: {
    view: ["admin", "manager"],
    create: ["admin", "manager"],
    edit: ["admin", "manager"],
    delete: ["admin"],
  },
  cari: {
    view: ["admin", "manager", "operator"],
    create: ["admin", "manager"],
    edit: ["admin", "manager"],
    delete: ["admin"],
  },
  maintenance: {
    view: ["admin", "manager", "operator"],
    create: ["admin", "manager"],
    edit: ["admin", "manager"],
    delete: ["admin"],
  },
  damage: {
    view: ["admin", "manager", "operator"],
    create: ["admin", "manager"],
    edit: ["admin", "manager"],
    delete: ["admin"],
  },
  sms_send: {
    view: ["admin", "manager", "operator"],
    create: ["admin", "manager", "operator"],
    edit: ["admin", "manager", "operator"],
    delete: ["admin"],
  },
  sms_manage: {
    view: ["admin", "manager"],
    create: ["admin", "manager"],
    edit: ["admin", "manager"],
    delete: ["admin"],
  },
  reports: {
    view: ["admin", "manager"],
    create: ["admin", "manager"],
    edit: ["admin"],
    delete: ["admin"],
  },
  users: {
    view: ["admin"],
    create: ["admin"],
    edit: ["admin"],
    delete: ["admin"],
  },
  settings: {
    view: ["admin", "manager", "operator"],
    create: ["admin"],
    edit: ["admin"],
    delete: ["admin"],
  },
  tire: {
    view: ["admin", "manager", "operator"],
    create: ["admin", "manager"],
    edit: ["admin", "manager"],
    delete: ["admin"],
  },
  hgs: {
    view: ["admin", "manager", "operator"],
    create: ["admin", "manager"],
    edit: ["admin", "manager"],
    delete: ["admin"],
  },
  tracking: {
    view: ["admin", "manager", "operator"],
    create: ["admin", "manager"],
    edit: ["admin", "manager"],
    delete: ["admin"],
  },
};

export function hasPermission(role: Role, module: string, action: Action): boolean {
  const modulePerm = PERMISSIONS[module];
  if (!modulePerm) return false;
  return modulePerm[action]?.includes(role) ?? false;
}

// API route'larda kullanmak için: session alıp yetki kontrolü yapar
export async function checkPermission(module: string, action: Action) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return { authorized: false as const, response: NextResponse.json({ error: "Oturum gerekli" }, { status: 401 }) };
  }

  const role = (session.user as { role: string }).role as Role;
  if (!hasPermission(role, module, action)) {
    return { authorized: false as const, response: NextResponse.json({ error: "Bu işlem için yetkiniz yok" }, { status: 403 }) };
  }

  return { authorized: true as const, session, role };
}
