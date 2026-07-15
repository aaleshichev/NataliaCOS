export function buildWhatsAppUrl(phone: string, message: string): string | null {
  const normalizedPhone = phone.replace(/\D/g, "");

  if (!/^\d{8,15}$/.test(normalizedPhone)) {
    return null;
  }

  const url = new URL(`https://wa.me/${normalizedPhone}`);
  const normalizedMessage = message.trim();

  if (normalizedMessage) {
    url.searchParams.set("text", normalizedMessage.slice(0, 1500));
  }

  return url.toString();
}
