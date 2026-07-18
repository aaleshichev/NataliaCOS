import type {
  CommerceCatalog,
  CommerceCategory,
  CommerceFaq,
  CommerceProduct,
  LocalizedCommerceText,
  ProductEnrichment,
} from "./types.ts";

const pendingClaim: LocalizedCommerceText = {
  he: "תוכן בדיקה בלבד. הרכב, הוראות וטענות למוצר אמיתי יפורסמו רק לאחר אימות של נטליה.",
  ru: "Только тестовый контент. Состав, инструкция и свойства реального товара появятся после проверки Натальей.",
};

const testFaq: readonly CommerceFaq[] = [
  {
    question: { he: "האם זה מוצר אמיתי למכירה?", ru: "Это реальный товар в продаже?" },
    answer: {
      he: "לא. זהו פריט בדיקה שמדגים את מבנה החנות בלבד; אי אפשר להסיק ממנו התאמה או תוצאה.",
      ru: "Нет. Это тестовая позиция для проверки структуры магазина; по ней нельзя судить о совместимости или результате.",
    },
  },
  {
    question: {
      he: "האם אפשר להשתמש בהוראות שבעמוד?",
      ru: "Можно использовать инструкцию с этой страницы?",
    },
    answer: {
      he: "לא. לפני השקה נחליף את כל שדות הבדיקה במידע מאומת של המוצר המדויק.",
      ru: "Нет. До запуска все тестовые поля будут заменены проверенной информацией конкретного продукта.",
    },
  },
  {
    question: { he: "איך אבחר מוצר אמיתי?", ru: "Как выбрать реальное средство?" },
    answer: {
      he: "לאחר הזנת הקטלוג האמיתי אפשר יהיה להשוות פרטים מאומתים ולפנות לנטליה לייעוץ אישי.",
      ru: "После загрузки реального каталога можно будет сравнить проверенные данные и обратиться к Наталье за личной консультацией.",
    },
  },
];

function product({
  handle,
  variantId,
  brand,
  concerns,
  skinTypes = ["all-skin-types"],
  amount,
  title,
  summary,
  natalyaChoice = false,
  productKind = "standard",
  bundleComponents,
}: {
  handle: string;
  variantId: string;
  brand: CommerceProduct["metadata"]["brand"];
  concerns: CommerceProduct["metadata"]["skinConcernTags"];
  skinTypes?: CommerceProduct["metadata"]["skinTypeTags"];
  amount: number;
  title: LocalizedCommerceText;
  summary: LocalizedCommerceText;
  natalyaChoice?: boolean;
  productKind?: CommerceProduct["metadata"]["productKind"];
  bundleComponents?: readonly { handle: string; quantity: number }[];
}): CommerceProduct {
  return {
    id: `prod_${handle}`,
    variantId,
    handle,
    price: { amount, currencyCode: "ils" },
    inventory: "in-stock",
    metadata: {
      schemaVersion: 1,
      testCatalog: true,
      brand,
      skinConcernTags: concerns,
      skinTypeTags: skinTypes,
      natalyaChoice,
      productKind,
      localizedTitle: title,
      localizedSummary: summary,
      forWhom: pendingClaim,
      ingredients: pendingClaim,
      fullInci: pendingClaim,
      usage: pendingClaim,
      contraindications: {
        he: "זהו שדה בדיקה, לא הנחיה רפואית או קוסמטית. אין להשתמש במוצר על סמך עמוד זה.",
        ru: "Это тестовое поле, а не медицинская или косметологическая инструкция. Не выбирайте средство по этой странице.",
      },
      faq: testFaq,
      bundleComponents,
      whyIRecommend: {
        he: "זהו טקסט גיבוי לבדיקת המבנה בלבד. הוא אינו המלצה על מוצר אמיתי.",
        ru: "Это резервный текст для проверки макета, а не рекомендация реального товара.",
      },
    },
    visuals: (["package", "texture", "in-hand"] as const).map((treatment, index) => ({
      id: `${handle}-${treatment}`,
      treatment,
      alt: {
        he: `הדמיית בדיקה ${index + 1} למיקום צילום מוצר מאומת`,
        ru: `Тестовый макет ${index + 1} для будущей проверенной фотографии товара`,
      },
    })),
  };
}

const baseProducts: readonly CommerceProduct[] = [
  product({
    handle: "test-meso-protocol-serum",
    variantId: "variant_test_meso_serum",
    brand: "mesoestetic",
    concerns: ["pigmentation", "longevity"],
    skinTypes: ["normal", "dry", "combination"],
    amount: 289,
    natalyaChoice: true,
    title: { he: "סרום פרוטוקול — תבנית בדיקה", ru: "Сыворотка для протокола — тестовый шаблон" },
    summary: {
      he: "דוגמת ממשק לקטגוריית Mesoestetic. אינה מייצגת מוצר, הרכב או הבטחה אמיתיים.",
      ru: "Демонстрация интерфейса категории Mesoestetic. Не описывает реальный продукт, состав или обещание.",
    },
  }),
  product({
    handle: "test-korean-barrier-cream",
    variantId: "variant_test_korean_cream",
    brand: "korean-cosmetics",
    concerns: ["dryness", "sensitive-skin"],
    skinTypes: ["dry", "sensitive"],
    amount: 169,
    title: { he: "קרם מחסום — תבנית בדיקה", ru: "Барьерный крем — тестовый шаблон" },
    summary: {
      he: "פריט בדיקה בצורת קטלוג קוריאני; אין מאחוריו מותג או טענה אמיתיים.",
      ru: "Тестовая позиция в структуре корейской косметики; за ней нет реального бренда или заявленного свойства.",
    },
  }),
  product({
    handle: "test-daily-spf-fluid",
    variantId: "variant_test_spf_fluid",
    brand: "sun-protection",
    concerns: ["pigmentation", "sensitive-skin"],
    skinTypes: ["normal", "dry", "oily", "combination", "sensitive"],
    amount: 149,
    natalyaChoice: true,
    title: { he: "פלואיד SPF — תבנית בדיקה", ru: "SPF-флюид — тестовый шаблон" },
    summary: {
      he: "מיקום בדיקה למוצר הגנה שייבחר ויאומת בהמשך; לא מצוין כאן SPF אמיתי.",
      ru: "Тестовое место для будущего проверенного солнцезащитного средства; реальный фактор SPF здесь не указан.",
    },
  }),
  product({
    handle: "test-gentle-cleanser",
    variantId: "variant_test_cleanser",
    brand: "korean-cosmetics",
    concerns: ["acne", "sensitive-skin"],
    skinTypes: ["oily", "combination", "sensitive"],
    amount: 119,
    title: { he: "ניקוי עדין — תבנית בדיקה", ru: "Мягкое очищение — тестовый шаблон" },
    summary: {
      he: "פריט בדיקה לניקוי; אין לפרש את השם כהמלצה לעור או למצב רפואי.",
      ru: "Тестовая позиция очищения; название не является рекомендацией при каком-либо состоянии кожи.",
    },
  }),
  product({
    handle: "test-longevity-morning-set",
    variantId: "variant_test_morning_bundle",
    brand: "mesoestetic",
    concerns: ["longevity", "pigmentation"],
    skinTypes: ["normal", "dry", "combination"],
    amount: 499,
    productKind: "bundle",
    bundleComponents: [
      { handle: "test-gentle-cleanser", quantity: 1 },
      { handle: "test-meso-protocol-serum", quantity: 1 },
      { handle: "test-daily-spf-fluid", quantity: 1 },
    ],
    title: { he: "ערכת בוקר Longevity — בדיקה", ru: "Утренний Longevity-набор — тест" },
    summary: {
      he: "ערכת בדיקה שמדגימה מחיר מחושב מרכיבים חיים; אינה פרוטוקול או הצעה אמיתיים.",
      ru: "Тестовый набор для проверки расчёта по текущим ценам компонентов; не является реальным протоколом или предложением.",
    },
  }),
  product({
    handle: "test-gift-card",
    variantId: "variant_test_gift_card_300",
    brand: "mesoestetic",
    concerns: [],
    amount: 300,
    productKind: "gift-card",
    title: { he: "שובר מתנה ₪300 — בדיקה", ru: "Подарочный сертификат ₪300 — тест" },
    summary: {
      he: "זרימת בדיקה בלבד. השובר לא מונפק, לא נשלח ואינו ניתן למימוש.",
      ru: "Только тестовый сценарий. Сертификат не выпускается, не отправляется и не имеет ценности.",
    },
  }),
];

const giftCardIndex = baseProducts.findIndex((item) => item.handle === "test-gift-card");
if (giftCardIndex >= 0) {
  const giftCard = baseProducts[giftCardIndex];
  if (giftCard) {
    (baseProducts as CommerceProduct[])[giftCardIndex] = {
      ...giftCard,
      purchaseOptions: [200, 300, 500].map((amount) => ({
        label: { he: `שובר ₪${amount}`, ru: `Сертификат ₪${amount}` },
        price: { amount, currencyCode: "ils" },
        variantId: `variant_test_gift_card_${amount}`,
      })),
    };
  }
}

const curatedCrossSell: Readonly<Record<string, readonly string[]>> = {
  "test-meso-protocol-serum": ["test-daily-spf-fluid", "test-korean-barrier-cream"],
  "test-korean-barrier-cream": ["test-gentle-cleanser", "test-daily-spf-fluid"],
  "test-daily-spf-fluid": ["test-meso-protocol-serum", "test-gentle-cleanser"],
  "test-gentle-cleanser": ["test-korean-barrier-cream", "test-daily-spf-fluid"],
  "test-longevity-morning-set": ["test-korean-barrier-cream", "test-gentle-cleanser"],
  "test-gift-card": ["test-meso-protocol-serum", "test-korean-barrier-cream"],
};

const mockEnrichment: readonly ProductEnrichment[] = baseProducts.map((item) => ({
  medusaHandle: item.handle,
  whyIRecommend: {
    he: "אני משתמשת בפריט הבדיקה הזה רק כדי לבדוק את חוויית החנות. לפני מכירה אחליף אותו במוצר אמיתי, במידע מאומת ובהמלצה האישית המדויקת שלי.",
    ru: "Я использую эту тестовую позицию только для проверки магазина. До продаж я заменю её реальным товаром, проверенными данными и своим точным личным комментарием.",
  },
  crossSellHandles: curatedCrossSell[item.handle] ?? [],
  source: "mock-sanity",
}));

const mockCategoryIntro: LocalizedCommerceText = {
  he: "אני מציגה כאן מבנה קטגוריה כדי שתוכלו לבדוק איך הבחירה תעבוד. בחרתי רק פריטי TEST שאינם מוצרים אמיתיים ואינם מוצעים למכירה. לפני ההשקה אחליף כל פרט במידע שאני מאשרת אישית.",
  ru: "Я показываю здесь структуру категории, чтобы можно было проверить будущий выбор. Я оставила только позиции TEST: это не реальные товары и они не продаются. Перед запуском я заменю каждый элемент информацией, которую подтвержу лично.",
};

const categories: readonly CommerceCategory[] = [
  {
    axis: "brand",
    slug: "mesoestetic",
    title: { he: "Mesoestetic", ru: "Mesoestetic" },
    intro: mockCategoryIntro,
    productHandles: ["test-meso-protocol-serum", "test-longevity-morning-set"],
  },
  {
    axis: "brand",
    slug: "korean-cosmetics",
    title: { he: "קוסמטיקה קוריאנית", ru: "Корейская косметика" },
    intro: mockCategoryIntro,
    productHandles: ["test-korean-barrier-cream", "test-gentle-cleanser"],
  },
  {
    axis: "brand",
    slug: "sun-protection",
    title: { he: "הגנה מהשמש", ru: "Солнцезащита" },
    intro: mockCategoryIntro,
    productHandles: ["test-daily-spf-fluid"],
  },
  ...(["acne", "pigmentation", "dryness", "longevity", "sensitive-skin"] as const).map(
    (slug): CommerceCategory => ({
      axis: "concern",
      slug,
      title: {
        he: {
          acne: "אקנה",
          pigmentation: "פיגמנטציה",
          dryness: "יובש והתייבשות",
          longevity: "Longevity",
          "sensitive-skin": "עור רגיש",
        }[slug],
        ru: {
          acne: "Акне",
          pigmentation: "Пигментация",
          dryness: "Сухость и обезвоженность",
          longevity: "Longevity",
          "sensitive-skin": "Чувствительная кожа",
        }[slug],
      },
      intro: mockCategoryIntro,
      productHandles: baseProducts
        .filter((item) => item.metadata.skinConcernTags.includes(slug))
        .map((item) => item.handle),
    }),
  ),
  {
    axis: "collection",
    slug: "longevity-bundles",
    title: { he: "ערכות Longevity", ru: "Longevity-наборы" },
    intro: mockCategoryIntro,
    productHandles: ["test-longevity-morning-set"],
  },
];

export function getMockCommerceCatalog(): CommerceCatalog {
  return {
    categories,
    products: baseProducts.map((item) => ({
      ...item,
      enrichment: mockEnrichment.find((enrichment) => enrichment.medusaHandle === item.handle),
    })),
    policy: {
      testOnly: true,
      freeShippingThreshold: { amount: 350, currencyCode: "ils" },
      delivery: {
        he: "טיוטה לבדיקה: שליח בישראל ₪35, חינם מעל ₪350; הכנה משוערת 1–2 ימי עסקים ומשלוח משוער 2–5 ימי עסקים לאחר האיסוף. איסוף מחיפה רק לאחר אישור ותיאום. אין משלוח אמיתי ב-TEST.",
        ru: "Проект для проверки: курьер по Израилю ₪35, бесплатно от ₪350; подготовка 1–2 рабочих дня и ориентировочная доставка 2–5 рабочих дней после передачи перевозчику. Самовывоз в Хайфе — только после подтверждения. В TEST реальной доставки нет.",
      },
      returns: {
        he: "טיוטה לבדיקה משפטית: ביטול והחזר לפי הדין בישראל; ככל שמותר, דמי הביטול לא יעלו על הנמוך מבין 5% או ₪100. אין דמי ביטול במקרה של פגם, אי־התאמה או איחור באספקה. אין החזרה אמיתית ב-TEST.",
        ru: "Проект для юридической проверки: отмена и возврат по законодательству Израиля; когда это допускается, сбор не выше меньшей суммы из 5% или ₪100. При дефекте, несоответствии или просрочке доставки сбор не взимается. В TEST реального возврата нет.",
      },
    },
    testCatalog: true,
  };
}

export function getMockEnrichment(handle: string): ProductEnrichment | undefined {
  return mockEnrichment.find((item) => item.medusaHandle === handle);
}
