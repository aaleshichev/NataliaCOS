import { verifiedPublicContent } from "@/content/verified-content";

export type ContactRuntimeConfig = {
  addressLabel?: string;
  phoneLabel?: string;
  phoneHref?: string;
  whatsappPhone?: string;
  emailLabel?: string;
  emailHref?: string;
  mapEmbedUrl?: string;
  instagramUrl: string;
  facebookUrl?: string;
  hoursLabel?: string;
  threadsUrl?: string;
  youtubeUrl?: string;
};

export function getContactRuntimeConfig(): ContactRuntimeConfig {
  const { contact } = verifiedPublicContent;

  return {
    emailHref: contact.email.href,
    emailLabel: contact.email.label,
    facebookUrl: contact.social.facebook,
    instagramUrl: contact.social.instagram,
    phoneHref: contact.phone.href,
    phoneLabel: contact.phone.label,
    whatsappPhone: contact.whatsappPhone,
  };
}
