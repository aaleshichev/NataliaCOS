import type { QuizDefinition } from "./types.ts";

const localized = (he: string, ru: string) => ({ he, ru }) as const;

const results = [
  {
    key: "test-path-a",
    priority: 1,
    title: localized("TEST — תוצאת הדגמה א׳", "ТЕСТ — демонстрационный результат A"),
    summary: localized(
      "תוצאת דמה לבדיקת הזרימה בלבד; אין בה אבחון או המלצה.",
      "Результат-заглушка только для проверки сценария; это не диагноз и не рекомендация.",
    ),
    destination: { kind: "service", serviceKey: "test-service-placeholder" },
  },
  {
    key: "test-path-b",
    priority: 2,
    title: localized("TEST — תוצאת הדגמה ב׳", "ТЕСТ — демонстрационный результат B"),
    summary: localized(
      "תוצאת דמה לבדיקת הזרימה בלבד; אין בה אבחון או המלצה.",
      "Результат-заглушка только для проверки сценария; это не диагноз и не рекомендация.",
    ),
    destination: { kind: "lead-magnet", leadMagnetKey: "test-guide-placeholder" },
  },
  {
    key: "test-path-c",
    priority: 3,
    title: localized("TEST — תוצאת הדגמה ג׳", "ТЕСТ — демонстрационный результат C"),
    summary: localized(
      "תוצאת דמה לבדיקת הזרימה בלבד; אין בה אבחון או המלצה.",
      "Результат-заглушка только для проверки сценария; это не диагноз и не рекомендация.",
    ),
    destination: { kind: "products", productHandles: ["test-product-placeholder"] },
  },
] as const;

function testOptions() {
  return [
    {
      key: "test-a",
      label: localized("TEST — אפשרות א׳", "ТЕСТ — вариант A"),
      scores: [{ resultKey: "test-path-a", score: 1 }],
    },
    {
      key: "test-b",
      label: localized("TEST — אפשרות ב׳", "ТЕСТ — вариант B"),
      scores: [{ resultKey: "test-path-b", score: 1 }],
    },
    {
      key: "test-c",
      label: localized("TEST — אפשרות ג׳", "ТЕСТ — вариант C"),
      scores: [{ resultKey: "test-path-c", score: 1 }],
    },
    {
      key: "test-neutral",
      label: localized("TEST — אפשרות שוויון", "ТЕСТ — вариант для равного счёта"),
      scores: results.map((result) => ({ resultKey: result.key, score: 1 })),
    },
  ] as const;
}

export const TEST_QUIZ_FIXTURE = {
  mode: "test",
  quizKey: "test-skin-guidance",
  testLabel: localized(
    "TEST בלבד — תוכן דמה שממתין לאישור נטליה",
    "ТОЛЬКО ТЕСТ — контент-заглушка ожидает одобрения Натальи",
  ),
  title: localized("TEST — שאלון הדגמה", "ТЕСТ — демонстрационный квиз"),
  introduction: localized(
    "תוכן דמה לבדיקת הממשק בלבד. אין כאן אבחון או המלצה.",
    "Контент-заглушка только для проверки интерфейса. Здесь нет диагноза или рекомендации.",
  ),
  disclaimer: localized(
    "TEST בלבד. זהו תוכן דמה, לא אבחון ולא תחליף לייעוץ מקצועי.",
    "ТОЛЬКО ТЕСТ. Это контент-заглушка, не диагноз и не замена профессиональной консультации.",
  ),
  answerProcessingConsentCopy: localized(
    "TEST: התשובות נשארות רק בזיכרון הדף הנוכחי ונמחקות ברענון.",
    "ТЕСТ: ответы остаются только в памяти текущей страницы и исчезают после обновления.",
  ),
  questions: Array.from({ length: 5 }, (_, index) => ({
    key: `test-question-${index + 1}`,
    prompt: localized(
      `TEST — שאלת הדגמה ${index + 1}; התוכן של נטליה עדיין לא נוסף`,
      `ТЕСТ — демонстрационный вопрос ${index + 1}; контент Натальи ещё не добавлен`,
    ),
    options: testOptions(),
  })),
  results,
} as const satisfies QuizDefinition;
