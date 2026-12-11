// WhatsApp's "click to chat" API expects a phone number with country code and no
// leading zeros, +, spaces or dashes — strip anything that isn't a digit.
export const buildWhatsAppLink = (phone: string | undefined, message: string): string | null => {
  const digitsOnly = (phone ?? '').replace(/\D/g, '');
  if (!digitsOnly) return null;
  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(message)}`;
};
