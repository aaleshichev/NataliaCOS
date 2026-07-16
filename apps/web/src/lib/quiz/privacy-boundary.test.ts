import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const sourceFiles = [
  new URL("../../components/quiz/quiz-experience.tsx", import.meta.url),
  new URL("./engine.ts", import.meta.url),
  new URL("./test-fixture.ts", import.meta.url),
];

test("the browser quiz has no persistence, URL, analytics or logging channel", async () => {
  const source = (await Promise.all(sourceFiles.map((file) => readFile(file, "utf8")))).join("\n");

  for (const forbidden of [
    "localStorage",
    "sessionStorage",
    "document.cookie",
    "URLSearchParams",
    "trackQuizComplete",
    "console.log",
    "console.info",
  ]) {
    assert.equal(source.includes(forbidden), false, forbidden);
  }

  assert.doesNotMatch(source, /type=["'](?:text|email|tel)["']/);
  assert.match(source, /type=["']radio["']/);
});
