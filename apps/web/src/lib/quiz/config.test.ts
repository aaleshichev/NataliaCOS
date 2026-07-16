import assert from "node:assert/strict";
import test from "node:test";

import { parseQuizSourceConfig } from "./config.ts";

const sanityConfig = {
  NATALYA_QUIZ_LIVE_APPROVED: "true",
  SANITY_SERVER_PROJECT_ID: "natalya-private",
  SANITY_SERVER_DATASET: "production_private",
  SANITY_SERVER_API_VERSION: "2026-07-16",
  SANITY_SERVER_READ_TOKEN: "viewer-token",
};

test("the explicit TEST fixture is limited to local, test and deploy-preview contexts", () => {
  assert.deepEqual(
    parseQuizSourceConfig({
      NODE_ENV: "development",
      NATALYA_QUIZ_TEST_FIXTURE: "true",
    }),
    { mode: "test" },
  );
  assert.deepEqual(
    parseQuizSourceConfig({
      NODE_ENV: "production",
      NATALYA_BUILD_CONTEXT: "deploy-preview",
      NATALYA_QUIZ_BUILD_MODE: "test",
    }),
    { mode: "test" },
  );
  assert.deepEqual(
    parseQuizSourceConfig({
      NODE_ENV: "test",
      NATALYA_BUILD_CONTEXT: "production",
      NATALYA_QUIZ_BUILD_MODE: "test",
      NATALYA_QUIZ_TEST_FIXTURE: "true",
      ...sanityConfig,
    }),
    { mode: "unavailable", reason: "test-forbidden" },
  );
});

test("branch deploys reject a compiled TEST marker", () => {
  assert.deepEqual(
    parseQuizSourceConfig({
      NODE_ENV: "production",
      NATALYA_BUILD_CONTEXT: "branch-deploy",
      NATALYA_QUIZ_BUILD_MODE: "test",
    }),
    { mode: "unavailable", reason: "test-forbidden" },
  );
});

test("private Sanity configuration is all-or-nothing and server-only", () => {
  assert.deepEqual(parseQuizSourceConfig(sanityConfig), {
    mode: "sanity",
    apiVersion: "2026-07-16",
    dataset: "production_private",
    projectId: "natalya-private",
    readToken: "viewer-token",
  });
  assert.deepEqual(parseQuizSourceConfig({ SANITY_SERVER_PROJECT_ID: "natalya-private" }), {
    mode: "unavailable",
    reason: "incomplete",
  });
  assert.deepEqual(parseQuizSourceConfig({ ...sanityConfig, SANITY_SERVER_DATASET: "../public" }), {
    mode: "unavailable",
    reason: "invalid",
  });
  assert.deepEqual(
    parseQuizSourceConfig({ ...sanityConfig, NATALYA_QUIZ_LIVE_APPROVED: "false" }),
    { mode: "unavailable", reason: "live-unapproved" },
  );
});

test("missing configuration keeps the quiz unavailable", () => {
  assert.deepEqual(parseQuizSourceConfig({ NODE_ENV: "production" }), {
    mode: "unavailable",
    reason: "missing",
  });
});
