import assert from "node:assert/strict";
import test from "node:test";

import { computeQuizApprovalFingerprint } from "./approval-fingerprint.ts";
import { approveSanityQuizRecord } from "./repository-contract.ts";
import { APPROVED_QUIZ_QUERY } from "./repository-query.ts";
import { TEST_QUIZ_FIXTURE } from "./test-fixture.ts";

const localized = (he: string, ru: string) => ({ he, ru });
const version = 3;

function approvalState(bindings: readonly Readonly<{ flag: string; version: string }>[]) {
  return Object.fromEntries(
    bindings.flatMap((binding) => [
      [binding.flag, true],
      [binding.version, version],
    ]),
  );
}

const serviceBindings = [
  { flag: "ownerContentApproved", version: "ownerApprovalVersion" },
  { flag: "medicalWordingApproved", version: "medicalApprovalVersion" },
  { flag: "legalPublicationApproved", version: "legalApprovalVersion" },
] as const;

const leadBindings = [
  { flag: "ownerContentApproved", version: "ownerApprovalVersion" },
  { flag: "privacyApproved", version: "privacyApprovalVersion" },
  { flag: "deliverySetupApproved", version: "deliveryApprovalVersion" },
] as const;

const quizBindings = [
  { flag: "ownerApproved", version: "ownerApprovalVersion" },
  { flag: "contentApproved", version: "contentApprovalVersion" },
  { flag: "privacyApproved", version: "privacyApprovalVersion" },
  { flag: "medicalWordingApproved", version: "medicalApprovalVersion" },
  { flag: "legalApproved", version: "legalApprovalVersion" },
] as const;

async function approvedService() {
  const document = {
    _id: "service-acne",
    _type: "service",
    name: localized("שירות TEST", "TEST-услуга"),
    category: "acne",
    slug: { he: { current: "acne" }, ru: { current: "acne" } },
    shortDescription: localized("תיאור TEST", "TEST-описание"),
    fullDescription: {
      he: [{ _type: "block", children: [{ _type: "span", text: "TEST" }] }],
      ru: [{ _type: "block", children: [{ _type: "span", text: "TEST" }] }],
    },
    faq: [
      {
        question: localized("שאלת TEST", "TEST-вопрос"),
        answer: localized("תשובת TEST", "TEST-ответ"),
      },
    ],
    lifecycle: "approved",
    contentVersion: version,
    approvedContentVersion: version,
    ...approvalState(serviceBindings),
  };

  return {
    ...document,
    approvedContentFingerprint: await computeQuizApprovalFingerprint("service", document),
  };
}

async function approvedLeadMagnet() {
  const sha256 = "a".repeat(64);
  const document = {
    _id: "lead-guide",
    _type: "leadMagnet",
    title: localized("מדריך TEST", "TEST-гайд"),
    description: localized("תיאור TEST", "TEST-описание"),
    slug: { he: { current: "guide" }, ru: { current: "guide" } },
    deliveryChannel: "email",
    processingConsentCopy: localized("עיבוד TEST", "TEST-обработка"),
    marketingConsentCopy: localized("שיווק TEST", "TEST-маркетинг"),
    welcomeSequence: [1, 2, 3].map((order) => ({
      messageKey: `welcome-${order}`,
      order,
      delayHours: order - 1,
      body: localized(`TEST ${order}`, `TEST ${order}`),
    })),
    pdfAsset: {
      filename: "test-guide.pdf",
      mimeType: "application/pdf",
      sha256,
      sizeBytes: 42,
      storageKey: "asset_NEVER_REACHES_THE_BROWSER_123456789",
    },
    approvedPdfSha256: sha256,
    lifecycle: "approved",
    contentVersion: version,
    approvedContentVersion: version,
    ...approvalState(leadBindings),
  };

  return {
    ...document,
    approvedContentFingerprint: await computeQuizApprovalFingerprint("leadMagnet", document),
  };
}

async function approvedQuizRecord() {
  const serviceTarget = await approvedService();
  const leadMagnetTarget = await approvedLeadMagnet();
  const questions = TEST_QUIZ_FIXTURE.questions.map((question) => ({
    _type: "quizQuestion",
    key: question.key,
    prompt: question.prompt,
    options: question.options.map((option) => ({
      _type: "quizOption",
      key: option.key,
      label: option.label,
      scores: option.scores.map((score) => ({
        _type: "resultScore",
        ...score,
      })),
    })),
  }));
  const results = TEST_QUIZ_FIXTURE.results.map((result) => {
    if (result.destination.kind === "service") {
      return {
        _type: "quizResult",
        key: result.key,
        priority: result.priority,
        title: result.title,
        summary: result.summary,
        primaryDestination: "service",
        service: { _type: "reference", _ref: serviceTarget._id },
      };
    }
    if (result.destination.kind === "lead-magnet") {
      return {
        _type: "quizResult",
        key: result.key,
        priority: result.priority,
        title: result.title,
        summary: result.summary,
        primaryDestination: "leadMagnet",
        leadMagnet: { _type: "reference", _ref: leadMagnetTarget._id },
      };
    }
    return {
      _type: "quizResult",
      key: result.key,
      priority: result.priority,
      title: result.title,
      summary: result.summary,
      primaryDestination: "products",
      productHandles: ["approved-product"],
    };
  });
  const document = {
    _type: "quiz",
    quizKey: "skin-guidance",
    title: TEST_QUIZ_FIXTURE.title,
    introduction: TEST_QUIZ_FIXTURE.introduction,
    questions,
    results,
    disclaimer: TEST_QUIZ_FIXTURE.disclaimer,
    answerProcessingConsentCopy: TEST_QUIZ_FIXTURE.answerProcessingConsentCopy,
    lifecycle: "approved",
    contentVersion: version,
    approvedContentVersion: version,
    ...approvalState(quizBindings),
  };
  const approvedContentFingerprint = await computeQuizApprovalFingerprint("quiz", document);

  return {
    ...document,
    approvedContentFingerprint,
    results: results.map((result) => ({
      ...result,
      ...(result.primaryDestination === "service" ? { serviceTarget } : {}),
      ...(result.primaryDestination === "leadMagnet" ? { leadMagnetTarget } : {}),
    })),
  };
}

test("an approved record becomes a browser-safe DTO with only current routes", async () => {
  const decision = await approveSanityQuizRecord(
    await approvedQuizRecord(),
    "ru",
    async (handles) =>
      handles[0] === "approved-product"
        ? { href: "/ru/shop/products/approved-product", label: "TEST-товар" }
        : null,
  );

  assert.equal(decision.status, "available");
  if (decision.status !== "available") return;
  assert.equal(decision.data.definition.mode, "live");
  assert.equal(decision.data.resolvedDestinations.length, 2);
  assert.equal(
    decision.data.resolvedDestinations.some((candidate) => candidate.href === "/ru/services/acne"),
    true,
  );

  const serialized = JSON.stringify(decision.data);
  for (const forbidden of [
    "lifecycle",
    "approvedContentFingerprint",
    "ownerApprovalVersion",
    "storageKey",
    "_ref",
  ]) {
    assert.equal(serialized.includes(forbidden), false, forbidden);
  }
});

test("quiz fingerprint mismatch fails the entire document closed", async () => {
  const document = await approvedQuizRecord();
  document.approvedContentFingerprint = "0".repeat(64);
  assert.deepEqual(await approveSanityQuizRecord(document, "he", async () => null), {
    status: "unavailable",
    reason: "fingerprint",
  });
});

test("stale or missing destinations never become CTAs", async () => {
  const document = await approvedQuizRecord();
  const serviceResult = (
    document.results as Array<{
      primaryDestination: string;
      serviceTarget?: { lifecycle: string };
    }>
  ).find((result) => result.primaryDestination === "service");
  assert.ok(serviceResult?.serviceTarget);
  serviceResult.serviceTarget.lifecycle = "review";

  const decision = await approveSanityQuizRecord(document, "he", async () => null);
  assert.equal(decision.status, "available");
  if (decision.status !== "available") return;
  assert.deepEqual(decision.data.resolvedDestinations, []);
});

test("a dereferenced cross-type document cannot satisfy a service target", async () => {
  const document = await approvedQuizRecord();
  const serviceResult = (
    document.results as Array<{
      primaryDestination: string;
      serviceTarget?: { _type: string };
    }>
  ).find((result) => result.primaryDestination === "service");
  assert.ok(serviceResult?.serviceTarget);
  serviceResult.serviceTarget._type = "leadMagnet";

  const decision = await approveSanityQuizRecord(document, "ru", async () => null);
  assert.equal(decision.status, "available");
  if (decision.status !== "available") return;
  assert.deepEqual(decision.data.resolvedDestinations, []);
});

test("fixed GROQ never projects private storage or editorial identifiers", () => {
  for (const forbidden of ["storageKey", "internalTitle", "approvalReference", "providerUrl"]) {
    assert.equal(APPROVED_QUIZ_QUERY.includes(forbidden), false, forbidden);
  }
  assert.match(APPROVED_QUIZ_QUERY, /drafts\.\*\*/);
});
