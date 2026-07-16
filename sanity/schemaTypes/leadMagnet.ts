import { defineArrayMember, defineField, defineType } from "sanity";

import { approvalFingerprintField } from "../approval/fingerprint";
import { approvalVersionField } from "../approval/versionedApproval";

type UnknownRecord = Record<string, unknown>;

const deliveryChannels = ["email", "whatsapp", "both"] as const;
const sha256Pattern = /^[a-f0-9]{64}$/;
const privateStorageKeyPattern = /^asset_[A-Za-z0-9_-]{24,128}$/;
const unsafePathCharacterPattern =
  /[\u0000-\u001f\u007f-\u009f\u2028\u2029\\]/u;

function asRecord(value: unknown): UnknownRecord | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as UnknownRecord)
    : undefined;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function hasLocalizedCopy(value: unknown): boolean {
  const localized = asRecord(value);
  return Boolean(
    localized &&
    isNonEmptyString(localized.he) &&
    isNonEmptyString(localized.ru),
  );
}

function hasLocalizedSlug(value: unknown): boolean {
  const localized = asRecord(value);
  const hebrew = asRecord(localized?.he);
  const russian = asRecord(localized?.ru);

  return Boolean(
    isNonEmptyString(hebrew?.current) && isNonEmptyString(russian?.current),
  );
}

function getAssetReference(value: unknown): string | undefined {
  const asset = asRecord(asRecord(value)?.asset);
  return isNonEmptyString(asset?._ref) ? asset._ref : undefined;
}

function hasAssetReference(value: unknown): boolean {
  return Boolean(getAssetReference(value));
}

function validatePrivateStorageKey(value: unknown): true | string {
  if (!isNonEmptyString(value)) {
    return "Enter the opaque key used by the approved private storage adapter.";
  }

  if (
    value !== value.trim() ||
    !privateStorageKeyPattern.test(value) ||
    unsafePathCharacterPattern.test(value) ||
    value.startsWith("/") ||
    /^[a-z][a-z0-9+.-]*:/i.test(value) ||
    value.includes("?") ||
    value.includes("#") ||
    value.includes("%")
  ) {
    return "Use a server-generated opaque key in the form asset_<24–128 base64url characters>; never enter a URL, path, contact detail, token or filename.";
  }

  return true;
}

function validatePdfFilename(value: unknown): true | string {
  if (!isNonEmptyString(value)) {
    return "Enter a safe download filename ending in .pdf.";
  }

  if (
    value !== value.trim() ||
    !value.toLowerCase().endsWith(".pdf") ||
    unsafePathCharacterPattern.test(value) ||
    /[<>:"/|?*]/u.test(value) ||
    value.includes("..")
  ) {
    return "Use a basename ending in .pdf with no path separators, control characters, reserved filename characters, leading/trailing whitespace, or '..'.";
  }

  return true;
}

function validateSha256(value: unknown): true | string {
  return typeof value === "string" && sha256Pattern.test(value)
    ? true
    : "Enter the lowercase 64-character hexadecimal SHA-256 digest.";
}

function getPdfSha256(value: unknown): string | undefined {
  const pdfAsset = asRecord(value);
  return typeof pdfAsset?.sha256 === "string" &&
    sha256Pattern.test(pdfAsset.sha256)
    ? pdfAsset.sha256
    : undefined;
}

function hasCompletePrivatePdfDescriptor(value: unknown): boolean {
  const pdfAsset = asRecord(value);
  return Boolean(
    pdfAsset &&
    validatePrivateStorageKey(pdfAsset.storageKey) === true &&
    validatePdfFilename(pdfAsset.filename) === true &&
    pdfAsset.mimeType === "application/pdf" &&
    getPdfSha256(pdfAsset) &&
    typeof pdfAsset.sizeBytes === "number" &&
    Number.isInteger(pdfAsset.sizeBytes) &&
    pdfAsset.sizeBytes > 0,
  );
}

function validateMessageKey(value: unknown): true | string {
  if (!isNonEmptyString(value)) {
    return "Every welcome message needs a stable message key.";
  }

  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
    ? true
    : "Use lowercase letters, numbers, and single hyphens only (for example: welcome-1).";
}

function validateCtaDestination(value: unknown): true | string {
  if (!isNonEmptyString(value)) {
    return "Enter a site-relative path beginning with a single slash.";
  }

  if (unsafePathCharacterPattern.test(value)) {
    return "CTA paths cannot contain backslashes or control characters.";
  }

  return value.startsWith("/") && !value.startsWith("//")
    ? true
    : "CTA destinations must be strict site-relative paths beginning with one slash; external and protocol-relative URLs are not allowed.";
}

function validateWelcomeSequenceStructure(value: unknown): true | string {
  if (!Array.isArray(value)) {
    return true;
  }

  const keys: string[] = [];
  const orders: number[] = [];
  const delaysByOrder: Array<{ delay: number; order: number }> = [];

  for (const rawMessage of value) {
    const message = asRecord(rawMessage);
    if (!message) {
      return "Every welcome-sequence entry must be a message object.";
    }

    if (isNonEmptyString(message.messageKey)) {
      keys.push(message.messageKey);
    }

    if (typeof message.order === "number" && Number.isInteger(message.order)) {
      orders.push(message.order);

      if (
        typeof message.delayHours === "number" &&
        Number.isInteger(message.delayHours)
      ) {
        delaysByOrder.push({
          delay: message.delayHours,
          order: message.order,
        });
      }
    }
  }

  if (new Set(keys).size !== keys.length) {
    return "Welcome-message keys must be unique and stable.";
  }

  if (new Set(orders).size !== orders.length) {
    return "Welcome-message order values must be unique.";
  }

  const expectedOrders = value.map((_, index) => index + 1);
  const sortedOrders = [...orders].sort((left, right) => left - right);
  if (
    sortedOrders.length === value.length &&
    sortedOrders.some((order, index) => order !== expectedOrders[index])
  ) {
    return "Welcome-message order must be consecutive, starting at 1.";
  }

  const sortedDelays = delaysByOrder.sort(
    (left, right) => left.order - right.order,
  );
  if (
    sortedDelays.length === value.length &&
    sortedDelays.some(
      ({ delay }, index) => index > 0 && delay < sortedDelays[index - 1]!.delay,
    )
  ) {
    return "Delay hours are measured from signup and must not decrease as message order increases.";
  }

  return true;
}

function validateApprovedLeadMagnet(documentValue: unknown): true | string {
  const document = asRecord(documentValue);
  if (!document || document.lifecycle !== "approved") {
    return true;
  }

  const missing: string[] = [];
  const deliveryChannel = document.deliveryChannel;
  const sendsEmail = deliveryChannel === "email" || deliveryChannel === "both";

  if (!hasLocalizedCopy(document.title)) {
    missing.push("Hebrew and Russian public titles");
  }
  if (!hasLocalizedCopy(document.description)) {
    missing.push("Hebrew and Russian descriptions");
  }
  if (!hasLocalizedSlug(document.slug)) {
    missing.push("Hebrew and Russian slugs");
  }
  const pdfSha256 = getPdfSha256(document.pdfAsset);
  if (!hasCompletePrivatePdfDescriptor(document.pdfAsset)) {
    missing.push("a complete private PDF descriptor");
  }
  if (!isNonEmptyString(document.approvedPdfSha256)) {
    missing.push("the approved PDF SHA-256 digest");
  } else if (pdfSha256 && document.approvedPdfSha256 !== pdfSha256) {
    missing.push("an approved PDF digest matching the current private PDF");
  }

  const coverImage = asRecord(document.coverImage);
  if (
    coverImage &&
    hasAssetReference(coverImage) &&
    !hasLocalizedCopy(coverImage.alt)
  ) {
    missing.push("Hebrew and Russian cover-image alt text");
  }

  if (
    !deliveryChannels.includes(
      deliveryChannel as (typeof deliveryChannels)[number],
    )
  ) {
    missing.push("a delivery channel");
  }
  if (!hasLocalizedCopy(document.processingConsentCopy)) {
    missing.push("explicit Hebrew and Russian processing-consent copy");
  }

  if (!hasLocalizedCopy(document.marketingConsentCopy)) {
    missing.push(
      "bilingual copy for the separate optional marketing opt-in choice",
    );
  }

  const messages = Array.isArray(document.welcomeSequence)
    ? document.welcomeSequence
    : [];
  if (messages.length < 3 || messages.length > 4) {
    missing.push("a 3–4 message welcome sequence");
  } else {
    const sequenceError = validateWelcomeSequenceStructure(messages);
    if (sequenceError !== true) {
      missing.push(
        "valid unique keys, order, and delays for the welcome sequence",
      );
    }

    messages.forEach((rawMessage, index) => {
      const message = asRecord(rawMessage);
      const messageNumber = index + 1;

      if (!message || validateMessageKey(message.messageKey) !== true) {
        missing.push(`a stable key for welcome message ${messageNumber}`);
      }
      if (
        !message ||
        typeof message.order !== "number" ||
        !Number.isInteger(message.order) ||
        message.order < 1 ||
        message.order > 4
      ) {
        missing.push(`a valid order for welcome message ${messageNumber}`);
      }
      if (
        !message ||
        typeof message.delayHours !== "number" ||
        !Number.isInteger(message.delayHours) ||
        message.delayHours < 0
      ) {
        missing.push(`a valid delay for welcome message ${messageNumber}`);
      }
      if (!message || !hasLocalizedCopy(message.body)) {
        missing.push(`a bilingual body for welcome message ${messageNumber}`);
      }
      if (sendsEmail && (!message || !hasLocalizedCopy(message.subject))) {
        missing.push(
          `a bilingual email subject for welcome message ${messageNumber}`,
        );
      }

      const cta = asRecord(message?.cta);
      const ctaHref = asRecord(cta?.href);
      if (
        cta &&
        (!hasLocalizedCopy(cta.label) ||
          !hasLocalizedCopy(cta.href) ||
          validateCtaDestination(ctaHref?.he) !== true ||
          validateCtaDestination(ctaHref?.ru) !== true)
      ) {
        missing.push(
          `a complete bilingual site-relative CTA for welcome message ${messageNumber}`,
        );
      }
    });
  }

  if (document.ownerContentApproved !== true) {
    missing.push("owner content approval");
  }
  if (document.privacyApproved !== true) {
    missing.push("privacy approval");
  }
  if (document.deliverySetupApproved !== true) {
    missing.push("complete private delivery-setup approval");
  }

  const contentVersion = document.contentVersion;
  const approvedContentVersion = document.approvedContentVersion;
  if (
    typeof contentVersion !== "number" ||
    !Number.isInteger(contentVersion) ||
    contentVersion < 1
  ) {
    missing.push("a positive content version");
  }
  if (
    typeof approvedContentVersion !== "number" ||
    !Number.isInteger(approvedContentVersion) ||
    approvedContentVersion < 1
  ) {
    missing.push("a positive approved content version");
  } else if (approvedContentVersion !== contentVersion) {
    missing.push(
      "an approved content version matching the current content version",
    );
  }

  return missing.length === 0
    ? true
    : `Approved lead magnets require: ${[...new Set(missing)].join(", ")}.`;
}

export const leadMagnet = defineType({
  name: "leadMagnet",
  title: "Lead magnet",
  type: "document",
  description:
    "Content-only metadata for a downloadable guide and its welcome copy in the dedicated private Sanity dataset. PDF bytes and captured leads stay outside Sanity. Never store contacts, customer data, provider credentials, API keys, public storage URLs, or delivery logs here. Downloads must go through the approved server-side LeadStore/delivery flow using a signed, time-limited or securely proxied response.",
  initialValue: {
    lifecycle: "draft",
    contentVersion: 1,
    ownerContentApproved: false,
    privacyApproved: false,
    deliverySetupApproved: false,
  },
  groups: [
    { name: "content", title: "Public content" },
    { name: "asset", title: "Download asset" },
    { name: "consent", title: "Consent copy" },
    { name: "sequence", title: "Welcome sequence" },
    { name: "readiness", title: "Lifecycle and readiness" },
  ],
  fields: [
    defineField({
      name: "internalTitle",
      title: "Internal title",
      type: "string",
      group: "content",
      description:
        "Studio-only editorial label. It is never rendered publicly.",
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: "title",
      title: "Public title",
      type: "localizedString",
      group: "content",
      description: "The visitor-facing guide title in Hebrew and Russian.",
    }),
    defineField({
      name: "description",
      title: "Public description",
      type: "localizedText",
      group: "content",
      description:
        "Explain what the visitor will receive without fabricated urgency or medical guarantees.",
    }),
    defineField({
      name: "slug",
      title: "Public slug",
      type: "localizedSlug",
      group: "content",
      description:
        "Set stable route segments for Hebrew and Russian. Do not change them after launch without redirects.",
      validation: (rule) =>
        rule.required().custom(async (value, context) => {
          const localized = asRecord(value);
          const hebrew = asRecord(localized?.he);
          const russian = asRecord(localized?.ru);
          const slugs = [hebrew?.current, russian?.current].filter(
            isNonEmptyString,
          );

          if (slugs.length === 0 || !context.document?._id) {
            return true;
          }

          const documentId = context.document._id.replace(/^drafts\./, "");
          const isUnique = await context
            .getClient({ apiVersion: "2026-07-16" })
            .fetch<boolean>(
              `!defined(*[
                _type == "leadMagnet" &&
                !(_id in [$draftId, $publishedId]) &&
                (slug.he.current in $slugs || slug.ru.current in $slugs)
              ][0]._id)`,
              {
                slugs: [...new Set(slugs)],
                draftId: `drafts.${documentId}`,
                publishedId: documentId,
              },
            );

          return (
            isUnique || "Another lead magnet already uses one of these slugs."
          );
        }),
    }),
    defineField({
      name: "pdfAsset",
      title: "Private PDF descriptor",
      type: "object",
      group: "asset",
      description:
        "Metadata only. The PDF must live in the approved private storage, never in Sanity or at a public URL. The server resolves storageKey and returns a signed, time-limited or securely proxied download after the required consent flow.",
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({
          name: "storageKey",
          title: "Private storage key",
          type: "string",
          description:
            "Opaque provider-neutral key understood only by the server-side private storage adapter. Never enter a URL, token, bucket credential, or signed query string.",
          validation: (rule) =>
            rule.required().max(512).custom(validatePrivateStorageKey),
        }),
        defineField({
          name: "filename",
          title: "Safe download filename",
          type: "string",
          description:
            "Public download basename only; it must end in .pdf and contain no path components.",
          validation: (rule) =>
            rule.required().max(180).custom(validatePdfFilename),
        }),
        defineField({
          name: "mimeType",
          title: "MIME type",
          type: "string",
          initialValue: "application/pdf",
          options: {
            list: [
              { title: "PDF (application/pdf)", value: "application/pdf" },
            ],
          },
          validation: (rule) =>
            rule
              .required()
              .custom((value) =>
                value === "application/pdf"
                  ? true
                  : "The private asset MIME type must be exactly application/pdf.",
              ),
        }),
        defineField({
          name: "sha256",
          title: "SHA-256",
          type: "string",
          description:
            "Lowercase digest of the exact private PDF bytes. Recompute it whenever the file changes.",
          validation: (rule) => rule.required().custom(validateSha256),
        }),
        defineField({
          name: "sizeBytes",
          title: "File size (bytes)",
          type: "number",
          validation: (rule) => rule.required().integer().positive(),
        }),
      ],
      preview: {
        select: {
          title: "filename",
          sha256: "sha256",
          sizeBytes: "sizeBytes",
        },
        prepare: ({ title, sha256, sizeBytes }) => ({
          title: title || "Unconfigured private PDF",
          subtitle: [
            typeof sizeBytes === "number" ? `${sizeBytes} bytes` : undefined,
            typeof sha256 === "string"
              ? `sha256:${sha256.slice(0, 12)}…`
              : undefined,
          ]
            .filter(Boolean)
            .join(" · "),
        }),
      },
    }),
    defineField({
      name: "coverImage",
      title: "Optional cover image",
      type: "image",
      group: "asset",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alternative text",
          type: "localizedString",
          validation: (rule) => rule.required(),
        }),
      ],
    }),
    defineField({
      name: "deliveryChannel",
      title: "Delivery channel",
      type: "string",
      group: "consent",
      description:
        "Content-routing intent only. It neither selects a provider nor proves that private LeadStore, retention/deletion, signed delivery, and end-to-end testing are ready.",
      options: {
        layout: "radio",
        list: [
          { title: "Email", value: "email" },
          { title: "WhatsApp", value: "whatsapp" },
          { title: "Email and WhatsApp", value: "both" },
        ],
      },
    }),
    defineField({
      name: "processingConsentCopy",
      title: "Contact-processing consent copy",
      type: "localizedText",
      group: "consent",
      description:
        "Explicit, unticked consent text for collecting the contact and delivering the requested guide. Keep it separate from the user's optional marketing opt-in choice.",
    }),
    defineField({
      name: "marketingConsentCopy",
      title: "Optional marketing opt-in copy (required content)",
      type: "localizedText",
      group: "consent",
      description:
        "The visitor's marketing choice is always separate, optional, and unticked. Because this lead magnet defines a 3–4-message marketing welcome sequence, approved content must nevertheless supply the exact opt-in wording in both languages; no welcome marketing may be sent when the visitor declines.",
    }),
    defineField({
      name: "welcomeSequence",
      title: "Welcome sequence",
      type: "array",
      group: "sequence",
      description:
        "Three or four marketing message templates for visitors who separately opt in. Delay is the absolute number of hours after signup; delivery remains disabled until the complete private setup is approved and tested.",
      of: [
        defineArrayMember({
          name: "welcomeMessage",
          title: "Welcome message",
          type: "object",
          fields: [
            defineField({
              name: "messageKey",
              title: "Stable message key",
              type: "string",
              description:
                "Machine-readable editorial key. Keep it stable after an automation is configured.",
              validation: (rule) =>
                rule.required().max(80).custom(validateMessageKey),
            }),
            defineField({
              name: "order",
              title: "Sequence order",
              type: "number",
              validation: (rule) => rule.required().integer().min(1).max(4),
            }),
            defineField({
              name: "delayHours",
              title: "Hours after signup",
              type: "number",
              description:
                "Absolute delay from the original guide request, not from the previous message.",
              validation: (rule) => rule.required().integer().min(0).max(2160),
            }),
            defineField({
              name: "subject",
              title: "Email subject",
              type: "localizedString",
              description:
                "Required in both languages when Delivery channel includes Email; optional for WhatsApp-only delivery.",
            }),
            defineField({
              name: "body",
              title: "Message body",
              type: "localizedText",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "cta",
              title: "Optional call to action",
              type: "object",
              fields: [
                defineField({
                  name: "label",
                  title: "CTA label",
                  type: "localizedString",
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: "href",
                  title: "CTA destination",
                  type: "object",
                  fields: [
                    defineField({
                      name: "he",
                      title: "Hebrew destination",
                      type: "string",
                      validation: (rule) =>
                        rule.required().custom(validateCtaDestination),
                    }),
                    defineField({
                      name: "ru",
                      title: "Russian destination",
                      type: "string",
                      validation: (rule) =>
                        rule.required().custom(validateCtaDestination),
                    }),
                  ],
                  validation: (rule) => rule.required(),
                }),
              ],
              preview: {
                select: {
                  title: "label.he",
                  russianTitle: "label.ru",
                },
                prepare: ({ title, russianTitle }) => ({
                  title: title || russianTitle || "Untitled CTA",
                  subtitle: title && russianTitle ? russianTitle : undefined,
                }),
              },
            }),
          ],
          preview: {
            select: {
              messageKey: "messageKey",
              order: "order",
              delayHours: "delayHours",
              subject: "subject.he",
              body: "body.he",
            },
            prepare: ({ messageKey, order, delayHours, subject, body }) => ({
              title: `${order ?? "?"}. ${subject || body || messageKey || "Untitled message"}`,
              subtitle: [
                messageKey,
                typeof delayHours === "number"
                  ? `${delayHours}h after signup`
                  : undefined,
              ]
                .filter(Boolean)
                .join(" · "),
            }),
          },
        }),
      ],
      validation: (rule) =>
        rule.required().min(3).max(4).custom(validateWelcomeSequenceStructure),
    }),
    defineField({
      name: "contentVersion",
      title: "Current content version",
      type: "number",
      group: "readiness",
      description:
        "Increment this positive integer before changing the PDF descriptor, public or consent copy, delivery channel, welcome sequence, or CTA. A version change deliberately invalidates the previous approval.",
      validation: (rule) => rule.required().integer().positive(),
    }),
    defineField({
      name: "approvedContentVersion",
      title: "Approved content version",
      type: "number",
      group: "readiness",
      readOnly: true,
      description:
        "Set this to Current content version only after the owner and privacy reviewer approve that exact snapshot. Never update it merely to clear validation.",
      hidden: ({ document }) => document?.lifecycle === "draft",
      validation: (rule) => rule.integer().positive(),
    }),
    defineField({
      name: "approvedPdfSha256",
      title: "Approved PDF SHA-256 (technical)",
      type: "string",
      group: "readiness",
      description:
        "During review, copy the exact lowercase digest from Private PDF descriptor. Approval fails if the private PDF bytes later change. This is an integrity marker, never a URL or credential.",
      hidden: ({ document }) => document?.lifecycle === "draft",
      validation: (rule) =>
        rule.custom((value) =>
          value === undefined ? true : validateSha256(value),
        ),
    }),
    approvalFingerprintField("readiness"),
    defineField({
      name: "lifecycle",
      title: "Lifecycle",
      type: "string",
      group: "readiness",
      description:
        "Approval binds the reviewed content version and exact private PDF digest. Publishing a Sanity document alone does not approve privacy, storage, LeadStore, retention/deletion, or delivery.",
      options: {
        layout: "radio",
        list: [
          { title: "Draft", value: "draft" },
          { title: "Ready for review", value: "review" },
          { title: "Approved", value: "approved" },
        ],
      },
      validation: (rule) =>
        rule
          .required()
          .custom((lifecycle, context) =>
            lifecycle === "approved"
              ? validateApprovedLeadMagnet(context.document)
              : true,
          ),
    }),
    defineField({
      name: "ownerContentApproved",
      title: "Owner content approved",
      type: "boolean",
      group: "readiness",
      description:
        "Natalya has explicitly approved the exact contentVersion: guide descriptor, public copy, consent copy, welcome sequence, and CTAs.",
      initialValue: false,
    }),
    approvalVersionField({
      flagName: "ownerContentApproved",
      group: "readiness",
      name: "ownerApprovalVersion",
      title: "Owner approval covers version",
    }),
    defineField({
      name: "privacyApproved",
      title: "Privacy wording approved",
      type: "boolean",
      group: "readiness",
      description:
        "A human has approved the processing wording and the separate, optional-for-the-user marketing opt-in wording for this exact contentVersion.",
      initialValue: false,
    }),
    approvalVersionField({
      flagName: "privacyApproved",
      group: "readiness",
      name: "privacyApprovalVersion",
      title: "Privacy approval covers version",
    }),
    defineField({
      name: "deliverySetupApproved",
      title: "Private delivery setup approved",
      type: "boolean",
      group: "readiness",
      description:
        "Enable only after the owner has approved private PDF storage, the private LeadStore, retention/deletion policy, email/WhatsApp provider, and a tested server-side signed or securely proxied delivery flow. Store no provider names, URLs, credentials, tokens, contacts, or delivery logs here.",
      initialValue: false,
    }),
    approvalVersionField({
      flagName: "deliverySetupApproved",
      group: "readiness",
      name: "deliveryApprovalVersion",
      title: "Delivery approval covers version",
    }),
  ],
  preview: {
    select: {
      title: "internalTitle",
      publicTitle: "title.he",
      russianTitle: "title.ru",
      lifecycle: "lifecycle",
      deliveryChannel: "deliveryChannel",
      media: "coverImage",
    },
    prepare: ({
      title,
      publicTitle,
      russianTitle,
      lifecycle,
      deliveryChannel,
      media,
    }) => ({
      title: title || publicTitle || russianTitle || "Untitled lead magnet",
      subtitle: [lifecycle, deliveryChannel, russianTitle]
        .filter(Boolean)
        .join(" · "),
      media,
    }),
  },
});
