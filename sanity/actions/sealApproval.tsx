import { useState } from "react";
import {
  type DocumentActionComponent,
  type SanityDocument,
  useDocumentOperation,
} from "sanity";

import {
  computeApprovalFingerprint,
  isManagedApprovalType,
  type ManagedApprovalType,
} from "../approval/fingerprintCore";

type UnknownRecord = Record<string, unknown>;

type ReadinessRequirement = {
  flag: string;
  version: string;
};

const readinessRequirements: Record<
  ManagedApprovalType,
  readonly ReadinessRequirement[]
> = {
  service: [
    { flag: "ownerContentApproved", version: "ownerApprovalVersion" },
    { flag: "medicalWordingApproved", version: "medicalApprovalVersion" },
    { flag: "legalPublicationApproved", version: "legalApprovalVersion" },
  ],
  quiz: [
    { flag: "ownerApproved", version: "ownerApprovalVersion" },
    { flag: "contentApproved", version: "contentApprovalVersion" },
    { flag: "privacyApproved", version: "privacyApprovalVersion" },
    { flag: "medicalWordingApproved", version: "medicalApprovalVersion" },
    { flag: "legalApproved", version: "legalApprovalVersion" },
  ],
  leadMagnet: [
    { flag: "ownerContentApproved", version: "ownerApprovalVersion" },
    { flag: "privacyApproved", version: "privacyApprovalVersion" },
    { flag: "deliverySetupApproved", version: "deliveryApprovalVersion" },
  ],
  beforeAfterCase: [
    { flag: "ownerContentApproved", version: "ownerApprovalVersion" },
    { flag: "medicalWordingApproved", version: "medicalApprovalVersion" },
    { flag: "legalPublicationApproved", version: "legalApprovalVersion" },
  ],
  problemSolutionPage: [
    { flag: "ownerContentApproved", version: "ownerApprovalVersion" },
    { flag: "medicalWordingApproved", version: "medicalApprovalVersion" },
    { flag: "legalApproved", version: "legalApprovalVersion" },
  ],
  fromNatalyaBlock: [
    { flag: "ownerContentApproved", version: "ownerApprovalVersion" },
    { flag: "medicalWordingApproved", version: "medicalApprovalVersion" },
    { flag: "legalPublicationApproved", version: "legalApprovalVersion" },
  ],
};

function asRecord(value: unknown): UnknownRecord | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as UnknownRecord)
    : undefined;
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function validateLeadMagnet(document: UnknownRecord): string | undefined {
  const pdfAsset = asRecord(document.pdfAsset);
  const currentHash = pdfAsset?.sha256;
  const approvedHash = document.approvedPdfSha256;

  if (
    typeof currentHash !== "string" ||
    !/^[a-f0-9]{64}$/.test(currentHash) ||
    approvedHash !== currentHash
  ) {
    return "The approved PDF SHA-256 must exactly match the current private PDF descriptor.";
  }

  return undefined;
}

function validateCaseConsent(document: UnknownRecord): string | undefined {
  const consent = asRecord(document.consent);
  const beforeImage = asRecord(document.beforeImage);
  const afterImage = asRecord(document.afterImage);

  if (consent?.status !== "approved" || consent.websiteScope !== true) {
    return "Explicit approved website-publication consent is required.";
  }
  if (consent.approvedContentVersion !== document.contentVersion) {
    return "Consent must cover the current content version.";
  }
  if (
    consent.approvedBeforeStorageKey !== beforeImage?.storageKey ||
    consent.approvedBeforeSha256 !== beforeImage?.sha256 ||
    consent.approvedAfterStorageKey !== afterImage?.storageKey ||
    consent.approvedAfterSha256 !== afterImage?.sha256
  ) {
    return "Consent must be bound to the exact current before/after storage keys and hashes.";
  }

  return undefined;
}

function getReadinessError(
  type: ManagedApprovalType,
  document: UnknownRecord,
): string | undefined {
  if (document.lifecycle !== "review") {
    return "Move the document to Review before sealing it.";
  }
  if (!isPositiveInteger(document.contentVersion)) {
    return "A positive Content version is required.";
  }

  const requirements = readinessRequirements[type];
  const missingFlags = requirements
    .filter(({ flag }) => document[flag] !== true)
    .map(({ flag }) => flag);
  if (missingFlags.length > 0) {
    return `Required review flags are not approved: ${missingFlags.join(", ")}.`;
  }

  const staleApprovalVersions = requirements
    .filter(({ version }) => document[version] !== document.contentVersion)
    .map(({ version }) => version);
  if (staleApprovalVersions.length > 0) {
    return `Required review versions do not match Content version ${document.contentVersion}: ${staleApprovalVersions.join(", ")}.`;
  }

  if (type === "leadMagnet") return validateLeadMagnet(document);
  if (type === "beforeAfterCase") return validateCaseConsent(document);

  return undefined;
}

function previousApprovedVersion(document: UnknownRecord): unknown {
  return document.approvedContentVersion;
}

function currentDocument(
  draft: SanityDocument | null,
  published: SanityDocument | null,
): UnknownRecord | undefined {
  return asRecord(draft ?? published);
}

export const sealApprovalAction: DocumentActionComponent = (props) => {
  const { patch } = useDocumentOperation(props.id, props.type);
  const [sealing, setSealing] = useState(false);
  const [error, setError] = useState<string>();

  if (!isManagedApprovalType(props.type)) return null;
  const managedType = props.type;

  const document = currentDocument(props.draft, props.published);
  if (!document || document.lifecycle !== "review") {
    return null;
  }

  const readinessError = getReadinessError(managedType, document);

  const seal = async () => {
    setSealing(true);
    setError(undefined);

    try {
      const latestDocument = currentDocument(props.draft, props.published);
      if (!latestDocument)
        throw new Error("The current document snapshot is unavailable.");

      const latestReadinessError = getReadinessError(
        managedType,
        latestDocument,
      );
      if (latestReadinessError) throw new Error(latestReadinessError);

      const contentVersion = latestDocument.contentVersion;
      if (!isPositiveInteger(contentVersion))
        throw new Error("Content version is invalid.");

      const approvedContentFingerprint = await computeApprovalFingerprint(
        managedType,
        latestDocument,
      );
      const existingFingerprint =
        typeof latestDocument.approvedContentFingerprint === "string" &&
        /^[a-f0-9]{64}$/.test(latestDocument.approvedContentFingerprint)
          ? latestDocument.approvedContentFingerprint
          : undefined;

      if (
        existingFingerprint &&
        existingFingerprint !== approvedContentFingerprint
      ) {
        const approvedVersion = previousApprovedVersion(latestDocument);

        if (!isPositiveInteger(approvedVersion)) {
          throw new Error(
            "Cannot reseal changed reviewed content because the previous approved version is unavailable. Restore or migrate the approval record before sealing.",
          );
        }
        if (contentVersion <= approvedVersion) {
          throw new Error(
            `Reviewed content changed after version ${approvedVersion}. Increment Content version above ${approvedVersion}, repeat every version-bound approval, and seal again.`,
          );
        }
      }

      patch.execute([
        {
          set: {
            approvedContentFingerprint,
            approvedContentVersion: contentVersion,
          },
        },
      ]);
      props.onComplete();
    } catch (sealError) {
      console.error("Failed to seal the reviewed content snapshot", sealError);
      setError(
        sealError instanceof Error
          ? sealError.message
          : "Unknown sealing error.",
      );
    } finally {
      setSealing(false);
    }
  };

  return {
    label: sealing ? "Sealing reviewed snapshot..." : "Seal reviewed snapshot",
    title:
      error ??
      readinessError ??
      "Record a SHA-256 fingerprint for the reviewed fields and approval-critical consent covered by this review.",
    disabled: sealing || Boolean(patch.disabled) || Boolean(readinessError),
    onHandle: () => {
      void seal();
    },
  };
};
