import {
  createTestProductMetadata,
  TEST_CATALOG_NOTICE,
  type LocalizedEditorialText,
  type NatalyaProductMetadata,
} from "../lib/product-metadata";

export type TestCatalogCategoryAxis = "brand" | "concern" | "collection";

export interface TestCatalogCategorySeed {
  handle: string;
  axis: TestCatalogCategoryAxis;
  title: LocalizedEditorialText;
}

export const CANONICAL_TEST_PRODUCT_HANDLES = [
  "test-meso-protocol-serum",
  "test-korean-barrier-cream",
  "test-daily-spf-fluid",
  "test-gentle-cleanser",
  "test-longevity-morning-set",
  "test-gift-card",
] as const;

export type TestCatalogProductHandle =
  (typeof CANONICAL_TEST_PRODUCT_HANDLES)[number];

export interface TestCatalogProductVariantSeed {
  variantId: string;
  sku: string;
  title: LocalizedEditorialText;
  price: {
    currencyCode: "ils";
    amount: number;
  };
}

export interface TestCatalogProductSeed {
  handle: TestCatalogProductHandle;
  sku: string;
  title: LocalizedEditorialText;
  description: LocalizedEditorialText;
  price: {
    currencyCode: "ils";
    amount: number;
  };
  manageInventory: boolean;
  inventoryQuantity: number;
  categoryHandles: string[];
  metadata: NatalyaProductMetadata;
  variants?: readonly TestCatalogProductVariantSeed[];
}

const testDescription: LocalizedEditorialText = {
  he: "רשומת בדיקה לצורכי פיתוח בלבד. השם, המחיר והתיאור אינם מייצגים מוצר אמיתי או המלצה רפואית.",
  ru: "Тестовая запись только для разработки. Название, цена и описание не относятся к реальному товару и не являются медицинской рекомендацией.",
};

type TestEditorialMetadata = Pick<
  NatalyaProductMetadata,
  | "localizedTitle"
  | "localizedSummary"
  | "forWhom"
  | "ingredients"
  | "fullInci"
  | "usage"
  | "contraindications"
  | "faq"
>;

const testFaq: NatalyaProductMetadata["faq"] = [
  {
    question: {
      he: "האם זה מוצר אמיתי?",
      ru: "Это реальный товар?",
    },
    answer: {
      he: "לא. זו רשומת בדיקה בלבד לפיתוח הממשק.",
      ru: "Нет. Это только тестовая запись для разработки интерфейса.",
    },
  },
  {
    question: {
      he: "האם אפשר לרכוש אותו?",
      ru: "Его можно купить?",
    },
    answer: {
      he: "לא. מכירות אמיתיות חסומות עד לאישור הקטלוג והתשלום.",
      ru: "Нет. Реальные продажи заблокированы до утверждения каталога и оплаты.",
    },
  },
  {
    question: {
      he: "האם הטקסט כולל הבטחות מוצר?",
      ru: "Здесь есть реальные товарные обещания?",
    },
    answer: {
      he: "לא. אין כאן טענות רפואיות, רכיבים אמיתיים או הוראות שימוש.",
      ru: "Нет. Здесь нет медицинских обещаний, реального состава или инструкции по применению.",
    },
  },
];

function createTestEditorialMetadata(
  localizedTitle: LocalizedEditorialText,
): TestEditorialMetadata {
  return {
    localizedTitle,
    localizedSummary: TEST_CATALOG_NOTICE,
    forWhom: {
      he: "לבדיקת ממשק בלבד; אינו מיועד לשימוש על העור.",
      ru: "Только для проверки интерфейса; не предназначено для применения на коже.",
    },
    ingredients: {
      he: "אין רכיבים אמיתיים — נתוני בדיקה בלבד.",
      ru: "Реального состава нет — только тестовые данные.",
    },
    fullInci: {
      he: "INCI אינו מסופק לרשומת הבדיקה.",
      ru: "INCI для тестовой записи не предоставляется.",
    },
    usage: {
      he: "אין להשתמש — זה אינו מוצר אמיתי.",
      ru: "Не применять — это не реальный товар.",
    },
    contraindications: {
      he: "זה אינו מידע רפואי ואינו מחליף ייעוץ מקצועי.",
      ru: "Это не медицинская информация и не замена профессиональной консультации.",
    },
    faq: testFaq,
  };
}

export const TEST_CATALOG_CATEGORIES = [
  {
    handle: "brand-mesoestetic",
    axis: "brand",
    title: { he: "Mesoestetic — בדיקה", ru: "Mesoestetic — тест" },
  },
  {
    handle: "brand-korean-cosmetics",
    axis: "brand",
    title: {
      he: "קוסמטיקה קוריאנית — בדיקה",
      ru: "Корейская косметика — тест",
    },
  },
  {
    handle: "brand-sun-protection",
    axis: "brand",
    title: { he: "הגנה מהשמש — בדיקה", ru: "Солнцезащита — тест" },
  },
  {
    handle: "concern-acne",
    axis: "concern",
    title: { he: "אקנה — בדיקה", ru: "Акне — тест" },
  },
  {
    handle: "concern-pigmentation",
    axis: "concern",
    title: { he: "פיגמנטציה — בדיקה", ru: "Пигментация — тест" },
  },
  {
    handle: "concern-dryness",
    axis: "concern",
    title: {
      he: "יובש והתייבשות — בדיקה",
      ru: "Сухость и обезвоженность — тест",
    },
  },
  {
    handle: "concern-longevity",
    axis: "concern",
    title: { he: "Longevity — בדיקה", ru: "Longevity — тест" },
  },
  {
    handle: "concern-sensitive-skin",
    axis: "concern",
    title: { he: "עור רגיש — בדיקה", ru: "Чувствительная кожа — тест" },
  },
  {
    handle: "longevity-bundles",
    axis: "collection",
    title: { he: "ערכות Longevity — בדיקה", ru: "Наборы Longevity — тест" },
  },
  {
    handle: "gift-cards",
    axis: "collection",
    title: { he: "כרטיסי מתנה — בדיקה", ru: "Подарочные карты — тест" },
  },
] satisfies TestCatalogCategorySeed[];

export const TEST_CATALOG_PRODUCTS = [
  {
    handle: "test-meso-protocol-serum",
    sku: "TEST-MESO-SERUM-001",
    title: {
      he: "[TEST] דוגמת סרום בפורמט Mesoestetic",
      ru: "[TEST] Образец сыворотки формата Mesoestetic",
    },
    description: testDescription,
    price: { currencyCode: "ils", amount: 189 },
    manageInventory: true,
    inventoryQuantity: 20,
    categoryHandles: [
      "brand-mesoestetic",
      "concern-pigmentation",
      "concern-dryness",
    ],
    metadata: createTestProductMetadata({
      brand: "mesoestetic",
      skinConcernTags: ["pigmentation", "dryness"],
      skinTypeTags: ["normal", "dry", "combination"],
      natalyaChoice: true,
      productKind: "standard",
      ...createTestEditorialMetadata({
        he: "[TEST] דוגמת סרום בפורמט Mesoestetic",
        ru: "[TEST] Образец сыворотки формата Mesoestetic",
      }),
    }),
  },
  {
    handle: "test-korean-barrier-cream",
    sku: "TEST-KBEAUTY-CREAM-001",
    title: {
      he: "[TEST] דוגמת קרם מחסום בפורמט קוסמטיקה קוריאנית",
      ru: "[TEST] Образец барьерного крема формата корейской косметики",
    },
    description: testDescription,
    price: { currencyCode: "ils", amount: 159 },
    manageInventory: true,
    inventoryQuantity: 16,
    categoryHandles: [
      "brand-korean-cosmetics",
      "concern-dryness",
      "concern-sensitive-skin",
    ],
    metadata: createTestProductMetadata({
      brand: "korean-cosmetics",
      skinConcernTags: ["dryness", "sensitive-skin"],
      skinTypeTags: ["dry", "sensitive"],
      natalyaChoice: true,
      productKind: "standard",
      ...createTestEditorialMetadata({
        he: "[TEST] דוגמת קרם מחסום בפורמט קוסמטיקה קוריאנית",
        ru: "[TEST] Образец барьерного крема формата корейской косметики",
      }),
    }),
  },
  {
    handle: "test-daily-spf-fluid",
    sku: "TEST-SPF-FLUID-001",
    title: {
      he: "[TEST] דוגמת פלואיד בפורמט הגנה מהשמש",
      ru: "[TEST] Образец флюида формата солнцезащиты",
    },
    description: testDescription,
    price: { currencyCode: "ils", amount: 149 },
    manageInventory: true,
    inventoryQuantity: 18,
    categoryHandles: [
      "brand-sun-protection",
      "concern-pigmentation",
      "concern-sensitive-skin",
    ],
    metadata: createTestProductMetadata({
      brand: "sun-protection",
      skinConcernTags: ["pigmentation", "sensitive-skin"],
      skinTypeTags: ["all-skin-types"],
      natalyaChoice: false,
      productKind: "standard",
      ...createTestEditorialMetadata({
        he: "[TEST] דוגמת פלואיד בפורמט הגנה מהשמש",
        ru: "[TEST] Образец флюида формата солнцезащиты",
      }),
    }),
  },
  {
    handle: "test-gentle-cleanser",
    sku: "TEST-CLEANSER-001",
    title: {
      he: "[TEST] דוגמת ניקוי עדין",
      ru: "[TEST] Образец мягкого очищения",
    },
    description: testDescription,
    price: { currencyCode: "ils", amount: 99 },
    manageInventory: true,
    inventoryQuantity: 24,
    categoryHandles: [
      "brand-korean-cosmetics",
      "concern-acne",
      "concern-sensitive-skin",
    ],
    metadata: createTestProductMetadata({
      brand: "korean-cosmetics",
      skinConcernTags: ["acne", "sensitive-skin"],
      skinTypeTags: ["oily", "combination", "sensitive"],
      natalyaChoice: false,
      productKind: "standard",
      ...createTestEditorialMetadata({
        he: "[TEST] דוגמת ניקוי עדין",
        ru: "[TEST] Образец мягкого очищения",
      }),
    }),
  },
  {
    handle: "test-longevity-morning-set",
    sku: "TEST-LONGEVITY-SET-001",
    title: {
      he: "[TEST] ערכת בוקר Longevity",
      ru: "[TEST] Утренний набор Longevity",
    },
    description: testDescription,
    price: { currencyCode: "ils", amount: 529 },
    manageInventory: true,
    inventoryQuantity: 8,
    categoryHandles: ["concern-longevity", "longevity-bundles"],
    metadata: createTestProductMetadata({
      brand: "mesoestetic",
      skinConcernTags: ["longevity"],
      skinTypeTags: ["all-skin-types"],
      natalyaChoice: true,
      productKind: "bundle",
      ...createTestEditorialMetadata({
        he: "[TEST] ערכת בוקר Longevity",
        ru: "[TEST] Утренний набор Longevity",
      }),
      bundleComponents: [
        { handle: "test-gentle-cleanser", quantity: 1 },
        { handle: "test-meso-protocol-serum", quantity: 1 },
        { handle: "test-korean-barrier-cream", quantity: 1 },
        { handle: "test-daily-spf-fluid", quantity: 1 },
      ],
    }),
  },
  {
    handle: "test-gift-card",
    sku: "TEST-GIFT-CARD-300",
    title: {
      he: "[TEST] כרטיס מתנה לדוגמה",
      ru: "[TEST] Образец подарочной карты",
    },
    description: testDescription,
    price: { currencyCode: "ils", amount: 300 },
    manageInventory: false,
    inventoryQuantity: 0,
    categoryHandles: ["gift-cards"],
    metadata: createTestProductMetadata({
      brand: "mesoestetic",
      skinConcernTags: [],
      skinTypeTags: ["all-skin-types"],
      natalyaChoice: false,
      productKind: "gift-card",
      ...createTestEditorialMetadata({
        he: "[TEST] כרטיס מתנה לדוגמה",
        ru: "[TEST] Образец подарочной карты",
      }),
    }),
    variants: [
      {
        variantId: "variant_test_gift_card_200",
        sku: "TEST-GIFT-CARD-200",
        title: { he: "שובר ₪200", ru: "Сертификат ₪200" },
        price: { currencyCode: "ils", amount: 200 },
      },
      {
        variantId: "variant_test_gift_card_300",
        sku: "TEST-GIFT-CARD-300",
        title: { he: "שובר ₪300", ru: "Сертификат ₪300" },
        price: { currencyCode: "ils", amount: 300 },
      },
      {
        variantId: "variant_test_gift_card_500",
        sku: "TEST-GIFT-CARD-500",
        title: { he: "שובר ₪500", ru: "Сертификат ₪500" },
        price: { currencyCode: "ils", amount: 500 },
      },
    ],
  },
] satisfies TestCatalogProductSeed[];
