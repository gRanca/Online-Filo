import { z } from "zod";

export const smsTemplateSchema = z.object({
  ad: z.string().min(1, "Şablon adı zorunludur"),
  icerik: z.string().min(1, "Mesaj içeriği zorunludur"),
  kategori: z.string().default("genel"),
  aktif: z.boolean().default(true),
});

export const smsSendSchema = z.object({
  templateId: z.string().optional(),
  customerId: z.string().optional(),
  telefon: z.string().min(10, "Geçerli telefon numarası girin"),
  mesaj: z.string().min(1, "Mesaj içeriği zorunludur"),
});

export const smsBulkSendSchema = z.object({
  templateId: z.string().min(1, "Şablon seçimi zorunludur"),
  customerIds: z.array(z.string()).min(1, "En az bir müşteri seçin"),
});

export const smsAutoRuleSchema = z.object({
  ad: z.string().min(1, "Kural adı zorunludur"),
  tetikleyici: z.string().min(1, "Tetikleyici seçimi zorunludur"),
  gunOnce: z.coerce.number().min(0).default(3),
  templateId: z.string().min(1, "Şablon seçimi zorunludur"),
  aktif: z.boolean().default(true),
});
