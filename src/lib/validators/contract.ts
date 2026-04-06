import { z } from "zod";

export const contractCreateSchema = z.object({
  vehicleId: z.string().min(1, "Araç seçimi zorunludur"),
  customerId: z.string().min(1, "Müşteri seçimi zorunludur"),
  tip: z.string().default("gunluk"),
  baslangicTarihi: z.string().min(1, "Başlangıç tarihi zorunludur"),
  bitisTarihi: z.string().min(1, "Bitiş tarihi zorunludur"),
  teslimKm: z.coerce.number().min(0),
  gunlukFiyat: z.coerce.number().min(0),
  toplamTutar: z.coerce.number().min(0),
  depozito: z.coerce.number().min(0).default(0),
  indirim: z.coerce.number().min(0).default(0),
  teslimNotu: z.string().optional().nullable(),
  ekSurucu: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const contractReturnSchema = z.object({
  iadeTarihi: z.string().min(1, "İade tarihi zorunludur"),
  iadeKm: z.coerce.number().min(0, "İade km zorunludur"),
  iadeNotu: z.string().optional().nullable(),
});
