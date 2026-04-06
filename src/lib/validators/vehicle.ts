import { z } from "zod";

// Türk plaka formatı: 01-81 il kodu + 1-3 harf + 1-4 rakam
// Örnekler: 34ABC1234, 06A1234, 01AB123
const plakaRegex = /^(0[1-9]|[1-7][0-9]|8[01])[A-Z]{1,3}\d{1,4}$/;

export const vehicleCreateSchema = z.object({
  plaka: z
    .string()
    .min(1, "Plaka zorunludur")
    .transform((val) => val.toUpperCase().replace(/\s/g, ""))
    .refine((val) => plakaRegex.test(val), {
      message: "Geçerli bir plaka girin (Örn: 34ABC1234)",
    }),
  marka: z.string().min(1, "Marka zorunludur"),
  model: z.string().min(1, "Model zorunludur"),
  modelYili: z.coerce.number().min(2000, "En az 2000 olmalı").max(2030, "En fazla 2030 olmalı"),
  yakitTipi: z.string().min(1, "Yakıt tipi zorunludur"),
  vitesTipi: z.string().min(1, "Vites tipi zorunludur"),
  renk: z.string().min(1, "Renk zorunludur"),
  sasiNo: z
    .string()
    .optional()
    .nullable()
    .transform((val) => val?.toUpperCase() || null),
  motorNo: z.string().optional().nullable(),
  ruhsatNo: z.string().optional().nullable(),
  km: z.coerce.number().min(0, "Kilometre negatif olamaz").default(0),
  durum: z.string().default("musait"),
  grup: z.string().optional().nullable(),
  gunlukFiyat: z.coerce.number().min(0, "Fiyat negatif olamaz").default(0),
  sigortaBitis: z.string().optional().nullable(),
  muayeneBitis: z.string().optional().nullable(),
  kaskoVade: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export type VehicleCreateInput = z.infer<typeof vehicleCreateSchema>;
