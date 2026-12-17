export function cleanWhatsappDigits(whatsappNumber: string): string {
  return whatsappNumber.replace(/[^0-9]/g, "");
}

export function buildWhatsAppLink(whatsappNumber: string, message: string): string {
  const digits = cleanWhatsappDigits(whatsappNumber);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildGmailComposeLink(
  toEmail: string,
  subject: string,
  body: string
): string {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    toEmail
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildMailtoLink(
  toEmail: string,
  subject: string,
  body: string
): string {
  return `mailto:${encodeURIComponent(toEmail)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}
