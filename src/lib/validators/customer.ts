import { z } from "zod";

// Türk telefon formatı: 05XX XXX XX XX (10-11 hane, başında 0 olabilir veya olmayabilir)
const telefonRegex = /^0?5\d{9}$/;

// TCKN: 11 haneli, başı 0 olamaz
const tcknRegex = /^[1-9]\d{10}$/;

// VKN: 10 haneli (başında sıfır olabilir)
const vknRegex = /^\d{10}$/;

// VKN'yi 10 haneye tamamla (başına sıfır ekle)
function padVkn(val: string | null | undefined): string | null {
  if (!val) return null;
  const cleaned = val.replace(/\s/g, "");
  if (!cleaned) return null;
  return cleaned.padStart(10, "0");
}

export const customerCreateSchema = z
  .object({
    tip: z.enum(["bireysel", "kurumsal"]),
    ad: z.string().optional().nullable(),
    soyad: z.string().optional().nullable(),
    tcKimlik: z
      .string()
      .optional()
      .nullable()
      .transform((val) => val?.replace(/\s/g, "") || null),
    dogumTarihi: z.string().optional().nullable(),
    ehliyetNo: z.string().optional().nullable(),
    ehliyetTarihi: z.string().optional().nullable(),
    firmaAdi: z.string().optional().nullable(),
    vergiNo: z
      .string()
      .optional()
      .nullable()
      .transform((val) => padVkn(val)),
    vergiDairesi: z.string().optional().nullable(),
    yetkiliAd: z.string().optional().nullable(),
    telefon: z
      .string()
      .min(1, "Telefon zorunludur")
      .transform((val) => val.replace(/[\s\-\(\)]/g, ""))
      .refine((val) => telefonRegex.test(val), {
        message: "Geçerli bir telefon numarası girin (Örn: 05XX XXX XX XX)",
      }),
    telefon2: z
      .string()
      .optional()
      .nullable()
      .transform((val) => val?.replace(/[\s\-\(\)]/g, "") || null),
    email: z
      .string()
      .optional()
      .nullable()
      .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
        message: "Geçerli bir email adresi girin",
      }),
    adres: z.string().optional().nullable(),
    il: z.string().optional().nullable(),
    ilce: z.string().optional().nullable(),
    notes: z.string().optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.tip === "bireysel") {
      if (!data.ad || data.ad.trim() === "") {
        ctx.addIssue({ code: "custom", path: ["ad"], message: "Ad zorunludur" });
      }
      if (!data.soyad || data.soyad.trim() === "") {
        ctx.addIssue({ code: "custom", path: ["soyad"], message: "Soyad zorunludur" });
      }
      if (data.tcKimlik && !tcknRegex.test(data.tcKimlik)) {
        ctx.addIssue({ code: "custom", path: ["tcKimlik"], message: "TCKN 11 haneli olmalıdır ve 0 ile başlayamaz" });
      }
    }
    if (data.tip === "kurumsal") {
      if (!data.firmaAdi || data.firmaAdi.trim() === "") {
        ctx.addIssue({ code: "custom", path: ["firmaAdi"], message: "Firma adı zorunludur" });
      }
      if (data.vergiNo && !vknRegex.test(data.vergiNo)) {
        ctx.addIssue({ code: "custom", path: ["vergiNo"], message: "VKN 10 haneli olmalıdır (eksikse başına sıfır eklenir)" });
      }
    }
  });

export type CustomerCreateInput = z.infer<typeof customerCreateSchema>;
