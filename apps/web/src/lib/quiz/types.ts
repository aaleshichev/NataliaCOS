export const quizLocales = ["he", "ru"] as const;

export type QuizLocale = (typeof quizLocales)[number];
export type LocalizedQuizText = Readonly<Record<QuizLocale, string>>;

export type QuizScoreMapping = Readonly<{
  resultKey: string;
  score: number;
}>;

export type QuizOption = Readonly<{
  key: string;
  label: LocalizedQuizText;
  scores: readonly QuizScoreMapping[];
}>;

export type QuizQuestion = Readonly<{
  key: string;
  prompt: LocalizedQuizText;
  options: readonly QuizOption[];
}>;

/**
 * Semantic destination tokens only. A repository/router may resolve these to
 * current approved internal routes after its own runtime gates. Arbitrary URLs
 * are intentionally not representable in the quiz domain.
 */
export type QuizDestination =
  | Readonly<{ kind: "service"; serviceKey: string }>
  | Readonly<{ kind: "lead-magnet"; leadMagnetKey: string }>
  | Readonly<{ kind: "products"; productHandles: readonly string[] }>;

export type ResolvedQuizDestination = Readonly<{
  /** The approved semantic destination this CTA resolves. */
  destination: QuizDestination;
  /** A localized, server-resolved label for the current locale. */
  label: string;
  /** A current internal route, already checked by the server repository. */
  href: string;
}>;

export type QuizResult = Readonly<{
  key: string;
  priority: number;
  title: LocalizedQuizText;
  summary: LocalizedQuizText;
  destination: QuizDestination;
}>;

export type QuizDefinition = Readonly<{
  mode: "test" | "live";
  quizKey: string;
  /** Required bilingual banner copy when mode is TEST. */
  testLabel?: LocalizedQuizText;
  title: LocalizedQuizText;
  introduction: LocalizedQuizText;
  disclaimer: LocalizedQuizText;
  answerProcessingConsentCopy: LocalizedQuizText;
  questions: readonly QuizQuestion[];
  results: readonly QuizResult[];
}>;

/** Full answer sets exist only as an in-memory argument to the pure engine. */
export type QuizAnswers = Readonly<Record<string, string>>;

export type QuizDefinitionIssueCode =
  | "invalid-quiz"
  | "invalid-mode"
  | "invalid-quiz-key"
  | "invalid-localized-copy"
  | "missing-test-label"
  | "invalid-question-count"
  | "invalid-question-key"
  | "duplicate-question-key"
  | "invalid-option-count"
  | "invalid-option-key"
  | "duplicate-option-key"
  | "invalid-score"
  | "duplicate-score-mapping"
  | "invalid-result-count"
  | "invalid-result-key"
  | "duplicate-result-key"
  | "invalid-result-priority"
  | "duplicate-result-priority"
  | "unknown-result-key"
  | "unmapped-result"
  | "invalid-destination";

export type QuizDefinitionIssue = Readonly<{
  code: QuizDefinitionIssueCode;
  path: string;
}>;

export type QuizDefinitionValidation =
  Readonly<{ valid: true }> | Readonly<{ valid: false; issue: QuizDefinitionIssue }>;

export type QuizDestinationStatus = "available" | "missing" | "stale" | "unavailable";

export type QuizDestinationDecision = Readonly<{
  status: QuizDestinationStatus;
}>;

export type QuizDestinationGate = (destination: QuizDestination) => QuizDestinationDecision;

export type QuizEvaluation =
  | Readonly<{ ok: true; result: QuizResult }>
  | Readonly<{
      ok: false;
      reason: "invalid-definition";
      issue: QuizDefinitionIssue;
    }>
  | Readonly<{
      ok: false;
      reason: "invalid-answers" | "incomplete-answers" | "unknown-question" | "unknown-option";
    }>
  | Readonly<{
      ok: false;
      reason: "destination-unavailable";
      status: Exclude<QuizDestinationStatus, "available">;
    }>;
