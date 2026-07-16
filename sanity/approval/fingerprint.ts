import { defineField } from "sanity";

import {
  computeApprovalFingerprint,
  isManagedApprovalType,
} from "./fingerprintCore";

export {
  computeApprovalFingerprint,
  isManagedApprovalType,
  managedApprovalTypes,
  type ManagedApprovalType,
} from "./fingerprintCore";

export function approvalFingerprintField(group?: string) {
  return defineField({
    name: "approvedContentFingerprint",
    title: "Approved content fingerprint",
    type: "string",
    group,
    readOnly: true,
    description:
      "SHA-256 seal of the allowlisted reviewed fields, including approval-critical case consent. Use the document action after human review; never enter or copy this value manually.",
    validation: (rule) =>
      rule.custom(async (value, context) => {
        if (context.document?.lifecycle !== "approved") return true;
        if (!isManagedApprovalType(context.document._type)) {
          return "This document type is not configured for an approval fingerprint.";
        }
        if (typeof value !== "string" || !/^[a-f0-9]{64}$/.test(value)) {
          return "Approved lifecycle requires a sealed 64-character SHA-256 fingerprint.";
        }

        const expected = await computeApprovalFingerprint(
          context.document._type,
          context.document,
        );
        return value === expected
          ? true
          : "Reviewed content or approval-critical consent changed after review. Move the document back to Review and seal a new snapshot.";
      }),
  });
}
