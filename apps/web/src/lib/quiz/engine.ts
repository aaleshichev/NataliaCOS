import type {
  LocalizedQuizText,
  QuizAnswers,
  QuizDefinition,
  QuizDefinitionIssueCode,
  QuizDefinitionValidation,
  QuizDestination,
  QuizDestinationDecision,
  QuizDestinationGate,
  QuizEvaluation,
  QuizQuestion,
  QuizResult,
} from "./types.ts";

const stableKeyPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const productHandlePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const destinationStatuses = new Set(["available", "missing", "stale", "unavailable"]);

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasOnlyKeys(value: UnknownRecord, keys: readonly string[]): boolean {
  const allowed = new Set(keys);
  return Object.keys(value).every((key) => allowed.has(key));
}

function isStableKey(value: unknown): value is string {
  return typeof value === "string" && value.length <= 64 && stableKeyPattern.test(value);
}

function isLocalizedText(value: unknown): value is LocalizedQuizText {
  if (!isRecord(value)) return false;

  return [value.he, value.ru].every(
    (copy) => typeof copy === "string" && copy.trim().length > 0 && copy.length <= 5_000,
  );
}

function issue(code: QuizDefinitionIssueCode, path: string): QuizDefinitionValidation {
  return { valid: false, issue: { code, path } };
}

function duplicate(values: readonly string[]): boolean {
  return new Set(values).size !== values.length;
}

function validateDestination(value: unknown, path: string): QuizDefinitionValidation {
  if (!isRecord(value)) return issue("invalid-destination", path);

  if (value.kind === "service") {
    return hasOnlyKeys(value, ["kind", "serviceKey"]) && isStableKey(value.serviceKey)
      ? { valid: true }
      : issue("invalid-destination", path);
  }

  if (value.kind === "lead-magnet") {
    return hasOnlyKeys(value, ["kind", "leadMagnetKey"]) && isStableKey(value.leadMagnetKey)
      ? { valid: true }
      : issue("invalid-destination", path);
  }

  if (value.kind === "products") {
    const handles = value.productHandles;
    return hasOnlyKeys(value, ["kind", "productHandles"]) &&
      Array.isArray(handles) &&
      handles.length >= 1 &&
      handles.length <= 6 &&
      handles.every(
        (handle) =>
          typeof handle === "string" && handle.length <= 160 && productHandlePattern.test(handle),
      ) &&
      !duplicate(handles)
      ? { valid: true }
      : issue("invalid-destination", path);
  }

  return issue("invalid-destination", path);
}

function validateResults(value: unknown): QuizDefinitionValidation {
  if (!Array.isArray(value) || value.length < 2 || value.length > 8) {
    return issue("invalid-result-count", "results");
  }

  const resultKeys: string[] = [];
  const priorities: number[] = [];

  for (const [resultIndex, candidate] of value.entries()) {
    const path = `results[${resultIndex}]`;
    if (!isRecord(candidate) || !isStableKey(candidate.key)) {
      return issue("invalid-result-key", `${path}.key`);
    }
    resultKeys.push(candidate.key);

    if (
      typeof candidate.priority !== "number" ||
      !Number.isInteger(candidate.priority) ||
      candidate.priority < 1 ||
      candidate.priority > 100
    ) {
      return issue("invalid-result-priority", `${path}.priority`);
    }
    priorities.push(candidate.priority);

    if (!isLocalizedText(candidate.title) || !isLocalizedText(candidate.summary)) {
      return issue("invalid-localized-copy", path);
    }

    const destinationValidation = validateDestination(candidate.destination, `${path}.destination`);
    if (!destinationValidation.valid) return destinationValidation;
  }

  if (duplicate(resultKeys)) return issue("duplicate-result-key", "results");
  if (duplicate(priorities.map(String))) {
    return issue("duplicate-result-priority", "results");
  }

  return { valid: true };
}

function validateQuestions(
  value: unknown,
  resultKeys: ReadonlySet<string>,
): QuizDefinitionValidation {
  if (!Array.isArray(value) || value.length < 5 || value.length > 7) {
    return issue("invalid-question-count", "questions");
  }

  const questionKeys: string[] = [];

  for (const [questionIndex, candidate] of value.entries()) {
    const path = `questions[${questionIndex}]`;
    if (!isRecord(candidate) || !isStableKey(candidate.key)) {
      return issue("invalid-question-key", `${path}.key`);
    }
    questionKeys.push(candidate.key);

    if (!isLocalizedText(candidate.prompt)) {
      return issue("invalid-localized-copy", `${path}.prompt`);
    }
    if (
      !Array.isArray(candidate.options) ||
      candidate.options.length < 2 ||
      candidate.options.length > 8
    ) {
      return issue("invalid-option-count", `${path}.options`);
    }

    const optionKeys: string[] = [];
    for (const [optionIndex, optionCandidate] of candidate.options.entries()) {
      const optionPath = `${path}.options[${optionIndex}]`;
      if (!isRecord(optionCandidate) || !isStableKey(optionCandidate.key)) {
        return issue("invalid-option-key", `${optionPath}.key`);
      }
      optionKeys.push(optionCandidate.key);

      if (!isLocalizedText(optionCandidate.label)) {
        return issue("invalid-localized-copy", `${optionPath}.label`);
      }
      if (!Array.isArray(optionCandidate.scores) || optionCandidate.scores.length < 1) {
        return issue("invalid-score", `${optionPath}.scores`);
      }

      const mappedKeys: string[] = [];
      for (const [scoreIndex, scoreCandidate] of optionCandidate.scores.entries()) {
        const scorePath = `${optionPath}.scores[${scoreIndex}]`;
        if (!isRecord(scoreCandidate) || !isStableKey(scoreCandidate.resultKey)) {
          return issue("unknown-result-key", `${scorePath}.resultKey`);
        }
        if (!resultKeys.has(scoreCandidate.resultKey)) {
          return issue("unknown-result-key", `${scorePath}.resultKey`);
        }
        mappedKeys.push(scoreCandidate.resultKey);

        if (
          typeof scoreCandidate.score !== "number" ||
          !Number.isInteger(scoreCandidate.score) ||
          scoreCandidate.score < 1 ||
          scoreCandidate.score > 100
        ) {
          return issue("invalid-score", `${scorePath}.score`);
        }
      }

      if (duplicate(mappedKeys)) {
        return issue("duplicate-score-mapping", `${optionPath}.scores`);
      }
    }

    if (duplicate(optionKeys)) return issue("duplicate-option-key", `${path}.options`);
  }

  return duplicate(questionKeys) ? issue("duplicate-question-key", "questions") : { valid: true };
}

function mappedResultKeys(questions: readonly QuizQuestion[]): Set<string> {
  return new Set(
    questions.flatMap((question) =>
      question.options.flatMap((option) => option.scores.map((mapping) => mapping.resultKey)),
    ),
  );
}

export function validateQuizDefinition(value: unknown): QuizDefinitionValidation {
  if (!isRecord(value)) return issue("invalid-quiz", "quiz");
  if (value.mode !== "test" && value.mode !== "live") return issue("invalid-mode", "mode");
  if (!isStableKey(value.quizKey)) return issue("invalid-quiz-key", "quizKey");
  if (
    !isLocalizedText(value.title) ||
    !isLocalizedText(value.introduction) ||
    !isLocalizedText(value.disclaimer) ||
    !isLocalizedText(value.answerProcessingConsentCopy)
  ) {
    return issue("invalid-localized-copy", "quiz");
  }
  if (value.mode === "test" && !isLocalizedText(value.testLabel)) {
    return issue("missing-test-label", "testLabel");
  }

  const resultsValidation = validateResults(value.results);
  if (!resultsValidation.valid) return resultsValidation;

  const results = value.results as readonly QuizResult[];
  const resultKeys = new Set(results.map((result) => result.key));
  const questionsValidation = validateQuestions(value.questions, resultKeys);
  if (!questionsValidation.valid) return questionsValidation;

  const questions = value.questions as readonly QuizQuestion[];
  const mappedKeys = mappedResultKeys(questions);
  const unmappedResultIndex = results.findIndex((result) => !mappedKeys.has(result.key));
  return unmappedResultIndex === -1
    ? { valid: true }
    : issue("unmapped-result", `results[${unmappedResultIndex}]`);
}

function validateAnswers(
  quiz: QuizDefinition,
  value: unknown,
):
  | Readonly<{ valid: true; answers: QuizAnswers }>
  | Readonly<{
      valid: false;
      reason: "invalid-answers" | "incomplete-answers" | "unknown-question" | "unknown-option";
    }> {
  if (!isRecord(value)) return { valid: false, reason: "invalid-answers" };

  const questionByKey = new Map(quiz.questions.map((question) => [question.key, question]));
  const entries = Object.entries(value);

  for (const [questionKey, optionKey] of entries) {
    const question = questionByKey.get(questionKey);
    if (!question) return { valid: false, reason: "unknown-question" };
    if (typeof optionKey !== "string") return { valid: false, reason: "invalid-answers" };
    if (!question.options.some((option) => option.key === optionKey)) {
      return { valid: false, reason: "unknown-option" };
    }
  }

  if (entries.length !== quiz.questions.length) {
    return { valid: false, reason: "incomplete-answers" };
  }

  return { valid: true, answers: value as QuizAnswers };
}

function destinationDecision(
  gate: QuizDestinationGate,
  destination: QuizDestination,
): QuizDestinationDecision {
  try {
    const decision = gate(destination);
    return isRecord(decision) && destinationStatuses.has(decision.status as string)
      ? (decision as QuizDestinationDecision)
      : { status: "unavailable" };
  } catch {
    return { status: "unavailable" };
  }
}

/**
 * Scores a complete answer set without mutating, persisting, logging or
 * returning it. Every definition and destination is re-validated fail-closed.
 */
export function evaluateQuiz(
  definition: unknown,
  answers: unknown,
  destinationGate: QuizDestinationGate,
): QuizEvaluation {
  const definitionValidation = validateQuizDefinition(definition);
  if (!definitionValidation.valid) {
    return {
      ok: false,
      reason: "invalid-definition",
      issue: definitionValidation.issue,
    };
  }

  const quiz = definition as QuizDefinition;
  const answerValidation = validateAnswers(quiz, answers);
  if (!answerValidation.valid) {
    return { ok: false, reason: answerValidation.reason };
  }

  const scores = new Map(quiz.results.map((result) => [result.key, 0]));
  const optionsByQuestion = new Map(
    quiz.questions.map((question) => [
      question.key,
      new Map(question.options.map((option) => [option.key, option])),
    ]),
  );

  for (const question of quiz.questions) {
    const optionKey = answerValidation.answers[question.key];
    const option = optionKey ? optionsByQuestion.get(question.key)?.get(optionKey) : undefined;
    if (!option) return { ok: false, reason: "unknown-option" };

    for (const mapping of option.scores) {
      const previousScore = scores.get(mapping.resultKey);
      if (previousScore === undefined) {
        return {
          ok: false,
          reason: "invalid-definition",
          issue: { code: "unknown-result-key", path: "questions[].options[].scores[]" },
        };
      }
      scores.set(mapping.resultKey, previousScore + mapping.score);
    }
  }

  const winner = [...quiz.results].sort((left, right) => {
    const scoreDifference = (scores.get(right.key) ?? 0) - (scores.get(left.key) ?? 0);
    return scoreDifference || left.priority - right.priority;
  })[0];

  if (!winner) {
    return {
      ok: false,
      reason: "invalid-definition",
      issue: { code: "invalid-result-count", path: "results" },
    };
  }

  const decision = destinationDecision(destinationGate, winner.destination);
  if (decision.status !== "available") {
    return { ok: false, reason: "destination-unavailable", status: decision.status };
  }

  return { ok: true, result: winner };
}
