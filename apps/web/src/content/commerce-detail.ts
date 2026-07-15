import type { StorefrontLocale } from "./storefront";

export type CommerceDetailCopy = {
  backToShop: string;
  brandLabel: string;
  concernLabel: string;
  forWhomTitle: string;
  quantityLabel: string;
  addToCart: string;
  addedToCart: string;
  unavailable: string;
  whyTitle: string;
  videoTitle: string;
  videoPending: string;
  ingredientsTitle: string;
  inciTitle: string;
  usageTitle: string;
  contraindicationsTitle: string;
  medicalDisclaimer: string;
  faqTitle: string;
  crossSellTitle: string;
  policyTitle: string;
  deliveryTitle: string;
  returnsTitle: string;
  freeShipping: (amount: string) => string;
  bundleTitle: string;
  bundleComponentTotal: string;
  bundlePrice: string;
  bundleSaving: string;
  bundleNoSaving: string;
  giftTitle: string;
  giftIntro: string;
  giftTestNotice: string;
  giftOpenProduct: string;
  giftAmount: string;
  giftRecipientName: string;
  giftRecipientEmail: string;
  giftMessage: string;
  giftLanguage: string;
  giftElectronicOnly: string;
  giftPersonalizationNote: string;
  giftMissingPersonalization: string;
  giftReturnToForm: string;
  giftConfigureAction: string;
  cartTitle: string;
  cartEmpty: string;
  continueShopping: string;
  remove: string;
  subtotal: string;
  testDelivery: string;
  freeShippingRemaining: string;
  freeShippingQualified: string;
  cartNatalyaText: string;
  cartWhatsAppAction: string;
  cartWhatsAppMessage: string;
  checkoutAction: string;
  checkoutTitle: string;
  checkoutIntro: string;
  checkoutNoCard: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address1: string;
  city: string;
  postalCode: string;
  termsPrefix: string;
  termsLabel: string;
  termsSuffix: string;
  placeTestOrder: string;
  checkoutError: string;
  processing: string;
  thankYouTitle: string;
  thankYouBody: string;
  thankNatalyaText: string;
  orderReference: string;
  storeTermsTitle: string;
  storeTermsIntro: string;
  storeTermsSections: readonly { title: string; body: string }[];
};

const detailCopy: Record<StorefrontLocale, CommerceDetailCopy> = {
  he: {
    backToShop: "חזרה לחנות",
    brandLabel: "מותג",
    concernLabel: "מתאים לקטגוריות",
    forWhomTitle: "למי זה מיועד",
    quantityLabel: "כמות",
    addToCart: "הוספה לסל TEST",
    addedToCart: "נוסף לסל הבדיקה",
    unavailable: "המוצר אינו זמין",
    whyTitle: "למה אני ממליצה",
    videoTitle: "סקירת וידאו",
    videoPending: "סקירה תופיע רק אחרי צילום, אימות והוספת כתוביות בעברית וברוסית.",
    ingredientsTitle: "מרכיבים פעילים",
    inciTitle: "רשימת INCI מלאה",
    usageTitle: "אופן השימוש",
    contraindicationsTitle: "התוויות נגד וזהירות",
    medicalDisclaimer: "המידע אינו מחליף ייעוץ אישי. להבהרה הרפואית המלאה",
    faqTitle: "שאלות נפוצות",
    crossSellTitle: "המשך שגרה שבחרתי ידנית",
    policyTitle: "משלוח והחזרות",
    deliveryTitle: "משלוח",
    returnsTitle: "החזרות",
    freeShipping: (amount) => `סף משלוח חינם בגרסת TEST: ${amount}`,
    bundleTitle: "מה יש בערכה",
    bundleComponentTotal: "סכום מחירי הרכיבים כעת",
    bundlePrice: "מחיר הערכה כעת",
    bundleSaving: "הפרש מחושב כעת",
    bundleNoSaving: "אין כרגע יתרון מחיר; המחיר מוצג ללא עוגן מטעה.",
    giftTitle: "שובר מתנה — תצוגת TEST",
    giftIntro: "העמוד מדגים איך ייראה שובר דיגיטלי. לא מונפק שובר, לא נשלחת הודעה ואין ערך כספי.",
    giftTestNotice: "שוברים אמיתיים יופעלו רק לאחר בחירת מימוש תואם ל-Medusa ואישור תנאים משפטיים.",
    giftOpenProduct: "לפרטי שובר הבדיקה",
    giftAmount: "סכום השובר",
    giftRecipientName: "שם המקבלת או המקבל",
    giftRecipientEmail: "דוא״ל למשלוח עתידי",
    giftMessage: "ברכה אישית",
    giftLanguage: "שפת השובר",
    giftElectronicOnly: "משלוח אלקטרוני בלבד — לא נשלח כרטיס פיזי",
    giftPersonalizationNote: "במצב TEST הפרטים והברכה נשארים רק בטופס הזה ואינם נשמרים או נשלחים.",
    giftMissingPersonalization:
      "פרטי המקבלת והברכה אינם נשמרים אחרי רענון. כדי להמשיך בבטחה, יש למלא אותם שוב.",
    giftReturnToForm: "חזרה לטופס שובר המתנה",
    giftConfigureAction: "בחירת סכום והוספת ברכה",
    cartTitle: "סל הבדיקה שלי",
    cartEmpty: "הסל ריק. אפשר לחזור לקטלוג TEST ולהוסיף פריט.",
    continueShopping: "המשך לקטלוג",
    remove: "הסרה",
    subtotal: "סכום ביניים TEST",
    testDelivery: "אין משלוח או חיוב אמיתי. ההזמנה נמחקת לאחר ההדגמה.",
    freeShippingRemaining: "נותרו עוד {amount} עד לסף המשלוח החינמי ב-TEST",
    freeShippingQualified: "סף המשלוח החינמי ב-TEST הושג",
    cartNatalyaText:
      "אני עוברת אישית על כל הזמנה לפני שהיא יוצאת. אם יש ספק לגבי שילוב או התאמה, כתבו לי לפני השלמת ההזמנה.",
    cartWhatsAppAction: "לבדיקה אישית איתי ב-WhatsApp",
    cartWhatsAppMessage: "היי נטליה, אשמח שתבדקי איתי את סל המוצרים לפני ההזמנה.",
    checkoutAction: "להמשך לצ׳קאאוט TEST",
    checkoutTitle: "צ׳קאאוט בדיקה באתר",
    checkoutIntro:
      "הטופס בודק את הזרימה בלבד. אין תשלום, משלוח, שמירת לקוחה או העברת נתונים לספק חיצוני.",
    checkoutNoCard: "לעולם אל תזיני כאן פרטי כרטיס. גרסת TEST אינה מציגה ואינה אוספת פרטי תשלום.",
    firstName: "שם פרטי",
    lastName: "שם משפחה",
    email: "דוא״ל",
    phone: "טלפון",
    address1: "כתובת",
    city: "עיר",
    postalCode: "מיקוד",
    termsPrefix: "קראתי ואני מסכימה ל",
    termsLabel: "טיוטת תנאי החנות",
    termsSuffix: "לצורך בדיקת הזרימה בלבד.",
    placeTestOrder: "יצירת הזמנת TEST ללא חיוב",
    checkoutError: "לא הצלחנו להשלים את הזמנת הבדיקה. בדקי את הפרטים ונסי שוב.",
    processing: "יוצרת הזמנת בדיקה…",
    thankYouTitle: "הזמנת TEST הושלמה",
    thankYouBody: "לא בוצע חיוב, לא נוצר משלוח והפרטים לא נשמרו כהזמנת לקוחה אמיתית.",
    thankNatalyaText:
      "תודה שבדקת את ההזמנה. בהשקה אמיתית אעבור עליה אישית ואוודא שהבחירה ברורה לפני המשלוח.",
    orderReference: "אסמכתת בדיקה",
    storeTermsTitle: "תנאי החנות — טיוטה",
    storeTermsIntro:
      "מסמך זה הוא טיוטת פיתוח בלבד. אין לראות בו תנאים מחייבים ואין להפעיל מכירה לפני אישור משפטי בישראל.",
    storeTermsSections: [
      {
        title: "מצב החנות",
        body: "הקטלוג, המחירים, המלאי, המשלוח והתשלום המוצגים כעת הם TEST ואינם הצעה למכירה.",
      },
      {
        title: "מוצרים ותוכן",
        body: "כל מוצר אמיתי, הרכב, אופן שימוש והתוויות נגד יחייבו אימות של נטליָה לפני פרסום.",
      },
      {
        title: "תשלום, משלוח והחזרה",
        body: "הספקים, האזורים, המחירים, זמני האספקה ומדיניות ההחזרה טרם נבחרו ואינם פעילים.",
      },
      {
        title: "פרטיות",
        body: "הדגמת checkout אינה אוספת פרטי כרטיס ואינה שומרת הזמנה אמיתית. מדיניות מעודכנת נדרשת לפני הפעלה.",
      },
    ],
  },
  ru: {
    backToShop: "Вернуться в магазин",
    brandLabel: "Бренд",
    concernLabel: "Категории ухода",
    forWhomTitle: "Для кого",
    quantityLabel: "Количество",
    addToCart: "Добавить в TEST-корзину",
    addedToCart: "Добавлено в тестовую корзину",
    unavailable: "Товар недоступен",
    whyTitle: "Почему я рекомендую",
    videoTitle: "Видеообзор",
    videoPending:
      "Обзор появится только после съёмки, проверки и добавления субтитров на иврите и русском.",
    ingredientsTitle: "Активные компоненты",
    inciTitle: "Полный список INCI",
    usageTitle: "Как применять",
    contraindicationsTitle: "Противопоказания и осторожность",
    medicalDisclaimer: "Информация не заменяет личную консультацию. Медицинский дисклеймер",
    faqTitle: "Частые вопросы",
    crossSellTitle: "Ручная подборка для продолжения ухода",
    policyTitle: "Доставка и возврат",
    deliveryTitle: "Доставка",
    returnsTitle: "Возврат",
    freeShipping: (amount) => `Тестовый порог бесплатной доставки: ${amount}`,
    bundleTitle: "Что входит в набор",
    bundleComponentTotal: "Сумма текущих цен компонентов",
    bundlePrice: "Текущая цена набора",
    bundleSaving: "Текущая расчётная разница",
    bundleNoSaving: "Сейчас ценового преимущества нет; ложная зачёркнутая цена не показывается.",
    giftTitle: "Подарочный сертификат — TEST",
    giftIntro:
      "Страница показывает будущий цифровой сертификат. Он не выпускается, не отправляется и не имеет денежной ценности.",
    giftTestNotice:
      "Реальные сертификаты появятся только после выбора совместимой с Medusa реализации и юридического утверждения условий.",
    giftOpenProduct: "О тестовом сертификате",
    giftAmount: "Сумма сертификата",
    giftRecipientName: "Имя получателя",
    giftRecipientEmail: "Email для будущей отправки",
    giftMessage: "Личное сообщение",
    giftLanguage: "Язык сертификата",
    giftElectronicOnly: "Только электронная доставка — физической карты не будет",
    giftPersonalizationNote:
      "В режиме TEST данные и сообщение остаются только в этой форме: они не сохраняются и не отправляются.",
    giftMissingPersonalization:
      "Данные получателя и сообщение не сохраняются после обновления. Чтобы продолжить безопасно, заполните их снова.",
    giftReturnToForm: "Вернуться к форме сертификата",
    giftConfigureAction: "Выбрать сумму и добавить сообщение",
    cartTitle: "Моя тестовая корзина",
    cartEmpty: "Корзина пуста. Вернитесь в TEST-каталог и добавьте позицию.",
    continueShopping: "Продолжить покупки",
    remove: "Удалить",
    subtotal: "Тестовая сумма",
    testDelivery: "Реальной доставки и списания нет. Заказ удаляется после демонстрации.",
    freeShippingRemaining: "До тестового порога бесплатной доставки осталось {amount}",
    freeShippingQualified: "Тестовый порог бесплатной доставки достигнут",
    cartNatalyaText:
      "Я лично проверяю каждый заказ перед отправкой. Если вы сомневаетесь в сочетании или выборе, напишите мне до оформления.",
    cartWhatsAppAction: "Проверить корзину со мной в WhatsApp",
    cartWhatsAppMessage:
      "Здравствуйте, Наталья! Помогите, пожалуйста, проверить корзину перед заказом.",
    checkoutAction: "Перейти к TEST checkout",
    checkoutTitle: "Тестовый checkout на сайте",
    checkoutIntro:
      "Форма проверяет только сценарий. Нет оплаты, доставки, карточки клиента или передачи данных внешнему провайдеру.",
    checkoutNoCard:
      "Никогда не вводите здесь данные карты. TEST-версия не показывает и не собирает платёжные реквизиты.",
    firstName: "Имя",
    lastName: "Фамилия",
    email: "Электронная почта",
    phone: "Телефон",
    address1: "Адрес",
    city: "Город",
    postalCode: "Индекс",
    termsPrefix: "Я прочитала и принимаю",
    termsLabel: "черновик условий магазина",
    termsSuffix: "только для проверки сценария.",
    placeTestOrder: "Создать TEST-заказ без оплаты",
    checkoutError: "Не удалось завершить тестовый заказ. Проверьте данные и попробуйте снова.",
    processing: "Создаём тестовый заказ…",
    thankYouTitle: "TEST-заказ завершён",
    thankYouBody: "Списания и доставки не было, данные не сохранены как реальный клиентский заказ.",
    thankNatalyaText:
      "Спасибо, что проверили оформление. После настоящего запуска я лично просмотрю заказ и уточню выбор до отправки.",
    orderReference: "Тестовый номер",
    storeTermsTitle: "Условия магазина — черновик",
    storeTermsIntro:
      "Это только рабочий черновик. Он не является обязательными условиями; продажи нельзя включать до юридической проверки в Израиле.",
    storeTermsSections: [
      {
        title: "Статус магазина",
        body: "Каталог, цены, остатки, доставка и оплата с маркировкой TEST не являются предложением о продаже.",
      },
      {
        title: "Товары и контент",
        body: "Каждый реальный товар, состав, применение и противопоказания должны быть проверены Натальей до публикации.",
      },
      {
        title: "Оплата, доставка и возврат",
        body: "Провайдеры, регионы, стоимость, сроки доставки и правила возврата ещё не выбраны и не действуют.",
      },
      {
        title: "Конфиденциальность",
        body: "Демо-checkout не собирает данные карты и не хранит реальный заказ. До запуска нужна обновлённая политика.",
      },
    ],
  },
};

const liveDetailCopy: Record<StorefrontLocale, Partial<CommerceDetailCopy>> = {
  he: {
    addToCart: "הוספה לסל",
    addedToCart: "נוסף לסל",
    freeShipping: (amount) => `משלוח חינם בהזמנות מעל ${amount}`,
    giftTitle: "שוברי מתנה",
    giftIntro:
      "הנפקת שוברים דיגיטליים עדיין אינה פעילה. האפשרות תיפתח רק אחרי אימות משפטי וחיבור מודול הנפקה ייעודי.",
    giftTestNotice: "לא נאספים כאן פרטי מקבל ולא מונפק שובר.",
    cartTitle: "הסל שלי",
    cartEmpty: "הסל ריק. אפשר לחזור לקטלוג ולהוסיף מוצר.",
    subtotal: "סכום ביניים",
    testDelivery:
      "הקופה המקוונת עדיין אינה פעילה. הסל נשמר רק בדפדפן הזה; אפשר לפנות אליי ב-WhatsApp לבדיקה אישית.",
    freeShippingRemaining: "נותרו עוד {amount} עד למשלוח חינם",
    freeShippingQualified: "ההזמנה עומדת בסף המשלוח החינם",
    checkoutAction: "בדיקת הסל לפני הזמנה",
    checkoutTitle: "הקופה המקוונת עדיין לא פתוחה",
    checkoutIntro:
      "אני עדיין מאמתת את תנאי המכירה, המשלוח והתשלום. הטופס נשאר סגור ואינו אוסף פרטים אישיים.",
    checkoutNoCard: "אין להזין פרטי תשלום באתר בשלב הזה.",
    placeTestOrder: "הקופה סגורה",
    checkoutError: "הקופה המקוונת אינה זמינה כרגע.",
    processing: "הקופה סגורה",
    thankYouTitle: "הקופה עדיין לא פתוחה",
    thankYouBody: "לא נוצרה הזמנה ולא בוצע חיוב.",
    thankNatalyaText: "אפשר לכתוב לי ב-WhatsApp ואבדוק את בחירת המוצרים באופן אישי.",
    orderReference: "מספר הזמנה",
  },
  ru: {
    addToCart: "Добавить в корзину",
    addedToCart: "Добавлено в корзину",
    freeShipping: (amount) => `Бесплатная доставка при заказе от ${amount}`,
    giftTitle: "Подарочные сертификаты",
    giftIntro:
      "Выпуск цифровых сертификатов пока не активирован. Он откроется только после юридической проверки и подключения отдельного модуля выпуска.",
    giftTestNotice: "Данные получателя здесь не собираются, сертификат не выпускается.",
    cartTitle: "Моя корзина",
    cartEmpty: "Корзина пуста. Вернитесь в каталог, чтобы добавить товар.",
    subtotal: "Промежуточная сумма",
    testDelivery:
      "Онлайн-оформление пока не работает. Корзина хранится только в этом браузере; для личной проверки напишите мне в WhatsApp.",
    freeShippingRemaining: "До бесплатной доставки осталось {amount}",
    freeShippingQualified: "Заказ достиг порога бесплатной доставки",
    checkoutAction: "Проверить корзину перед заказом",
    checkoutTitle: "Онлайн-оформление пока закрыто",
    checkoutIntro:
      "Я ещё проверяю условия продажи, доставки и оплаты. Форма закрыта и не собирает персональные данные.",
    checkoutNoCard: "На этом этапе не вводите на сайте платёжные данные.",
    placeTestOrder: "Оформление закрыто",
    checkoutError: "Онлайн-оформление сейчас недоступно.",
    processing: "Оформление закрыто",
    thankYouTitle: "Онлайн-оформление пока закрыто",
    thankYouBody: "Заказ не создан, списания не было.",
    thankNatalyaText: "Можно написать мне в WhatsApp — я лично проверю выбранные средства.",
    orderReference: "Номер заказа",
  },
};

export function getCommerceDetailCopy(
  locale: StorefrontLocale,
  catalogState: "test" | "live" = "test",
): CommerceDetailCopy {
  return catalogState === "live"
    ? { ...detailCopy[locale], ...liveDetailCopy[locale] }
    : detailCopy[locale];
}
