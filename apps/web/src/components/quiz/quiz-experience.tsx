"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { evaluateQuiz, validateQuizDefinition } from "@/lib/quiz/engine";
import type {
  QuizAnswers,
  QuizDefinition,
  QuizDestination,
  QuizEvaluation,
  QuizLocale,
  ResolvedQuizDestination,
} from "@/lib/quiz/types";

export type { ResolvedQuizDestination } from "@/lib/quiz/types";

export type QuizExperienceProps = Readonly<{
  definition: QuizDefinition;
  locale: QuizLocale;
  resolvedDestinations?: readonly ResolvedQuizDestination[];
}>;

type QuizUiCopy = Readonly<{
  back: string;
  disclaimerLabel: string;
  next: string;
  processingLabel: string;
  progress: (current: string, total: string) => string;
  restart: string;
  resultLabel: string;
  showResult: string;
  testPrefix: string;
  unavailableBody: string;
  unavailableTitle: string;
}>;

const UI_COPY: Readonly<Record<QuizLocale, QuizUiCopy>> = {
  he: {
    back: "חזרה",
    disclaimerLabel: "חשוב לדעת",
    next: "הבא",
    processingLabel: "איך משתמשים בתשובות",
    progress: (current, total) => `שאלה ${current} מתוך ${total}`,
    restart: "להתחיל מחדש",
    resultLabel: "הכיוון שלך",
    showResult: "להציג את הכיוון שלי",
    testPrefix: "תוכן לבדיקה בלבד",
    unavailableBody:
      "לא ניתן להציג כרגע כיוון מאושר וקישור בטוח. אפשר להתחיל מחדש ולנסות שוב מאוחר יותר.",
    unavailableTitle: "ההכוונה אינה זמינה כרגע",
  },
  ru: {
    back: "Назад",
    disclaimerLabel: "Важно знать",
    next: "Дальше",
    processingLabel: "Как используются ответы",
    progress: (current, total) => `Вопрос ${current} из ${total}`,
    restart: "Начать заново",
    resultLabel: "Ваш ориентир",
    showResult: "Показать мой ориентир",
    testPrefix: "только тестовый контент",
    unavailableBody:
      "Сейчас нельзя показать одобренный ориентир и безопасную ссылку. Можно начать заново и попробовать позже.",
    unavailableTitle: "Ориентир сейчас недоступен",
  },
};

function destinationsMatch(left: QuizDestination, right: QuizDestination): boolean {
  if (left.kind !== right.kind) {
    return false;
  }

  if (left.kind === "service" && right.kind === "service") {
    return left.serviceKey === right.serviceKey;
  }

  if (left.kind === "lead-magnet" && right.kind === "lead-magnet") {
    return left.leadMagnetKey === right.leadMagnetKey;
  }

  if (left.kind === "products" && right.kind === "products") {
    return (
      left.productHandles.length === right.productHandles.length &&
      left.productHandles.every((handle, index) => handle === right.productHandles[index])
    );
  }

  return false;
}

function isSafeLocalizedCta(candidate: ResolvedQuizDestination, locale: QuizLocale): boolean {
  if (!candidate.label.trim() || !candidate.href.startsWith(`/${locale}/`)) {
    return false;
  }

  if (candidate.href.includes("\\") || /[\r\n]/.test(candidate.href)) {
    return false;
  }

  try {
    const base = "https://quiz-route.invalid";
    const url = new URL(candidate.href, base);
    return url.origin === base && url.pathname.startsWith(`/${locale}/`);
  } catch {
    return false;
  }
}

function findResolvedDestination(
  destination: QuizDestination,
  locale: QuizLocale,
  candidates: readonly ResolvedQuizDestination[],
): ResolvedQuizDestination | undefined {
  return candidates.find(
    (candidate) =>
      isSafeLocalizedCta(candidate, locale) &&
      destinationsMatch(candidate.destination, destination),
  );
}

function QuizUnavailable({ locale }: { locale: QuizLocale }) {
  const copy = UI_COPY[locale];

  return (
    <section
      className="rounded-[2rem] border border-brand-turquoise/20 bg-brand-white p-6 text-start shadow-[0_1.5rem_5rem_rgba(31,51,49,0.08)] sm:p-8"
      data-quiz-state="unavailable"
      role="alert"
    >
      <h2 className="text-2xl font-semibold text-brand-ink">{copy.unavailableTitle}</h2>
      <p className="mt-3 max-w-2xl leading-7 text-brand-ink-muted">{copy.unavailableBody}</p>
    </section>
  );
}

function QuizFlow({ definition, locale, resolvedDestinations }: Required<QuizExperienceProps>) {
  const copy = UI_COPY[locale];
  const titleId = useId();
  const progressId = useId();
  const questionRef = useRef<HTMLLegendElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const shouldMoveQuestionFocus = useRef(false);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [evaluation, setEvaluation] = useState<QuizEvaluation | null>(null);

  const currentQuestion = definition.questions[currentIndex];
  const selectedOption = currentQuestion ? answers[currentQuestion.key] : undefined;
  const numberFormatter = new Intl.NumberFormat(locale === "he" ? "he-IL" : "ru-RU");
  const currentNumber = numberFormatter.format(currentIndex + 1);
  const totalNumber = numberFormatter.format(definition.questions.length);
  const progressCopy = copy.progress(currentNumber, totalNumber);
  const progressPercent = ((currentIndex + 1) / definition.questions.length) * 100;

  useEffect(() => {
    if (shouldMoveQuestionFocus.current && evaluation === null) {
      questionRef.current?.focus();
      shouldMoveQuestionFocus.current = false;
    }
  }, [currentIndex, evaluation]);

  useEffect(() => {
    if (evaluation !== null) {
      resultRef.current?.focus();
    }
  }, [evaluation]);

  const moveToQuestion = (nextIndex: number) => {
    shouldMoveQuestionFocus.current = true;
    setCurrentIndex(nextIndex);
  };

  const restart = () => {
    setAnswers({});
    setEvaluation(null);
    shouldMoveQuestionFocus.current = true;
    setCurrentIndex(0);
  };

  const showResult = () => {
    const nextEvaluation = evaluateQuiz(definition, answers, (destination) => ({
      status: findResolvedDestination(destination, locale, resolvedDestinations)
        ? "available"
        : "missing",
    }));

    setEvaluation(nextEvaluation);
  };

  const resolvedResultDestination =
    evaluation?.ok === true
      ? findResolvedDestination(evaluation.result.destination, locale, resolvedDestinations)
      : undefined;

  return (
    <section
      aria-labelledby={titleId}
      className="overflow-hidden rounded-[2rem] border border-brand-turquoise/20 bg-brand-white shadow-[0_1.5rem_5rem_rgba(31,51,49,0.08)]"
      data-quiz-mode={definition.mode}
      data-quiz-state={evaluation === null ? "questions" : evaluation.ok ? "result" : "unavailable"}
      dir={locale === "he" ? "rtl" : "ltr"}
    >
      <div className="bg-brand-pink/35 p-6 text-start sm:p-8">
        {definition.mode === "test" && definition.testLabel ? (
          <div
            className="mb-5 rounded-2xl border border-brand-turquoise-strong/35 bg-brand-white/85 p-4 text-sm leading-6 text-brand-ink"
            data-quiz-test-label
          >
            <strong className="me-2 font-bold text-brand-turquoise-strong" dir="ltr">
              TEST
            </strong>
            <span>
              — {copy.testPrefix}. {definition.testLabel[locale]}
            </span>
          </div>
        ) : null}

        <h1 className="text-heading text-brand-ink" id={titleId}>
          {definition.title[locale]}
        </h1>
        <p className="mt-4 max-w-3xl text-body-lg text-brand-ink-muted">
          {definition.introduction[locale]}
        </p>
      </div>

      <div className="grid gap-6 p-6 text-start sm:p-8">
        <div className="grid gap-3 rounded-2xl bg-brand-gray/80 p-4 text-sm leading-6 text-brand-ink-muted sm:grid-cols-2 sm:gap-5">
          <div>
            <h2 className="font-semibold text-brand-ink">{copy.disclaimerLabel}</h2>
            <p className="mt-1">{definition.disclaimer[locale]}</p>
          </div>
          <div>
            <h2 className="font-semibold text-brand-ink">{copy.processingLabel}</h2>
            <p className="mt-1">{definition.answerProcessingConsentCopy[locale]}</p>
          </div>
        </div>

        {evaluation === null && currentQuestion ? (
          <div className="grid gap-6">
            <div className="grid gap-2">
              <p className="text-sm font-semibold text-brand-turquoise-strong" id={progressId}>
                {progressCopy}
              </p>
              <div
                aria-labelledby={progressId}
                aria-valuemax={definition.questions.length}
                aria-valuemin={1}
                aria-valuenow={currentIndex + 1}
                className="h-2 overflow-hidden rounded-full bg-brand-gray"
                role="progressbar"
              >
                <span
                  className="block h-full rounded-full bg-brand-turquoise-strong transition-[width] duration-300 motion-reduce:transition-none"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <fieldset className="grid min-w-0 gap-4" data-quiz-question={currentQuestion.key}>
              <legend
                className="text-2xl leading-tight font-semibold text-brand-ink outline-none"
                ref={questionRef}
                tabIndex={-1}
              >
                {currentQuestion.prompt[locale]}
              </legend>

              <div className="grid gap-3">
                {currentQuestion.options.map((option) => (
                  <label className="group relative block cursor-pointer" key={option.key}>
                    <input
                      checked={selectedOption === option.key}
                      className="peer sr-only"
                      data-quiz-option={option.key}
                      name={`quiz-${currentQuestion.key}`}
                      onChange={() => {
                        setAnswers((previous) => ({
                          ...previous,
                          [currentQuestion.key]: option.key,
                        }));
                      }}
                      type="radio"
                      value={option.key}
                    />
                    <span className="flex min-h-14 items-center gap-3 rounded-2xl border border-brand-ink/15 bg-brand-white px-4 py-3 text-base font-medium text-brand-ink transition-colors group-hover:border-brand-turquoise-strong peer-checked:border-brand-turquoise-strong peer-checked:bg-brand-pink/55 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-brand-turquoise-strong">
                      <span
                        aria-hidden="true"
                        className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
                          selectedOption === option.key
                            ? "border-brand-turquoise-strong"
                            : "border-brand-ink/35"
                        }`}
                      >
                        <span
                          className={`size-2.5 rounded-full bg-brand-turquoise-strong transition-opacity ${
                            selectedOption === option.key ? "opacity-100" : "opacity-0"
                          }`}
                        />
                      </span>
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        {option.label[locale]}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-col gap-3 border-t border-brand-ink/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <button
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-brand-ink/20 bg-brand-white px-6 py-3 font-semibold text-brand-ink transition-colors hover:border-brand-turquoise-strong disabled:cursor-not-allowed disabled:opacity-45"
                disabled={currentIndex === 0}
                data-quiz-back
                onClick={() => moveToQuestion(currentIndex - 1)}
                type="button"
              >
                {copy.back}
              </button>

              {currentIndex < definition.questions.length - 1 ? (
                <button
                  className="inline-flex min-h-12 items-center justify-center rounded-full bg-brand-turquoise-strong px-7 py-3 font-semibold text-brand-white shadow-[0_0.75rem_2rem_rgba(33,111,106,0.2)] transition-colors hover:bg-brand-ink disabled:cursor-not-allowed disabled:opacity-45"
                  disabled={!selectedOption}
                  data-quiz-next
                  onClick={() => moveToQuestion(currentIndex + 1)}
                  type="button"
                >
                  {copy.next}
                </button>
              ) : (
                <button
                  className="inline-flex min-h-12 items-center justify-center rounded-full bg-brand-turquoise-strong px-7 py-3 font-semibold text-brand-white shadow-[0_0.75rem_2rem_rgba(33,111,106,0.2)] transition-colors hover:bg-brand-ink disabled:cursor-not-allowed disabled:opacity-45"
                  disabled={!selectedOption}
                  data-quiz-finish
                  onClick={showResult}
                  type="button"
                >
                  {copy.showResult}
                </button>
              )}
            </div>
          </div>
        ) : null}

        {evaluation !== null ? (
          <div
            aria-live={evaluation.ok ? "polite" : undefined}
            className="grid gap-5"
            data-quiz-result
          >
            {evaluation.ok ? (
              <div className="rounded-[1.75rem] border border-brand-turquoise-strong/25 bg-brand-pink/35 p-5 sm:p-7">
                <p className="text-sm font-semibold tracking-[0.12em] text-brand-turquoise-strong uppercase">
                  {copy.resultLabel}
                </p>
                <h2
                  className="mt-3 text-3xl leading-tight font-semibold text-brand-ink outline-none"
                  ref={resultRef}
                  tabIndex={-1}
                >
                  {evaluation.result.title[locale]}
                </h2>
                <p className="mt-4 max-w-2xl text-body-lg text-brand-ink-muted">
                  {evaluation.result.summary[locale]}
                </p>
                {resolvedResultDestination ? (
                  <Link
                    className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-brand-turquoise-strong px-7 py-3 text-center font-semibold text-brand-white shadow-[0_0.75rem_2rem_rgba(33,111,106,0.2)] transition-colors hover:bg-brand-ink sm:w-auto"
                    href={resolvedResultDestination.href}
                  >
                    {resolvedResultDestination.label}
                  </Link>
                ) : (
                  <p className="mt-5 rounded-2xl bg-brand-white p-4 text-sm leading-6 text-brand-ink-muted">
                    {copy.unavailableBody}
                  </p>
                )}
              </div>
            ) : (
              <div
                className="rounded-[1.75rem] border border-brand-turquoise/20 bg-brand-gray p-5 sm:p-7"
                role="alert"
              >
                <h2
                  className="text-2xl font-semibold text-brand-ink outline-none"
                  ref={resultRef}
                  tabIndex={-1}
                >
                  {copy.unavailableTitle}
                </h2>
                <p className="mt-3 max-w-2xl leading-7 text-brand-ink-muted">
                  {copy.unavailableBody}
                </p>
              </div>
            )}

            <button
              className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-brand-ink/20 bg-brand-white px-6 py-3 font-semibold text-brand-ink transition-colors hover:border-brand-turquoise-strong sm:w-fit"
              data-quiz-restart
              onClick={restart}
              type="button"
            >
              {copy.restart}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function QuizExperience({
  definition,
  locale,
  resolvedDestinations = [],
}: QuizExperienceProps) {
  const validation = validateQuizDefinition(definition);

  if (!validation.valid) {
    return <QuizUnavailable locale={locale} />;
  }

  return (
    <QuizFlow definition={definition} locale={locale} resolvedDestinations={resolvedDestinations} />
  );
}
