import type { StorefrontLocale } from "./storefront";

export type CommerceCopy = {
  testBanner: string;
  testDetail: string;
  shopNavLabel: string;
  shopNavHome: string;
  shopNavCart: string;
  disabledEyebrow: string;
  disabledTitle: string;
  disabledBody: string;
  disabledAction: string;
  homeEyebrow: string;
  homeTitle: string;
  homeIntro: string;
  brandAxis: string;
  concernAxis: string;
  bundlesAxis: string;
  categoryAction: string;
  editorialAlt: string;
  editorialCaption: string;
  filterTitle: string;
  filterOpen: string;
  filterClose: string;
  filterBrand: string;
  filterConcern: string;
  filterSkinType: string;
  skinTypes: Record<
    "normal" | "dry" | "oily" | "combination" | "sensitive" | "all-skin-types",
    string
  >;
  filterPrice: string;
  filterAny: string;
  filterUnder200: string;
  filter200To300: string;
  filterOver300: string;
  filterApply: string;
  filterReset: string;
  productCount: (count: number) => string;
  noProducts: string;
  natalyaChoice: string;
  productAction: string;
  productImagePending: string;
  priceLabel: string;
  inventory: Record<"in-stock" | "preorder" | "unavailable", string>;
  askTitle: string;
  askBody: string;
  askAction: string;
  askWhatsAppMessage: string;
};

const copy: Record<StorefrontLocale, CommerceCopy> = {
  he: {
    testBanner: "קטלוג TEST — אין מכירה ואין חיוב",
    testDetail: "המוצרים, המחירים וההזמנות בעמודי התצוגה מיועדים לבדיקת הממשק בלבד.",
    shopNavLabel: "ניווט בחנות הבדיקה",
    shopNavHome: "כל הקטלוג",
    shopNavCart: "סל",
    disabledEyebrow: "החנות בהכנה",
    disabledTitle: "המכירה עדיין לא פתוחה",
    disabledBody:
      "אני בונה כאן מבחר אישי, אבל לא אפתח מכירה לפני שאאמת כל מוצר, מחיר ותנאי הזמנה. בינתיים אפשר להכיר את הטיפולים או לפנות אליי אישית.",
    disabledAction: "לטיפולים שלי",
    homeEyebrow: "המבחר האישי שלי",
    homeTitle: "חנות קטנה עם סיבה ברורה לכל מוצר",
    homeIntro:
      "אני רוצה שהחנות תרגיש כמו שיחה, לא כמו שוק. בגרסת הבדיקה אפשר לבדוק את הדרך לפי מותג או לפי צורך; המוצרים האמיתיים ייכנסו רק אחרי אימות.",
    brandAxis: "לפי מותג",
    concernAxis: "לפי צורך של העור",
    bundlesAxis: "ערכות Longevity",
    categoryAction: "לפתיחת הקטגוריה",
    editorialAlt: "נטליה מסבירה ללקוחה על מוצר טיפוח בקליניקה",
    editorialCaption: "התאמת מוצר מתחילה בשיחה אישית ובהבנת הצרכים של העור.",
    filterTitle: "סינון",
    filterOpen: "פתיחת מסננים",
    filterClose: "סגירת מסננים",
    filterBrand: "מותג",
    filterConcern: "צורך",
    filterSkinType: "סוג עור",
    skinTypes: {
      normal: "רגיל",
      dry: "יבש",
      oily: "שמן",
      combination: "מעורב",
      sensitive: "רגיש",
      "all-skin-types": "כל סוגי העור",
    },
    filterPrice: "טווח מחיר TEST",
    filterAny: "הכול",
    filterUnder200: "עד ₪200",
    filter200To300: "₪200–₪300",
    filterOver300: "מעל ₪300",
    filterApply: "החלת מסננים",
    filterReset: "איפוס",
    productCount: (count) => `${count} פריטי בדיקה`,
    noProducts: "אין פריטי בדיקה שמתאימים למסננים האלה.",
    natalyaChoice: "בחירת נטליה · TEST",
    productAction: "לפרטי המוצר",
    productImagePending: "מקום שמור לצילום מוצר אמיתי",
    priceLabel: "מחיר TEST",
    inventory: { "in-stock": "במלאי TEST", preorder: "בהזמנה TEST", unavailable: "לא זמין" },
    askTitle: "לא בטוחה במה לבחור?",
    askBody: "כשהקטלוג האמיתי יעלה, יהיה אפשר לכתוב לי ב-WhatsApp ולבדוק יחד מה מתאים לפני ההזמנה.",
    askAction: "לשיחה אישית ב-WhatsApp",
    askWhatsAppMessage: "היי נטליה, אשמח לעזרה אישית בבחירת מוצרים מהחנות.",
  },
  ru: {
    testBanner: "Каталог TEST — продаж и списаний нет",
    testDetail: "Товары, цены и заказы в демонстрации нужны только для проверки интерфейса.",
    shopNavLabel: "Навигация по тестовому магазину",
    shopNavHome: "Весь каталог",
    shopNavCart: "Корзина",
    disabledEyebrow: "Магазин готовится",
    disabledTitle: "Продажи пока не открыты",
    disabledBody:
      "Я собираю здесь личную подборку, но не открою продажи, пока не проверю каждый товар, цену и условия заказа. Пока можно познакомиться с услугами или написать мне лично.",
    disabledAction: "Мои услуги",
    homeEyebrow: "Моя личная подборка",
    homeTitle: "Небольшой магазин, где у каждого средства есть причина",
    homeIntro:
      "Я хочу, чтобы магазин был похож на разговор, а не на маркетплейс. В тестовой версии можно пройти по брендам или задачам кожи; реальные товары появятся только после проверки.",
    brandAxis: "По бренду",
    concernAxis: "По задаче кожи",
    bundlesAxis: "Longevity-наборы",
    categoryAction: "Открыть категорию",
    editorialAlt: "Наталья объясняет клиентке особенности средства в клинике",
    editorialCaption: "Подбор начинается с личного разговора и понимания потребностей кожи.",
    filterTitle: "Фильтры",
    filterOpen: "Открыть фильтры",
    filterClose: "Закрыть фильтры",
    filterBrand: "Бренд",
    filterConcern: "Задача",
    filterSkinType: "Тип кожи",
    skinTypes: {
      normal: "Нормальная",
      dry: "Сухая",
      oily: "Жирная",
      combination: "Комбинированная",
      sensitive: "Чувствительная",
      "all-skin-types": "Все типы кожи",
    },
    filterPrice: "Диапазон тестовой цены",
    filterAny: "Все",
    filterUnder200: "до ₪200",
    filter200To300: "₪200–₪300",
    filterOver300: "от ₪300",
    filterApply: "Применить",
    filterReset: "Сбросить",
    productCount: (count) => `Тестовых позиций: ${count}`,
    noProducts: "Тестовых позиций с такими фильтрами нет.",
    natalyaChoice: "Выбор Натальи · TEST",
    productAction: "О товаре",
    productImagePending: "Место для настоящей фотографии товара",
    priceLabel: "Тестовая цена",
    inventory: {
      "in-stock": "в тестовом наличии",
      preorder: "тестовый предзаказ",
      unavailable: "нет в наличии",
    },
    askTitle: "Сложно выбрать?",
    askBody:
      "Когда появится реальный каталог, можно будет написать мне в WhatsApp и вместе проверить выбор до заказа.",
    askAction: "Написать Наталье в WhatsApp",
    askWhatsAppMessage:
      "Здравствуйте, Наталья! Помогите, пожалуйста, подобрать средства в магазине.",
  },
};

const liveCopy: Record<StorefrontLocale, Partial<CommerceCopy>> = {
  he: {
    shopNavLabel: "ניווט בחנות",
    homeIntro: "אני בוחרת כאן כל מוצר באופן אישי ומסבירה למי הוא מתאים ואיך לשלב אותו בשגרה.",
    filterPrice: "טווח מחיר",
    productCount: (count) => `${count} מוצרים`,
    noProducts: "אין כרגע מוצרים שמתאימים למסננים האלה.",
    natalyaChoice: "בחירת נטליה",
    priceLabel: "מחיר",
    inventory: { "in-stock": "במלאי", preorder: "בהזמנה", unavailable: "לא זמין" },
    askBody: "אם קשה לבחור, כתבו לי ב-WhatsApp ואבדוק איתכם מה מתאים לפני ההזמנה.",
  },
  ru: {
    shopNavLabel: "Навигация по магазину",
    homeIntro:
      "Я лично выбираю каждое средство и объясняю, кому оно подходит и как встроить его в уход.",
    filterPrice: "Диапазон цены",
    productCount: (count) => `Товаров: ${count}`,
    noProducts: "Сейчас нет товаров, подходящих под эти фильтры.",
    natalyaChoice: "Выбор Натальи",
    priceLabel: "Цена",
    inventory: { "in-stock": "в наличии", preorder: "под заказ", unavailable: "нет в наличии" },
    askBody: "Если сложно выбрать, напишите мне в WhatsApp — я помогу проверить подбор до заказа.",
  },
};

export function getCommerceCopy(
  locale: StorefrontLocale,
  catalogState: "test" | "live" = "test",
): CommerceCopy {
  return catalogState === "live" ? { ...copy[locale], ...liveCopy[locale] } : copy[locale];
}
