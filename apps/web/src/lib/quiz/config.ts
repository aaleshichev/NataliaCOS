export type QuizEnvironment = {
  [key: string]: string | undefined;
  CONTEXT?: string;
  NODE_ENV?: string;
  NATALYA_QUIZ_TEST_FIXTURE?: string;
  NATALYA_QUIZ_LIVE_APPROVED?: string;
  NATALYA_BUILD_CONTEXT?: string;
  NATALYA_QUIZ_BUILD_MODE?: string;
  SANITY_SERVER_PROJECT_ID?: string;
  SANITY_SERVER_DATASET?: string;
  SANITY_SERVER_API_VERSION?: string;
  SANITY_SERVER_READ_TOKEN?: string;
};

export type QuizSourceConfig =
  | { mode: "test" }
  | {
      mode: "sanity";
      apiVersion: string;
      dataset: string;
      projectId: string;
      readToken: string;
    }
  | {
      mode: "unavailable";
      reason: "missing" | "incomplete" | "invalid" | "live-unapproved" | "test-forbidden";
    };

const projectIdPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const datasetPattern = /^[a-z0-9][a-z0-9_-]*$/;
const apiVersionPattern = /^\d{4}-\d{2}-\d{2}$/;
// Both direct reads are replaced by Next at build time through next.config.ts.
// They are non-secret deployment markers, not user-controlled browser input.
const compiledBuildContext = process.env.NATALYA_BUILD_CONTEXT;
const compiledQuizBuildMode = process.env.NATALYA_QUIZ_BUILD_MODE;

function effectiveBuildValue(
  environment: QuizEnvironment,
  runtimeKey: "NATALYA_BUILD_CONTEXT" | "NATALYA_QUIZ_BUILD_MODE",
  compiledValue: string | undefined,
): string | undefined {
  return environment === process.env ? compiledValue : environment[runtimeKey];
}

function testFixtureIsAllowed(environment: QuizEnvironment): boolean {
  const buildContext = effectiveBuildValue(
    environment,
    "NATALYA_BUILD_CONTEXT",
    compiledBuildContext,
  );
  const context = buildContext || environment.CONTEXT;
  if (context) {
    return context === "deploy-preview";
  }

  return environment.NODE_ENV === "development" || environment.NODE_ENV === "test";
}

export function parseQuizSourceConfig(
  environment: QuizEnvironment = process.env,
): QuizSourceConfig {
  const compiledTestFixture =
    effectiveBuildValue(environment, "NATALYA_QUIZ_BUILD_MODE", compiledQuizBuildMode) === "test";
  if (environment.NATALYA_QUIZ_TEST_FIXTURE === "true" || compiledTestFixture) {
    return testFixtureIsAllowed(environment)
      ? { mode: "test" }
      : { mode: "unavailable", reason: "test-forbidden" };
  }

  const projectId = environment.SANITY_SERVER_PROJECT_ID?.trim();
  const dataset = environment.SANITY_SERVER_DATASET?.trim();
  const apiVersion = environment.SANITY_SERVER_API_VERSION?.trim();
  const readToken = environment.SANITY_SERVER_READ_TOKEN?.trim();
  const values = [projectId, dataset, apiVersion, readToken];

  if (values.every((value) => !value)) {
    return { mode: "unavailable", reason: "missing" };
  }

  if (values.some((value) => !value)) {
    return { mode: "unavailable", reason: "incomplete" };
  }

  if (
    !projectIdPattern.test(projectId!) ||
    !datasetPattern.test(dataset!) ||
    !apiVersionPattern.test(apiVersion!) ||
    /\s/.test(readToken!)
  ) {
    return { mode: "unavailable", reason: "invalid" };
  }

  if (environment.NATALYA_QUIZ_LIVE_APPROVED !== "true") {
    return { mode: "unavailable", reason: "live-unapproved" };
  }

  return {
    mode: "sanity",
    apiVersion: apiVersion!,
    dataset: dataset!,
    projectId: projectId!,
    readToken: readToken!,
  };
}
