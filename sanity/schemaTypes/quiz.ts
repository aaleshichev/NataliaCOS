import { defineArrayMember, defineField, defineType } from "sanity";

import { approvalFingerprintField } from "../approval/fingerprint";
import { approvalVersionField } from "../approval/versionedApproval";

const languageNeutralKeyPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const medusaHandlePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const primaryDestinations = ["service", "leadMagnet", "products"] as const;

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStableKey(value: unknown): value is string {
  return isNonEmptyString(value) && languageNeutralKeyPattern.test(value);
}

function hasLocalizedCopy(value: unknown): boolean {
  return (
    isRecord(value) && isNonEmptyString(value.he) && isNonEmptyString(value.ru)
  );
}

function hasReference(value: unknown): boolean {
  return isRecord(value) && isNonEmptyString(value._ref);
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function hasProductHandles(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (handle) => isNonEmptyString(handle) && medusaHandlePattern.test(handle),
    )
  );
}

function validateResultDestinations(value: unknown): true | string {
  if (!isRecord(value)) {
    return true;
  }

  const resultKey = recordKey(value) ?? "unnamed-result";
  const hasService = hasReference(value.service);
  const hasLeadMagnet = hasReference(value.leadMagnet);
  const hasProducts = hasProductHandles(value.productHandles);

  if (!hasService && !hasLeadMagnet && !hasProducts) {
    return `Result "${resultKey}" requires at least one safe destination: service, approved lead magnet, or product handles.`;
  }

  if (
    !primaryDestinations.includes(
      value.primaryDestination as (typeof primaryDestinations)[number],
    )
  ) {
    return `Result "${resultKey}" requires a primary destination.`;
  }

  if (value.primaryDestination === "service" && !hasService) {
    return `Result "${resultKey}" selects Service as primary but has no service reference.`;
  }
  if (value.primaryDestination === "leadMagnet" && !hasLeadMagnet) {
    return `Result "${resultKey}" selects Lead magnet as primary but has no lead-magnet reference.`;
  }
  if (value.primaryDestination === "products" && !hasProducts) {
    return `Result "${resultKey}" selects Products as primary but has no valid product handles.`;
  }

  return true;
}

function recordKey(value: unknown): string | undefined {
  return isRecord(value) && isStableKey(value.key) ? value.key : undefined;
}

function duplicateKeys(values: unknown[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const value of values) {
    const key = recordKey(value);
    if (!key) {
      continue;
    }

    if (seen.has(key)) {
      duplicates.add(key);
    }
    seen.add(key);
  }

  return [...duplicates];
}

function scoreMappings(value: unknown): UnknownRecord[] {
  if (!isRecord(value) || !Array.isArray(value.scores)) {
    return [];
  }

  return value.scores.filter(isRecord);
}

function questionOptions(value: unknown): UnknownRecord[] {
  if (!isRecord(value) || !Array.isArray(value.options)) {
    return [];
  }

  return value.options.filter(isRecord);
}

function resultKeysFromDocument(document: unknown): Set<string> {
  if (!isRecord(document) || !Array.isArray(document.results)) {
    return new Set();
  }

  return new Set(document.results.map(recordKey).filter(isNonEmptyString));
}

function validateQuestions(value: unknown, document: unknown): true | string {
  if (!Array.isArray(value)) {
    return true;
  }

  const repeatedQuestions = duplicateKeys(value);
  if (repeatedQuestions.length > 0) {
    return `Question keys must be unique: ${repeatedQuestions.join(", ")}.`;
  }

  const resultKeys = resultKeysFromDocument(document);

  for (const question of value) {
    const questionKey = recordKey(question) ?? "unnamed-question";
    const options = questionOptions(question);
    const repeatedOptions = duplicateKeys(options);

    if (repeatedOptions.length > 0) {
      return `Option keys in "${questionKey}" must be unique: ${repeatedOptions.join(", ")}.`;
    }

    for (const option of options) {
      const optionKey = recordKey(option) ?? "unnamed-option";
      const mappings = scoreMappings(option);
      const mappedResultKeys = mappings
        .map((mapping) => mapping.resultKey)
        .filter(isNonEmptyString);
      const repeatedMappings = mappedResultKeys.filter(
        (key, index) => mappedResultKeys.indexOf(key) !== index,
      );

      if (repeatedMappings.length > 0) {
        return `Option "${questionKey}/${optionKey}" may score each result only once.`;
      }

      if (resultKeys.size > 0) {
        const unknownResultKey = mappedResultKeys.find(
          (key) => !resultKeys.has(key),
        );

        if (unknownResultKey) {
          return `Option "${questionKey}/${optionKey}" points to unknown result key "${unknownResultKey}".`;
        }
      }
    }
  }

  return true;
}

function mappedResultKeysFromDocument(document: unknown): Set<string> {
  if (!isRecord(document) || !Array.isArray(document.questions)) {
    return new Set();
  }

  const mappedKeys = document.questions.flatMap((question) =>
    questionOptions(question).flatMap((option) =>
      scoreMappings(option)
        .map((mapping) => mapping.resultKey)
        .filter(isNonEmptyString),
    ),
  );

  return new Set(mappedKeys);
}

function validateResults(value: unknown, document: unknown): true | string {
  if (!Array.isArray(value)) {
    return true;
  }

  const repeatedResults = duplicateKeys(value);
  if (repeatedResults.length > 0) {
    return `Result keys must be unique: ${repeatedResults.join(", ")}.`;
  }

  const priorities = value
    .filter(isRecord)
    .map((result) => result.priority)
    .filter(isPositiveInteger);
  if (priorities.length !== value.length) {
    return "Every result needs a positive integer tie-break priority.";
  }
  if (new Set(priorities).size !== priorities.length) {
    return "Result tie-break priorities must be unique; lower numbers win.";
  }

  for (const result of value) {
    const destinationError = validateResultDestinations(result);
    if (destinationError !== true) {
      return destinationError;
    }
  }

  const mappedResultKeys = mappedResultKeysFromDocument(document);
  if (mappedResultKeys.size === 0) {
    return true;
  }

  const unusedResultKeys = value
    .map(recordKey)
    .filter(isNonEmptyString)
    .filter((key) => !mappedResultKeys.has(key));

  return unusedResultKeys.length === 0
    ? true
    : `Every result needs at least one score mapping. Missing: ${unusedResultKeys.join(", ")}.`;
}

function isApprovalReadyQuestion(value: unknown): boolean {
  if (
    !isRecord(value) ||
    !recordKey(value) ||
    !hasLocalizedCopy(value.prompt)
  ) {
    return false;
  }

  const options = questionOptions(value);
  return (
    options.length >= 2 &&
    options.every(
      (option) =>
        Boolean(recordKey(option)) &&
        hasLocalizedCopy(option.label) &&
        scoreMappings(option).length > 0 &&
        scoreMappings(option).every(
          (mapping) =>
            isStableKey(mapping.resultKey) &&
            isPositiveInteger(mapping.score) &&
            mapping.score <= 100,
        ),
    )
  );
}

function isApprovalReadyResult(value: unknown): boolean {
  return (
    isRecord(value) &&
    Boolean(recordKey(value)) &&
    hasLocalizedCopy(value.title) &&
    hasLocalizedCopy(value.summary) &&
    isPositiveInteger(value.priority) &&
    validateResultDestinations(value) === true
  );
}

function validateApprovedState(
  lifecycle: unknown,
  document: unknown,
): true | string {
  if (lifecycle !== "approved") {
    return true;
  }

  if (!isRecord(document)) {
    return "Approved quizzes require a complete document.";
  }

  const missing: string[] = [];

  if (!isStableKey(document.quizKey)) {
    missing.push("a valid stable quiz key");
  }
  if (!hasLocalizedCopy(document.title)) {
    missing.push("Hebrew and Russian quiz title");
  }
  if (!hasLocalizedCopy(document.introduction)) {
    missing.push("Hebrew and Russian introduction");
  }

  if (document.ownerApproved !== true) {
    missing.push("owner approval");
  }
  if (document.contentApproved !== true) {
    missing.push("content approval");
  }
  if (document.privacyApproved !== true) {
    missing.push("privacy approval");
  }
  if (document.medicalWordingApproved !== true) {
    missing.push("professional medical wording approval");
  }
  if (document.legalApproved !== true) {
    missing.push("legal approval");
  }

  if (
    !isPositiveInteger(document.contentVersion) ||
    !isPositiveInteger(document.approvedContentVersion) ||
    document.contentVersion !== document.approvedContentVersion
  ) {
    missing.push("matching positive content and approved-content versions");
  }

  const questions = Array.isArray(document.questions) ? document.questions : [];
  if (
    questions.length < 5 ||
    questions.length > 7 ||
    !questions.every(isApprovalReadyQuestion) ||
    validateQuestions(questions, document) !== true
  ) {
    missing.push("5–7 complete bilingual single-choice questions");
  }

  const results = Array.isArray(document.results) ? document.results : [];
  const priorities = results
    .filter(isRecord)
    .map((result) => result.priority)
    .filter(isPositiveInteger);
  if (
    results.length < 2 ||
    !results.every(isApprovalReadyResult) ||
    priorities.length !== results.length ||
    new Set(priorities).size !== priorities.length ||
    validateResults(results, document) !== true
  ) {
    missing.push("at least two complete bilingual routed results");
  }

  if (!hasLocalizedCopy(document.disclaimer)) {
    missing.push("Hebrew and Russian disclaimer copy");
  }
  if (!hasLocalizedCopy(document.answerProcessingConsentCopy)) {
    missing.push("Hebrew and Russian consent copy");
  }

  return missing.length === 0
    ? true
    : `Cannot approve this quiz until these are complete: ${missing.join(", ")}.`;
}

function stableKeyField() {
  return defineField({
    name: "key",
    title: "Stable key",
    type: "string",
    description:
      "Language-neutral lowercase key. Treat it as an API identifier and do not change it after launch.",
    validation: (rule) =>
      rule.required().max(64).regex(languageNeutralKeyPattern, {
        name: "lowercase language-neutral key",
        invert: false,
      }),
  });
}

export const quiz = defineType({
  name: "quiz",
  title: "Skin guidance quiz",
  type: "document",
  description:
    "Editorial scoring configuration only. Questions are single-choice and non-diagnostic; this document never stores visitor answers, medical free text, or lead contact data. Studio filters and validation are editorial safeguards, not access control: every storefront read must independently require lifecycle=approved, matching content versions and readiness flags, then re-check referenced lead magnets as approved.",
  initialValue: {
    lifecycle: "draft",
    contentVersion: 1,
    ownerApproved: false,
    contentApproved: false,
    privacyApproved: false,
    medicalWordingApproved: false,
    legalApproved: false,
  },
  groups: [
    { name: "content", title: "Localized content" },
    { name: "scoring", title: "Questions and results" },
    { name: "governance", title: "Review and approvals" },
  ],
  fields: [
    defineField({
      name: "quizKey",
      title: "Quiz key",
      type: "string",
      group: "content",
      description:
        "Stable language-neutral identifier used by the storefront, for example skin-guidance.",
      validation: (rule) =>
        rule
          .required()
          .max(64)
          .regex(languageNeutralKeyPattern, {
            name: "lowercase language-neutral key",
            invert: false,
          })
          .custom(async (value, context) => {
            if (typeof value !== "string" || !context.document?._id) {
              return true;
            }

            const documentId = context.document._id.replace(/^drafts\./, "");
            const isUnique = await context
              .getClient({ apiVersion: "2026-07-16" })
              .fetch<boolean>(
                `!defined(*[
                  _type == "quiz" &&
                  quizKey == $quizKey &&
                  !(_id in [$draftId, $publishedId])
                ][0]._id)`,
                {
                  quizKey: value,
                  draftId: `drafts.${documentId}`,
                  publishedId: documentId,
                },
              );

            return isUnique || "Another quiz already uses this key.";
          }),
    }),
    defineField({
      name: "title",
      title: "Quiz title",
      type: "localizedString",
      group: "content",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "introduction",
      title: "Short introduction",
      type: "localizedText",
      group: "content",
      description:
        "Explain that the quiz offers general guidance and does not diagnose a skin condition.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "questions",
      title: "Single-choice questions",
      type: "array",
      group: "scoring",
      description:
        "Exactly 5–7 questions. Do not request diagnoses, health histories, contact details, or free-text medical information.",
      of: [
        defineArrayMember({
          name: "quizQuestion",
          title: "Question",
          type: "object",
          fields: [
            stableKeyField(),
            defineField({
              name: "prompt",
              title: "Question",
              type: "localizedString",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "options",
              title: "Answer options",
              type: "array",
              description:
                "Closed choices only. The storefront must not render a free-text answer control.",
              of: [
                defineArrayMember({
                  name: "quizOption",
                  title: "Option",
                  type: "object",
                  fields: [
                    stableKeyField(),
                    defineField({
                      name: "label",
                      title: "Option label",
                      type: "localizedString",
                      validation: (rule) => rule.required(),
                    }),
                    defineField({
                      name: "scores",
                      title: "Result scores",
                      type: "array",
                      description:
                        "Map this option to one or more stable result keys. Omit a result instead of assigning zero.",
                      of: [
                        defineArrayMember({
                          name: "resultScore",
                          title: "Result score",
                          type: "object",
                          fields: [
                            defineField({
                              name: "resultKey",
                              title: "Result key",
                              type: "string",
                              validation: (rule) =>
                                rule
                                  .required()
                                  .max(64)
                                  .regex(languageNeutralKeyPattern, {
                                    name: "lowercase language-neutral key",
                                    invert: false,
                                  }),
                            }),
                            defineField({
                              name: "score",
                              title: "Score",
                              type: "number",
                              validation: (rule) =>
                                rule.required().integer().min(1).max(100),
                            }),
                          ],
                          preview: {
                            select: {
                              resultKey: "resultKey",
                              score: "score",
                            },
                            prepare: ({ resultKey, score }) => ({
                              title: resultKey || "Missing result key",
                              subtitle:
                                typeof score === "number"
                                  ? `+${score} points`
                                  : "Missing score",
                            }),
                          },
                        }),
                      ],
                      validation: (rule) => rule.required().min(1).max(8),
                    }),
                  ],
                  preview: {
                    select: {
                      title: "label.he",
                      russianTitle: "label.ru",
                      key: "key",
                    },
                    prepare: ({ title, russianTitle, key }) => ({
                      title: title || russianTitle || "Untitled option",
                      subtitle: key || "Missing stable key",
                    }),
                  },
                }),
              ],
              validation: (rule) => rule.required().min(2).max(8),
            }),
          ],
          preview: {
            select: {
              title: "prompt.he",
              russianTitle: "prompt.ru",
              key: "key",
              options: "options",
            },
            prepare: ({ title, russianTitle, key, options }) => ({
              title: title || russianTitle || "Untitled question",
              subtitle: `${key || "missing-key"} · ${Array.isArray(options) ? options.length : 0} options`,
            }),
          },
        }),
      ],
      validation: (rule) =>
        rule
          .required()
          .min(5)
          .max(7)
          .custom((value, context) =>
            validateQuestions(value, context.document),
          ),
    }),
    defineField({
      name: "results",
      title: "Result definitions",
      type: "array",
      group: "scoring",
      description:
        "Safe editorial destinations only: a Sanity service, an approved lead magnet, and/or Medusa product handles. At least one is required. Lower unique priority wins a score tie. Arbitrary URLs and medical prescriptions are intentionally unsupported.",
      of: [
        defineArrayMember({
          name: "quizResult",
          title: "Result",
          type: "object",
          fields: [
            stableKeyField(),
            defineField({
              name: "priority",
              title: "Tie-break priority",
              type: "number",
              description:
                "Required stable integer. When result scores tie, the result with the lower unique priority number wins.",
              validation: (rule) => rule.required().integer().min(1).max(100),
            }),
            defineField({
              name: "title",
              title: "Result title",
              type: "localizedString",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "summary",
              title: "Non-diagnostic summary",
              type: "localizedText",
              description:
                "General, cautious guidance only. Do not diagnose, prescribe, or promise a treatment outcome.",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "primaryDestination",
              title: "Primary destination",
              type: "string",
              description:
                "Select which configured safe destination becomes the main result action. No arbitrary URL destination is supported.",
              options: {
                layout: "radio",
                list: [
                  { title: "Service", value: "service" },
                  { title: "Lead magnet", value: "leadMagnet" },
                  { title: "Products", value: "products" },
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "service",
              title: "Optional recommended service",
              type: "reference",
              to: [{ type: "service" }],
              options: { filter: 'lifecycle == "approved"' },
              description:
                "Safe service destination. Required only when Service is the selected primary destination and otherwise optional. The picker filter is UX only; runtime must require the dereferenced service's approved lifecycle, matching versions/fingerprint and every readiness flag.",
            }),
            defineField({
              name: "leadMagnet",
              title: "Optional lead magnet",
              type: "reference",
              to: [{ type: "leadMagnet" }],
              options: { filter: 'lifecycle == "approved"' },
              description:
                "Optional CMS reference. The picker filter is editorial convenience only, not security. An approved quiz is validated against the published target, and the storefront must still dereference and require lifecycle=approved on every read. Contact capture and delivery stay outside this document.",
              validation: (rule) =>
                rule.custom(async (value, context) => {
                  if (
                    context.document?.lifecycle !== "approved" ||
                    !isRecord(value) ||
                    !isNonEmptyString(value._ref)
                  ) {
                    return true;
                  }

                  const publishedId = value._ref.replace(/^drafts\./, "");
                  const isApproved = await context
                    .getClient({ apiVersion: "2026-07-16" })
                    .fetch<boolean>(
                      `defined(*[
                        _id == $publishedId &&
                        _type == "leadMagnet" &&
                        lifecycle == "approved"
                      ][0]._id)`,
                      { publishedId },
                    );

                  return (
                    isApproved ||
                    "Approved quiz results may reference only a published lead magnet whose lifecycle is approved."
                  );
                }),
            }),
            defineField({
              name: "productHandles",
              title: "Optional product handles",
              type: "array",
              description:
                "Optional stable Medusa handles. The storefront must resolve them against the current allowed commerce catalog and fail closed for missing, test-only, or unavailable products.",
              of: [
                defineArrayMember({
                  type: "string",
                  validation: (rule) =>
                    rule.required().regex(medusaHandlePattern, {
                      name: "lowercase Medusa handle",
                      invert: false,
                    }),
                }),
              ],
              validation: (rule) => rule.unique().max(6),
            }),
          ],
          preview: {
            select: {
              title: "title.he",
              russianTitle: "title.ru",
              key: "key",
              priority: "priority",
              primaryDestination: "primaryDestination",
              service: "service.name.he",
            },
            prepare: ({
              title,
              russianTitle,
              key,
              priority,
              primaryDestination,
              service,
            }) => ({
              title: title || russianTitle || "Untitled result",
              subtitle: [
                key,
                typeof priority === "number" ? `priority ${priority}` : null,
                primaryDestination,
                service,
              ]
                .filter(Boolean)
                .join(" · "),
            }),
          },
        }),
      ],
      validation: (rule) =>
        rule
          .required()
          .min(2)
          .max(8)
          .custom((value, context) => validateResults(value, context.document)),
    }),
    defineField({
      name: "disclaimer",
      title: "Quiz disclaimer",
      type: "localizedText",
      group: "governance",
      description:
        "Required before approval. State that the result is general guidance, not a diagnosis or substitute for professional assessment.",
    }),
    defineField({
      name: "answerProcessingConsentCopy",
      title: "Quiz-answer processing consent copy",
      type: "localizedText",
      group: "governance",
      description:
        "Required before approval. Explain the quiz-answer processing that the privacy reviewer approved; do not request or describe lead data here.",
    }),
    defineField({
      name: "contentVersion",
      title: "Content version",
      type: "number",
      group: "governance",
      description:
        "Start at 1. Increment this positive integer whenever questions, scoring, result copy, destinations, disclaimer, or consent copy changes; then move back to review and obtain every approval again.",
      validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({
      name: "approvedContentVersion",
      title: "Approved content version",
      type: "number",
      group: "governance",
      readOnly: true,
      description:
        "Enter the exact Content version reviewed by the owner, content, privacy, medical-wording, and legal approvers. Approved lifecycle requires equality.",
      validation: (rule) =>
        rule
          .integer()
          .min(1)
          .custom((value, context) => {
            if (context.document?.lifecycle !== "approved") {
              return true;
            }

            return isPositiveInteger(value) &&
              value === context.document?.contentVersion
              ? true
              : "Approved lifecycle requires this value to equal the current positive Content version.";
          }),
    }),
    approvalFingerprintField("governance"),
    defineField({
      name: "lifecycle",
      title: "Lifecycle status",
      type: "string",
      group: "governance",
      description:
        "Sanity publication and Studio validation are not access control. Move to Approved only after all five human review flags cover the matching content version. The storefront must repeat lifecycle, version, flag, and referenced-target checks at runtime.",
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
            validateApprovedState(lifecycle, context.document),
          ),
    }),
    defineField({
      name: "ownerApproved",
      title: "Owner approved",
      type: "boolean",
      group: "governance",
      description:
        "Set only after Natalya explicitly approves the current Content version, quiz concept, and destinations.",
      validation: (rule) => rule.required(),
    }),
    approvalVersionField({
      flagName: "ownerApproved",
      group: "governance",
      name: "ownerApprovalVersion",
      title: "Owner approval covers version",
    }),
    defineField({
      name: "contentApproved",
      title: "Content approved",
      type: "boolean",
      group: "governance",
      description:
        "Set only after every Hebrew and Russian question, option, result, and disclaimer in the current Content version is reviewed.",
      validation: (rule) => rule.required(),
    }),
    approvalVersionField({
      flagName: "contentApproved",
      group: "governance",
      name: "contentApprovalVersion",
      title: "Content approval covers version",
    }),
    defineField({
      name: "privacyApproved",
      title: "Privacy approved",
      type: "boolean",
      group: "governance",
      description:
        "Set only after the current Content version's consent language and no-lead-storage boundary are approved.",
      validation: (rule) => rule.required(),
    }),
    approvalVersionField({
      flagName: "privacyApproved",
      group: "governance",
      name: "privacyApprovalVersion",
      title: "Privacy approval covers version",
    }),
    defineField({
      name: "medicalWordingApproved",
      title: "Professional medical wording approved",
      type: "boolean",
      group: "governance",
      description:
        "Set only after Natalya professionally reviews the current Content version for non-diagnostic wording, limitations, and claims.",
      validation: (rule) => rule.required(),
    }),
    approvalVersionField({
      flagName: "medicalWordingApproved",
      group: "governance",
      name: "medicalApprovalVersion",
      title: "Professional approval covers version",
    }),
    defineField({
      name: "legalApproved",
      title: "Legal publication approved",
      type: "boolean",
      group: "governance",
      description:
        "Set only after the current Content version's disclaimer, answer-processing consent, and publication flow receive legal approval.",
      validation: (rule) => rule.required(),
    }),
    approvalVersionField({
      flagName: "legalApproved",
      group: "governance",
      name: "legalApprovalVersion",
      title: "Legal approval covers version",
    }),
  ],
  preview: {
    select: {
      title: "title.he",
      russianTitle: "title.ru",
      quizKey: "quizKey",
      lifecycle: "lifecycle",
      contentVersion: "contentVersion",
      approvedContentVersion: "approvedContentVersion",
      questions: "questions",
    },
    prepare: ({
      title,
      russianTitle,
      quizKey,
      lifecycle,
      contentVersion,
      approvedContentVersion,
      questions,
    }) => ({
      title: title || russianTitle || "Untitled quiz",
      subtitle: [
        quizKey,
        lifecycle || "draft",
        `version ${contentVersion ?? "?"}/${approvedContentVersion ?? "not approved"}`,
        `${Array.isArray(questions) ? questions.length : 0} questions`,
      ]
        .filter(Boolean)
        .join(" · "),
    }),
  },
});
