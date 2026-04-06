export const VEHICLE_STATUS = {
  musait: { label: "Müsait", color: "bg-green-100 text-green-800", description: "Araç kiralamaya hazır, herhangi bir müşteride değil" },
  kirada: { label: "Kirada", color: "bg-blue-100 text-blue-800", description: "Araç şu an bir müşteride, aktif kiralama mevcut" },
  bakimda: { label: "Bakımda", color: "bg-yellow-100 text-yellow-800", description: "Araç bakım/serviste, geçici olarak kiralanamaz" },
  hasarli: { label: "Hasarlı", color: "bg-red-100 text-red-800", description: "Araçta hasar var, onarım bekliyor" },
  pasif: { label: "Pasif", color: "bg-gray-100 text-gray-800", description: "Araç filoden çıkarılmış veya kullanım dışı" },
} as const;

export const FUEL_TYPES = [
  "Benzin",
  "Dizel",
  "Hibrit",
  "Elektrik",
  "LPG",
] as const;

export const TRANSMISSION_TYPES = ["Manuel", "Otomatik"] as const;

export const VEHICLE_GROUPS = [
  "A - Ekonomi",
  "B - Kompakt",
  "C - Orta",
  "D - Büyük",
  "E - Premium",
  "F - Lüks",
  "SUV",
  "Ticari",
] as const;

export const CONTRACT_STATUS = {
  aktif: { label: "Aktif", color: "bg-green-100 text-green-800", description: "Kiralama devam ediyor, araç müşteride" },
  tamamlandi: { label: "Tamamlandı", color: "bg-gray-100 text-gray-800", description: "Araç iade edilmiş, kiralama süreci kapanmış" },
  iptal: { label: "İptal", color: "bg-red-100 text-red-800", description: "Sözleşme iptal edilmiş, geçersiz" },
} as const;

export const CONTRACT_TYPES = [
  { value: "gunluk", label: "Günlük" },
  { value: "aylik", label: "Aylık" },
  { value: "yillik", label: "Yıllık" },
] as const;

export const PAYMENT_TYPES = [
  { value: "kira", label: "Kira" },
  { value: "depozito", label: "Depozito" },
  { value: "hasar", label: "Hasar" },
  { value: "diger", label: "Diğer" },
] as const;

export const PAYMENT_METHODS = [
  { value: "nakit", label: "Nakit" },
  { value: "krediKarti", label: "Kredi Kartı" },
  { value: "havale", label: "Havale" },
  { value: "eft", label: "EFT" },
] as const;

export const EXPENSE_CATEGORIES = [
  { value: "yakit", label: "Yakıt" },
  { value: "sigorta", label: "Sigorta" },
  { value: "vergi", label: "Vergi" },
  { value: "bakim", label: "Bakım" },
  { value: "hasar", label: "Hasar" },
  { value: "lastik", label: "Lastik" },
  { value: "diger", label: "Diğer" },
] as const;

export const MAINTENANCE_TYPES = [
  { value: "periyodik", label: "Periyodik Bakım" },
  { value: "ariza", label: "Arıza" },
  { value: "lastik", label: "Lastik" },
  { value: "yag", label: "Yağ Değişimi" },
  { value: "fren", label: "Fren" },
  { value: "diger", label: "Diğer" },
] as const;

export const DAMAGE_SEVERITY = {
  hafif: { label: "Hafif", color: "bg-yellow-100 text-yellow-800", description: "Küçük çizik/ezik, kullanımı etkilemez" },
  orta: { label: "Orta", color: "bg-orange-100 text-orange-800", description: "Göçük/kırık, onarım gerektirir" },
  agir: { label: "Ağır", color: "bg-red-100 text-red-800", description: "Ciddi hasar, araç kullanılamaz durumda" },
} as const;

export const DAMAGE_STATUS = {
  acik: { label: "Açık", color: "bg-red-100 text-red-800", description: "Hasar bildirilmiş, henüz işlem başlamadı" },
  onariliyor: { label: "Onarılıyor", color: "bg-yellow-100 text-yellow-800", description: "Onarım sürecinde, serviste" },
  tamamlandi: { label: "Tamamlandı", color: "bg-green-100 text-green-800", description: "Onarım tamamlandı, araç hazır" },
} as const;

export const USER_ROLES = [
  { value: "admin", label: "Admin" },
  { value: "manager", label: "Yönetici" },
  { value: "operator", label: "Operatör" },
] as const;

export const SMS_STATUS = {
  bekliyor: { label: "Bekliyor", color: "bg-yellow-100 text-yellow-800", description: "SMS henüz gönderilmedi, sırada bekliyor" },
  gonderildi: { label: "Gönderildi", color: "bg-green-100 text-green-800", description: "SMS başarıyla gönderildi" },
  basarisiz: { label: "Başarısız", color: "bg-red-100 text-red-800", description: "SMS gönderilemedi, hata oluştu" },
} as const;

export const SMS_TYPES = [
  { value: "manuel", label: "Manuel" },
  { value: "otomatik", label: "Otomatik" },
  { value: "toplu", label: "Toplu" },
] as const;

export const SMS_TEMPLATE_CATEGORIES = [
  { value: "genel", label: "Genel" },
  { value: "iade", label: "İade" },
  { value: "odeme", label: "Ödeme" },
  { value: "bakim", label: "Bakım" },
  { value: "mevsim", label: "Mevsim" },
  { value: "sigorta", label: "Sigorta/Muayene" },
  { value: "ceza", label: "Ceza/HGS" },
] as const;

export const SMS_TRIGGER_TYPES = [
  { value: "iade_oncesi", label: "İade Öncesi" },
  { value: "odeme_vadesi", label: "Ödeme Vadesi" },
  { value: "mevsim_degisimi", label: "Mevsim Değişimi (Lastik)" },
  { value: "sigorta_bitis", label: "Sigorta Bitiş" },
  { value: "muayene_bitis", label: "Muayene Bitiş" },
] as const;

export const SMS_VARIABLES = [
  { key: "{musteriAd}", label: "Müşteri Adı" },
  { key: "{plaka}", label: "Araç Plakası" },
  { key: "{tarih}", label: "İlgili Tarih" },
  { key: "{tutar}", label: "Tutar" },
  { key: "{sozlesmeNo}", label: "Sözleşme No" },
  { key: "{bitisTarihi}", label: "Bitiş Tarihi" },
] as const;
