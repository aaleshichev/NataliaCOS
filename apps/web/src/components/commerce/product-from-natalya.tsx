import { FromNatalyaBlock } from "@/components/from-natalya";
import type { FromNatalyaPlacement } from "@/components/from-natalya";
import type { StorefrontLocale } from "@/content/storefront";

export function ProductFromNatalya({
  locale,
  placement = "product",
  text,
}: {
  locale: StorefrontLocale;
  placement?: Extract<FromNatalyaPlacement, "product" | "cart" | "thankYou">;
  text: Record<StorefrontLocale, string>;
}) {
  const labels =
    locale === "he"
      ? {
          eyebrow: "מנטליה",
          name: "נטליה מילנר",
          role: "קוסמטיקאית פרא־רפואית",
          portraitPlaceholder: "דיוקן של נטליה",
          placeholderBadge: "Natalya",
          signaturePlaceholder: "חתימת נטליה",
          playVideo: "ניגון הודעה מנטליה",
          closeVideo: "סגירת הווידאו",
          videoTitle: "הודעה מנטליה",
          videoPlaceholder: "וידאו טרם נוסף",
          captionSlot: "כתוביות בעברית וברוסית יידרשו לפני פרסום.",
          videoFallback: "הדפדפן אינו תומך בווידאו.",
        }
      : {
          eyebrow: "От Натальи",
          name: "Наталья Мильнер",
          role: "парамедицинский косметолог",
          portraitPlaceholder: "Портрет Натальи",
          placeholderBadge: "Natalya",
          signaturePlaceholder: "Подпись Натальи",
          playVideo: "Воспроизвести обращение Натальи",
          closeVideo: "Закрыть видео",
          videoTitle: "Обращение Натальи",
          videoPlaceholder: "Видео пока не добавлено",
          captionSlot: "До публикации нужны субтитры на иврите и русском.",
          videoFallback: "Браузер не поддерживает видео.",
        };

  return (
    <FromNatalyaBlock
      block={{
        placement,
        media: {
          kind: "photo",
          photo: {
            alt: {
              he: "נטליה מילנר בקליניקה",
              ru: "Наталья Мильнер в клинике",
            },
            focalPoint: { x: 0.5, y: 0.33 },
            src: "/photos/natalya-portrait-sofa.webp",
          },
        },
        text,
      }}
      labels={labels}
      locale={locale}
    />
  );
}
