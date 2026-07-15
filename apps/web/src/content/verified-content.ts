import type { ServiceSlug, StorefrontLocale } from "@/content/storefront";

type LocalizedText = Readonly<Record<StorefrontLocale, string>>;

export type VerifiedPhotoAsset = {
  readonly alt: LocalizedText;
  readonly focalPoint: {
    readonly x: number;
    readonly y: number;
  };
  readonly height: number;
  readonly src: `/photos/${string}.webp`;
  readonly width: number;
};

export type VerifiedServiceVisual = {
  readonly card: VerifiedPhotoAsset;
  readonly hero: VerifiedPhotoAsset;
  readonly supporting?: VerifiedPhotoAsset;
};

/**
 * Publication-safe facts confirmed by the owner in docs/CONTENT.md on 2026-07-15.
 * Anything absent from this object must continue to fail closed in the UI.
 */
export const verifiedPublicContent = {
  brandName: "Natalya Milner",
  city: {
    he: "חיפה",
    ru: "Хайфа",
  },
  contact: {
    email: {
      href: "mailto:naleshic@gmail.com",
      label: "naleshic@gmail.com",
    },
    phone: {
      dialable: "+972543500500",
      href: "tel:+972543500500",
      label: "+972 54-350-0500",
    },
    social: {
      facebook: "https://www.facebook.com/NatalyaMilnerCare/",
      instagram: "https://www.instagram.com/natalya_milner/",
    },
    whatsappPhone: "972543500500",
  },
  tagline: {
    he: "עוזרת לך להרגיש זוהרת בלי מייקאפ",
    ru: "Сияние без макияжа",
  },
  trust: {
    asOf: "2026-07-15",
    followerCount: 6_200,
    recommendationPercent: 96,
    reviewCount: 18,
    source: "Facebook",
  },
} as const;

/**
 * Optimized, locally hosted derivatives. The raw originals remain under
 * assets/photos and are never used as public URLs. All derivatives share the
 * same restrained warm treatment and are further negotiated as AVIF/WebP by
 * next/image.
 */
export const verifiedPhotos = {
  p1Portrait: {
    alt: {
      he: "נטליה מילנר מחייכת בקליניקה ולובשת חלוק בהיר",
      ru: "Наталья Мильнер улыбается в клинике в светлой профессиональной форме",
    },
    focalPoint: { x: 0.48, y: 0.39 },
    height: 1280,
    src: "/photos/natalya-portrait-sofa.webp",
    width: 853,
  },
  p2FirstVisitSafeCrop: {
    alt: {
      he: "שיחה אישית במהלך ייעוץ ראשון בקליניקה",
      ru: "Личная беседа во время первой консультации в клинике",
    },
    focalPoint: { x: 0.48, y: 0.48 },
    height: 853,
    src: "/photos/consultation-first-visit-safe.webp",
    width: 560,
  },
  p3ProductConsultation: {
    alt: {
      he: "נטליה מסבירה ללקוחה כיצד לבחור מוצר טיפוח בקליניקה",
      ru: "Наталья объясняет клиентке, как подобрать средство для домашнего ухода",
    },
    focalPoint: { x: 0.72, y: 0.45 },
    height: 853,
    src: "/photos/natalya-product-consultation.webp",
    width: 1280,
  },
  p4PersonalAttention: {
    alt: {
      he: "נטליה יושבת עם לקוחה לשיחה אישית בקליניקה",
      ru: "Наталья беседует с клиенткой во время личной консультации",
    },
    focalPoint: { x: 0.57, y: 0.48 },
    height: 853,
    src: "/photos/natalya-client-consultation-sofa.webp",
    width: 1280,
  },
  p5IplProcedure: {
    alt: {
      he: "טיפול IPL באזור הפנים בקליניקה של נטליה",
      ru: "IPL-процедура для лица в клинике Натальи",
    },
    focalPoint: { x: 0.61, y: 0.48 },
    height: 853,
    src: "/photos/ipl-facial-procedure.webp",
    width: 1280,
  },
  facialClose: {
    alt: {
      he: "נטליה מבצעת טיפול פנים עדין בקליניקה",
      ru: "Наталья проводит бережную процедуру для лица в клинике",
    },
    focalPoint: { x: 0.56, y: 0.47 },
    height: 853,
    src: "/photos/facial-treatment-close.webp",
    width: 1280,
  },
  facialPortrait: {
    alt: {
      he: "נטליה מטפלת בלקוחה ומתמקדת במצב העור",
      ru: "Наталья проводит процедуру и внимательно оценивает состояние кожи",
    },
    focalPoint: { x: 0.5, y: 0.43 },
    height: 1280,
    src: "/photos/natalya-facial-treatment-portrait.webp",
    width: 854,
  },
  facialWide: {
    alt: {
      he: "נטליה במהלך טיפול פנים אישי בקליניקה",
      ru: "Наталья во время индивидуальной процедуры для лица",
    },
    focalPoint: { x: 0.61, y: 0.46 },
    height: 853,
    src: "/photos/natalya-facial-treatment-wide.webp",
    width: 1280,
  },
  laserHairRemoval: {
    alt: {
      he: "נטליה מבצעת טיפול להסרת שיער באמצעות מכשיר לייזר",
      ru: "Наталья проводит процедуру лазерной эпиляции",
    },
    focalPoint: { x: 0.58, y: 0.51 },
    height: 853,
    src: "/photos/laser-hair-removal-procedure.webp",
    width: 1280,
  },
  productShelfConsultation: {
    alt: {
      he: "ייעוץ אישי על מוצר טיפוח ליד מדפי הקליניקה",
      ru: "Персональная консультация по средству ухода у полки клиники",
    },
    focalPoint: { x: 0.48, y: 0.52 },
    height: 853,
    src: "/photos/easy-clinic-product-client.webp",
    width: 1280,
  },
} as const satisfies Record<string, VerifiedPhotoAsset>;

export const verifiedServiceVisuals = {
  acne: {
    card: verifiedPhotos.facialClose,
    hero: verifiedPhotos.facialClose,
  },
  pigmentation: {
    card: verifiedPhotos.facialWide,
    hero: verifiedPhotos.facialWide,
  },
  longevity: {
    card: verifiedPhotos.facialPortrait,
    hero: verifiedPhotos.facialPortrait,
  },
  laser: {
    card: verifiedPhotos.p5IplProcedure,
    hero: verifiedPhotos.p5IplProcedure,
  },
  "laser-hair-removal": {
    card: verifiedPhotos.p5IplProcedure,
    hero: verifiedPhotos.p5IplProcedure,
    supporting: verifiedPhotos.laserHairRemoval,
  },
} as const satisfies Record<ServiceSlug, VerifiedServiceVisual>;

export function getNatalyaPortraitMedia() {
  const portrait = verifiedPhotos.p1Portrait;

  return {
    kind: "photo" as const,
    photo: {
      alt: portrait.alt,
      focalPoint: portrait.focalPoint,
      src: portrait.src,
    },
  };
}
