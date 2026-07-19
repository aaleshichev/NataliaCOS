import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

function conflictCopy(locale: "he" | "ru"): string {
  const messages = JSON.parse(
    readFileSync(new URL(`../../../messages/${locale}.json`, import.meta.url), "utf8"),
  ) as { Booking?: { conflictError?: unknown } };
  const value = messages.Booking?.conflictError;
  return typeof value === "string" ? value.trim() : "";
}

test("slot-conflict feedback exists in both required locales", () => {
  const hebrew = conflictCopy("he");
  const russian = conflictCopy("ru");

  assert.ok(hebrew);
  assert.ok(russian);
  assert.notEqual(hebrew, russian);
});
