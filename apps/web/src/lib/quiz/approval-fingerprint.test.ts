import assert from "node:assert/strict";
import test from "node:test";

import { computeQuizApprovalFingerprint } from "./approval-fingerprint.ts";

const quizDocument = {
  quizKey: "test-quiz",
  title: { _type: "localizedString", he: "א", ru: "А" },
  introduction: { _type: "localizedText", he: "ב", ru: "Б" },
  questions: [
    {
      _key: "ignored",
      _type: "quizQuestion",
      key: "q-one",
      prompt: { _type: "localizedString", he: "ג", ru: "В" },
      options: [
        {
          _key: "ignored-option",
          _type: "quizOption",
          key: "a-one",
          label: { _type: "localizedString", he: "ד", ru: "Г" },
          scores: [
            {
              _key: "ignored-score",
              _type: "resultScore",
              resultKey: "r-one",
              score: 2,
            },
          ],
        },
      ],
    },
  ],
  results: [
    {
      _key: "ignored-result",
      _type: "quizResult",
      key: "r-one",
      priority: 1,
      title: { _type: "localizedString", he: "ה", ru: "Д" },
      summary: { _type: "localizedText", he: "ו", ru: "Е" },
      primaryDestination: "service",
      service: { _type: "reference", _ref: "service-acne" },
    },
  ],
  disclaimer: { _type: "localizedText", he: "ז", ru: "Ж" },
  answerProcessingConsentCopy: {
    _type: "localizedText",
    he: "ח",
    ru: "З",
  },
};

const leadMagnetDocument = {
  title: { he: "מדריך", ru: "Гайд" },
  description: { he: "תיאור", ru: "Описание" },
  slug: { he: { current: "guide-he" }, ru: { current: "guide-ru" } },
  deliveryChannel: "email",
  processingConsentCopy: { he: "עיבוד", ru: "Обработка" },
  marketingConsentCopy: { he: "שיווק", ru: "Маркетинг" },
  welcomeSequence: [
    {
      _key: "ignored",
      messageKey: "welcome-1",
      order: 1,
      delayHours: 0,
      body: { he: "שלום", ru: "Привет" },
    },
  ],
  pdfAsset: {
    storageKey: "asset_SECRET_SHOULD_NOT_HASH_1234567890",
    filename: "guide.pdf",
    mimeType: "application/pdf",
    sha256: "a".repeat(64),
    sizeBytes: 42,
  },
};

test("web approval fingerprint matches the Sanity v2 quiz golden", async () => {
  assert.equal(
    await computeQuizApprovalFingerprint("quiz", quizDocument),
    "e38db7faf4d0d2d2d6f5832cab3da19ceec4c09e8a1a261ee5a45982cba4aba0",
  );
});

test("lead-magnet golden excludes private storage keys but binds PDF bytes", async () => {
  assert.equal(
    await computeQuizApprovalFingerprint("leadMagnet", leadMagnetDocument),
    "56dac161292bc4d2d40753143f6778e60a77c1794d55e949ddeafcff0bba37a6",
  );

  const changedStorage = structuredClone(leadMagnetDocument);
  changedStorage.pdfAsset.storageKey = "asset_A_DIFFERENT_PRIVATE_KEY_1234567890";
  assert.equal(
    await computeQuizApprovalFingerprint("leadMagnet", changedStorage),
    await computeQuizApprovalFingerprint("leadMagnet", leadMagnetDocument),
  );

  const changedBytes = structuredClone(leadMagnetDocument);
  changedBytes.pdfAsset.sha256 = "b".repeat(64);
  assert.notEqual(
    await computeQuizApprovalFingerprint("leadMagnet", changedBytes),
    await computeQuizApprovalFingerprint("leadMagnet", leadMagnetDocument),
  );
});
