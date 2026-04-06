/**
 * SMS şablon değişkenlerini gerçek değerlerle değiştirir
 */
export function renderSmsTemplate(template: string, variables: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replaceAll(key, value);
  }
  return result;
}

/**
 * SMS gönderme fonksiyonu - Şu an placeholder
 * İleride Netgsm, İleti Merkezi vb. entegre edilecek
 */
export async function sendSms(
  telefon: string,
  mesaj: string
): Promise<{ success: boolean; error?: string }> {
  // TODO: Gerçek SMS provider entegrasyonu
  console.log(`[SMS] Alıcı: ${telefon}, Mesaj: ${mesaj}`);
  return { success: true };
}
