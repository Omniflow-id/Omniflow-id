export const WHATSAPP_NUMBER = "6282125609413";

export const whatsappUrl = (message: string) =>
	`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
