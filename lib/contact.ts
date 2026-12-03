export const bmeContact = {
  phone: "09064322414",
  whatsapp: "08160708140",
  email: "exceptionalnumberedoasis@gmail.com",
  address: "15 Omotayo Awoyemi Crescent, Sabo Oniba, Ojo, Lagos, Nigeria",
};

export const bmeMapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(bmeContact.address)}&output=embed`;
export const bmeMapDirectionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(bmeContact.address)}`;

export function getBmeWhatsAppUrl(phone: string, message: string) {
  const digits = phone.replace(/\D/g, "");
  const internationalNumber = digits.startsWith("0") ? `234${digits.slice(1)}` : digits;
  return `https://wa.me/${internationalNumber}?text=${encodeURIComponent(message)}`;
}

export function getBmeMapEmbedUrl(address: string) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
}

export function getBmeMapDirectionsUrl(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
