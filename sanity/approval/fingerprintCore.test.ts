import assert from "node:assert/strict";
import test from "node:test";

import { computeApprovalFingerprint } from "./fingerprintCore.ts";

test("fingerprint is canonical but changes with reviewed quiz content", async () => {
  const first = {
    _type: "quiz",
    quizKey: "skin-guidance",
    title: { he: "כותרת", ru: "Заголовок" },
  };
  const reordered = {
    title: { ru: "Заголовок", he: "כותרת" },
    quizKey: "skin-guidance",
    _type: "quiz",
  };

  const firstHash = await computeApprovalFingerprint("quiz", first);
  const reorderedHash = await computeApprovalFingerprint("quiz", reordered);
  const changedHash = await computeApprovalFingerprint("quiz", {
    ...first,
    title: { ...first.title, ru: "Изменено" },
  });

  assert.equal(firstHash, reorderedHash);
  assert.notEqual(firstHash, changedHash);
});

test("case fingerprint binds approval-critical consent", async () => {
  const consent = {
    status: "approved",
    websiteScope: true,
    approvedAt: "2026-07-16T00:00:00.000Z",
    approvalReference: "consent_AAAAAAAAAAAAAAAAAAAAAAAA",
    approvedContentVersion: 1,
    approvedBeforeStorageKey: "asset_AAAAAAAAAAAAAAAAAAAAAAAA",
    approvedBeforeSha256: "a".repeat(64),
    approvedAfterStorageKey: "asset_BBBBBBBBBBBBBBBBBBBBBBBB",
    approvedAfterSha256: "b".repeat(64),
  };
  const caseDocument = {
    _type: "beforeAfterCase",
    caseKey: "case-0123456789abcdef",
    beforeImage: {
      storageKey: consent.approvedBeforeStorageKey,
      sha256: consent.approvedBeforeSha256,
      width: 1200,
      height: 900,
      alt: { he: "לפני", ru: "До" },
    },
    afterImage: {
      storageKey: consent.approvedAfterStorageKey,
      sha256: consent.approvedAfterSha256,
      width: 1200,
      height: 900,
      alt: { he: "אחרי", ru: "После" },
    },
    consent,
  };

  const approvedHash = await computeApprovalFingerprint(
    "beforeAfterCase",
    caseDocument,
  );
  const replacedConsentHash = await computeApprovalFingerprint(
    "beforeAfterCase",
    {
      ...caseDocument,
      consent: {
        ...consent,
        approvalReference: "consent_CCCCCCCCCCCCCCCCCCCCCCCC",
      },
    },
  );

  assert.notEqual(approvedHash, replacedConsentHash);
});

test("lead fingerprint binds PDF bytes but not the private provider key", async () => {
  const lead = {
    _type: "leadMagnet",
    title: { he: "מדריך", ru: "Гайд" },
    pdfAsset: {
      storageKey: "asset_AAAAAAAAAAAAAAAAAAAAAAAA",
      filename: "guide.pdf",
      mimeType: "application/pdf",
      sha256: "d".repeat(64),
      sizeBytes: 100,
    },
  };

  const firstHash = await computeApprovalFingerprint("leadMagnet", lead);
  const movedHash = await computeApprovalFingerprint("leadMagnet", {
    ...lead,
    pdfAsset: {
      ...lead.pdfAsset,
      storageKey: "asset_BBBBBBBBBBBBBBBBBBBBBBBB",
    },
  });
  const changedBytesHash = await computeApprovalFingerprint("leadMagnet", {
    ...lead,
    pdfAsset: { ...lead.pdfAsset, sha256: "e".repeat(64) },
  });

  assert.equal(firstHash, movedHash);
  assert.notEqual(firstHash, changedBytesHash);
});
