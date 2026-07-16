import assert from "node:assert/strict";
import test from "node:test";

import { evaluateQuiz, validateQuizDefinition } from "./engine.ts";
import { TEST_QUIZ_FIXTURE } from "./test-fixture.ts";
import type { QuizDefinition, QuizDestinationGate } from "./types.ts";

const availableDestination: QuizDestinationGate = () => ({ status: "available" });

function answerEveryQuestion(optionKey: string) {
  return Object.fromEntries(
    TEST_QUIZ_FIXTURE.questions.map((question) => [question.key, optionKey]),
  );
}

function cloneFixture(): QuizDefinition {
  return structuredClone(TEST_QUIZ_FIXTURE) as QuizDefinition;
}

test("the bilingual fixture is visibly TEST-only and has five closed questions", () => {
  assert.deepEqual(validateQuizDefinition(TEST_QUIZ_FIXTURE), { valid: true });
  assert.equal(TEST_QUIZ_FIXTURE.questions.length, 5);
  assert.match(TEST_QUIZ_FIXTURE.testLabel.he, /TEST/);
  assert.match(TEST_QUIZ_FIXTURE.testLabel.ru, /ТЕСТ/);
  assert.equal(
    TEST_QUIZ_FIXTURE.questions.every((question) => question.options.length >= 2),
    true,
  );
});

test("positive mappings accumulate deterministically", () => {
  const evaluation = evaluateQuiz(
    TEST_QUIZ_FIXTURE,
    answerEveryQuestion("test-b"),
    availableDestination,
  );

  assert.equal(evaluation.ok, true);
  if (evaluation.ok) assert.equal(evaluation.result.key, "test-path-b");
});

test("the lower unique priority wins an equal score", () => {
  const evaluation = evaluateQuiz(
    TEST_QUIZ_FIXTURE,
    answerEveryQuestion("test-neutral"),
    availableDestination,
  );

  assert.equal(evaluation.ok, true);
  if (evaluation.ok) assert.equal(evaluation.result.key, "test-path-a");
});

test("incomplete answers fail closed", () => {
  const answers = answerEveryQuestion("test-a");
  const firstQuestion = TEST_QUIZ_FIXTURE.questions[0];
  assert.ok(firstQuestion);
  delete answers[firstQuestion.key];

  assert.deepEqual(evaluateQuiz(TEST_QUIZ_FIXTURE, answers, availableDestination), {
    ok: false,
    reason: "incomplete-answers",
  });
});

test("unknown question and option keys fail closed without echoing the answer", () => {
  const unknownQuestion = {
    ...answerEveryQuestion("test-a"),
    "unknown-question": "private-answer",
  };
  assert.deepEqual(evaluateQuiz(TEST_QUIZ_FIXTURE, unknownQuestion, availableDestination), {
    ok: false,
    reason: "unknown-question",
  });

  const unknownOption = answerEveryQuestion("test-a");
  const firstQuestion = TEST_QUIZ_FIXTURE.questions[0];
  assert.ok(firstQuestion);
  unknownOption[firstQuestion.key] = "private-answer";
  assert.deepEqual(evaluateQuiz(TEST_QUIZ_FIXTURE, unknownOption, availableDestination), {
    ok: false,
    reason: "unknown-option",
  });
});

test("unknown result mappings and non-positive scores invalidate the definition", () => {
  const unknownResult = cloneFixture();
  const firstUnknownOption = unknownResult.questions[0]?.options[0];
  assert.ok(firstUnknownOption);
  (firstUnknownOption.scores as { resultKey: string; score: number }[])[0] = {
    resultKey: "missing-result",
    score: 1,
  };
  const unknownEvaluation = evaluateQuiz(
    unknownResult,
    answerEveryQuestion("test-a"),
    availableDestination,
  );
  assert.equal(unknownEvaluation.ok, false);
  if (!unknownEvaluation.ok && unknownEvaluation.reason === "invalid-definition") {
    assert.equal(unknownEvaluation.issue.code, "unknown-result-key");
  } else {
    assert.fail("Expected an unknown-result-key definition error");
  }

  const nonPositive = cloneFixture();
  const firstInvalidOption = nonPositive.questions[0]?.options[0];
  assert.ok(firstInvalidOption);
  (firstInvalidOption.scores as { resultKey: string; score: number }[])[0] = {
    resultKey: "test-path-a",
    score: 0,
  };
  const scoreEvaluation = evaluateQuiz(
    nonPositive,
    answerEveryQuestion("test-a"),
    availableDestination,
  );
  assert.equal(scoreEvaluation.ok, false);
  if (!scoreEvaluation.ok && scoreEvaluation.reason === "invalid-definition") {
    assert.equal(scoreEvaluation.issue.code, "invalid-score");
  } else {
    assert.fail("Expected an invalid-score definition error");
  }
});

test("arbitrary URL fields make a destination invalid", () => {
  const quiz = cloneFixture();
  const firstResult = quiz.results[0];
  assert.ok(firstResult);
  (firstResult as { destination: unknown }).destination = {
    kind: "service",
    serviceKey: "test-service-placeholder",
    href: "https://example.invalid/unsafe",
  };

  const evaluation = evaluateQuiz(quiz, answerEveryQuestion("test-a"), availableDestination);
  assert.equal(evaluation.ok, false);
  if (!evaluation.ok && evaluation.reason === "invalid-definition") {
    assert.equal(evaluation.issue.code, "invalid-destination");
  } else {
    assert.fail("Expected an invalid-destination definition error");
  }
});

for (const status of ["missing", "stale"] as const) {
  test(`${status} winning destinations fail closed`, () => {
    const evaluation = evaluateQuiz(TEST_QUIZ_FIXTURE, answerEveryQuestion("test-a"), () => ({
      status,
    }));

    assert.deepEqual(evaluation, {
      ok: false,
      reason: "destination-unavailable",
      status,
    });
  });
}

test("the returned value neither persists nor serializes the full answer set", () => {
  const answers = answerEveryQuestion("test-b");
  const before = structuredClone(answers);
  const evaluation = evaluateQuiz(TEST_QUIZ_FIXTURE, answers, availableDestination);

  assert.deepEqual(answers, before);
  assert.equal(evaluation.ok, true);
  assert.equal("answers" in evaluation, false);
  assert.equal("scores" in evaluation, false);
  assert.equal(JSON.stringify(evaluation).includes('"test-b"'), false);
});
