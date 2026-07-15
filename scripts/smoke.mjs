#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import process from "node:process";

const serviceSlugs = ["acne", "pigmentation", "longevity", "laser"];
const locales = ["he", "ru"];
const lighthouseVersion = "12.8.2";
const lighthouseRunCount = 3;
const lighthouseLcpThresholdMs = 2_500;
const lighthouseRoutes = ["/he", "/he/services/acne"];
const valueArguments = new Set(["url", "expected-sha", "output", "site-id"]);
const flagArguments = new Set(["skip-lighthouse"]);

function readArguments(argv) {
  const values = new Map();

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];

    if (!argument.startsWith("--")) {
      throw new Error(`Unexpected argument: ${argument}`);
    }

    const equalsIndex = argument.indexOf("=");
    const key = argument.slice(2, equalsIndex === -1 ? undefined : equalsIndex);
    const inlineValue =
      equalsIndex === -1 ? undefined : argument.slice(equalsIndex + 1);

    if (!valueArguments.has(key) && !flagArguments.has(key)) {
      throw new Error(`Unknown option: --${key}`);
    }

    if (values.has(key)) {
      throw new Error(`Duplicate option: --${key}`);
    }

    if (flagArguments.has(key)) {
      if (inlineValue !== undefined) {
        throw new Error(`--${key} does not accept a value`);
      }

      values.set(key, true);
      continue;
    }

    if (inlineValue !== undefined) {
      if (inlineValue.length === 0) {
        throw new Error(`Missing value for --${key}`);
      }

      values.set(key, inlineValue);
      continue;
    }

    const nextValue = argv[index + 1];
    if (!nextValue || nextValue.startsWith("--")) {
      throw new Error(`Missing value for --${key}`);
    }

    values.set(key, nextValue);
    index += 1;
  }

  const rawUrl = values.get("url");
  if (!rawUrl) {
    throw new Error(
      "Usage: node scripts/smoke.mjs --url <production-url> [options]",
    );
  }

  const siteUrl = new URL(rawUrl);
  if (!["http:", "https:"].includes(siteUrl.protocol)) {
    throw new Error("--url must use HTTP or HTTPS");
  }

  siteUrl.pathname = "/";
  siteUrl.search = "";
  siteUrl.hash = "";

  const expectedSha = values.get("expected-sha");
  if (expectedSha && !/^[a-f\d]{7,40}$/i.test(expectedSha)) {
    throw new Error("--expected-sha must be a 7 to 40 character Git SHA");
  }

  const output = values.get("output") ?? "docs/reports/smoke.md";
  if (!output.trim()) {
    throw new Error("--output must not be empty");
  }

  return {
    expectedSha,
    output,
    siteId: values.get("site-id"),
    siteUrl,
    skipLighthouse: values.get("skip-lighthouse") === true,
  };
}

function publicRoutes() {
  return locales.flatMap((locale) => [
    `/${locale}`,
    `/${locale}/services`,
    ...serviceSlugs.map((slug) => `/${locale}/services/${slug}`),
    `/${locale}/about`,
    `/${locale}/contact`,
  ]);
}

async function fetchWithTimeout(url, init = {}, timeoutMs = 20_000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...init,
      redirect: "follow",
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function checkRoute(siteUrl, route) {
  const startedAt = performance.now();

  try {
    const response = await fetchWithTimeout(new URL(route, siteUrl), {
      headers: { "user-agent": "Natalya-Milner-live-smoke/1.0" },
    });

    return {
      elapsedMs: Math.round(performance.now() - startedAt),
      finalUrl: response.url,
      ok: response.status >= 200 && response.status < 400,
      route,
      status: response.status,
    };
  } catch (error) {
    return {
      elapsedMs: Math.round(performance.now() - startedAt),
      error: error instanceof Error ? error.message : String(error),
      ok: false,
      route,
      status: 0,
    };
  }
}

async function readNetlifyDeployment(siteId) {
  if (!siteId) {
    return { note: "Netlify site ID was not supplied." };
  }

  try {
    const response = await fetchWithTimeout(
      `https://api.netlify.com/api/v1/sites/${encodeURIComponent(siteId)}`,
    );

    if (!response.ok) {
      return {
        note: `Netlify public site API returned HTTP ${response.status}.`,
      };
    }

    const site = await response.json();
    const deployment = site.published_deploy;

    return {
      deployId: typeof deployment?.id === "string" ? deployment.id : undefined,
      deployedSha:
        typeof deployment?.commit_ref === "string"
          ? deployment.commit_ref
          : undefined,
      state:
        typeof deployment?.state === "string"
          ? deployment.state
          : typeof site.state === "string"
            ? site.state
            : undefined,
    };
  } catch (error) {
    return { note: error instanceof Error ? error.message : String(error) };
  }
}

function sameCommit(expectedSha, deployedSha) {
  if (!expectedSha || !deployedSha) {
    return undefined;
  }

  const expected = expectedSha.trim().toLowerCase();
  const deployed = deployedSha.trim().toLowerCase();
  return expected.startsWith(deployed) || deployed.startsWith(expected);
}

async function pathExists(candidate) {
  try {
    await fs.access(candidate);
    return true;
  } catch {
    return false;
  }
}

async function resolveNpxInvocation() {
  if (process.platform !== "win32") {
    return { command: "npx", prefix: [] };
  }

  const pathDirectories = (process.env.Path ?? process.env.PATH ?? "").split(
    path.delimiter,
  );
  const candidates = [
    path.join(
      path.dirname(process.execPath),
      "node_modules",
      "npm",
      "bin",
      "npx-cli.js",
    ),
    ...pathDirectories.map((directory) =>
      path.join(directory, "node_modules", "npm", "bin", "npx-cli.js"),
    ),
  ];

  for (const candidate of candidates) {
    if (await pathExists(candidate)) {
      return { command: process.execPath, prefix: [candidate] };
    }
  }

  throw new Error("Could not locate npm's npx-cli.js on Windows.");
}

function invocationDetails(result) {
  return [
    result.error?.message,
    result.stderr?.trim(),
    result.stdout?.trim(),
    result.signal ? `signal ${result.signal}` : undefined,
    result.status === null ? "no exit status" : `exit status ${result.status}`,
  ]
    .filter(Boolean)
    .join(" | ")
    .slice(0, 600);
}

function isWindowsCleanupEperm(result) {
  const output = `${result.stderr ?? ""}\n${result.stdout ?? ""}`;

  return (
    process.platform === "win32" &&
    !result.signal &&
    (result.error?.code === "EPERM" ||
      /\bEPERM\b[\s\S]{0,2000}(?:Launcher\.destroyTmp|\b(?:rmdir|unlink)\b)/i.test(
        output,
      ))
  );
}

function validateLighthouseReport(report) {
  if (!report || typeof report !== "object") {
    throw new Error("Lighthouse output is not a JSON object.");
  }

  if (report.runtimeError) {
    const code = report.runtimeError.code ?? "runtime error";
    const message = report.runtimeError.message ?? "No details supplied.";
    throw new Error(`${code}: ${message}`);
  }

  if (report.lighthouseVersion !== lighthouseVersion) {
    throw new Error(
      `Expected Lighthouse ${lighthouseVersion}, received ${String(report.lighthouseVersion ?? "no version")}.`,
    );
  }

  if (report.configSettings?.formFactor !== "mobile") {
    throw new Error("Lighthouse report is not a mobile audit.");
  }

  if (report.configSettings?.throttlingMethod !== "simulate") {
    throw new Error("Lighthouse report did not use simulated throttling.");
  }

  const performanceScore = report.categories?.performance?.score;
  const accessibilityScore = report.categories?.accessibility?.score;
  const lcpMs = report.audits?.["largest-contentful-paint"]?.numericValue;

  for (const [name, score] of [
    ["performance", performanceScore],
    ["accessibility", accessibilityScore],
  ]) {
    if (
      typeof score !== "number" ||
      !Number.isFinite(score) ||
      score < 0 ||
      score > 1
    ) {
      throw new Error(`Lighthouse ${name} score is missing or invalid.`);
    }
  }

  if (typeof lcpMs !== "number" || !Number.isFinite(lcpMs) || lcpMs < 0) {
    throw new Error("Lighthouse LCP numeric value is missing or invalid.");
  }

  if (!report.fetchTime || Number.isNaN(Date.parse(report.fetchTime))) {
    throw new Error("Lighthouse fetch time is missing or invalid.");
  }

  return {
    accessibility: Math.round(accessibilityScore * 100),
    lcpMs,
    performance: Math.round(performanceScore * 100),
    version: report.lighthouseVersion,
  };
}

async function runLighthouse(
  siteUrl,
  route,
  runNumber,
  temporaryDirectory,
  invocation,
) {
  const slug = route.replace(/^\//, "").replaceAll("/", "-");
  const outputPath = path.join(
    temporaryDirectory,
    `${slug}-run-${runNumber}.json`,
  );
  await fs.rm(outputPath, { force: true });
  const result = spawnSync(
    invocation.command,
    [
      ...invocation.prefix,
      "--yes",
      `lighthouse@${lighthouseVersion}`,
      new URL(route, siteUrl).toString(),
      "--quiet",
      "--only-categories=performance,accessibility",
      "--form-factor=mobile",
      "--throttling-method=simulate",
      "--max-wait-for-load=45000",
      "--chrome-flags=--headless --no-sandbox --disable-gpu",
      "--output=json",
      `--output-path=${outputPath}`,
    ],
    {
      encoding: "utf8",
      maxBuffer: 8 * 1024 * 1024,
      timeout: 120_000,
      windowsHide: true,
    },
  );

  if (!(await pathExists(outputPath))) {
    return {
      error:
        invocationDetails(result) || "Lighthouse did not write a JSON report.",
      route,
      runNumber,
    };
  }

  try {
    const report = JSON.parse(await fs.readFile(outputPath, "utf8"));
    const validated = validateLighthouseReport(report);
    const invocationFailed =
      result.error !== undefined || result.status !== 0 || result.signal;
    const details = invocationDetails(result);
    const windowsCleanupEperm =
      invocationFailed && isWindowsCleanupEperm(result);

    if (invocationFailed && !windowsCleanupEperm) {
      return {
        error:
          details || "Lighthouse invocation failed after writing a report.",
        route,
        runNumber,
      };
    }

    return {
      ...validated,
      route,
      runNumber,
      warning: windowsCleanupEperm
        ? "Windows returned EPERM during cleanup after a complete, valid report; the audit was accepted."
        : undefined,
    };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : String(error),
      route,
      runNumber,
    };
  }
}

function median(values) {
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
}

function summarizeLighthouseRuns(route, runs) {
  const invalidRuns = runs.filter((run) => run.error);

  if (runs.length !== lighthouseRunCount || invalidRuns.length > 0) {
    return {
      error:
        runs.length !== lighthouseRunCount
          ? `Expected ${lighthouseRunCount} runs, recorded ${runs.length}.`
          : `${invalidRuns.length} of ${lighthouseRunCount} Lighthouse runs were invalid.`,
      route,
      runs,
    };
  }

  return {
    medianAccessibility: median(runs.map((run) => run.accessibility)),
    medianLcpMs: median(runs.map((run) => run.lcpMs)),
    medianPerformance: median(runs.map((run) => run.performance)),
    route,
    runs,
  };
}

async function auditLighthouseRoute(
  siteUrl,
  route,
  temporaryDirectory,
  invocation,
) {
  const runs = [];

  for (let runNumber = 1; runNumber <= lighthouseRunCount; runNumber += 1) {
    runs.push(
      await runLighthouse(
        siteUrl,
        route,
        runNumber,
        temporaryDirectory,
        invocation,
      ),
    );
  }

  return summarizeLighthouseRuns(route, runs);
}

function cell(value) {
  return String(value ?? "—")
    .replaceAll("|", "\\|")
    .replaceAll("\n", " ");
}

function seconds(milliseconds) {
  return `${(milliseconds / 1000).toFixed(3)} s`;
}

function renderReport({
  deployment,
  expectedSha,
  lighthouse,
  routes,
  siteUrl,
}) {
  const commitMatch = sameCommit(expectedSha, deployment.deployedSha);
  const generatedAt = new Intl.DateTimeFormat("en-CA", {
    dateStyle: "medium",
    timeStyle: "long",
    timeZone: "Asia/Jerusalem",
  }).format(new Date());
  const lines = [
    "# Live smoke report",
    "",
    `Generated: ${generatedAt} (Asia/Jerusalem)`,
    `Production: ${siteUrl.toString().replace(/\/$/, "")}`,
    "",
    "## Deployment",
    "",
    `- Netlify state: ${cell(deployment.state ?? "unknown")}`,
    `- Netlify deploy ID: \`${cell(deployment.deployId)}\``,
    `- Deployed commit: \`${cell(deployment.deployedSha)}\``,
    `- Expected commit: \`${cell(expectedSha)}\``,
    `- Commit comparison: ${commitMatch === undefined ? "not available" : commitMatch ? "match" : "MISMATCH"}`,
  ];

  if (deployment.note) {
    lines.push(`- Deployment note: ${cell(deployment.note)}`);
  }

  lines.push(
    "",
    "## Public routes",
    "",
    "| Route | HTTP | Time | Result |",
    "| --- | ---: | ---: | --- |",
    ...routes.map(
      (route) =>
        `| \`${cell(route.route)}\` | ${cell(route.status || "error")} | ${cell(`${route.elapsedMs} ms`)} | ${route.ok ? "pass" : `FAIL${route.error ? ` — ${cell(route.error)}` : ""}`} |`,
    ),
    "",
    "## Lighthouse mobile",
    "",
    `- Lighthouse version: ${lighthouseVersion}`,
    `- Cold runs per route: ${lighthouseRunCount} (one separate Lighthouse process per run)`,
    `- LCP gate: median must be < ${seconds(lighthouseLcpThresholdMs)}`,
    "- Form factor: mobile; throttling: simulated",
    "",
    "### Route medians",
    "",
    "| Route | Runs | Performance | Accessibility | Median LCP | Result |",
    "| --- | ---: | ---: | ---: | ---: | --- |",
  );

  if (lighthouse.length === 0) {
    lines.push("| — | — | — | — | — | skipped |", "");
  } else {
    lines.push(
      ...lighthouse.map(
        (result) =>
          `| \`${cell(result.route)}\` | ${result.runs.length} | ${cell(result.medianPerformance)} | ${cell(result.medianAccessibility)} | ${result.medianLcpMs === undefined ? "—" : seconds(result.medianLcpMs)} | ${result.error ? `FAIL — ${cell(result.error)}` : result.medianLcpMs < lighthouseLcpThresholdMs ? "pass" : `FAIL — median LCP is not < ${seconds(lighthouseLcpThresholdMs)}`} |`,
      ),
      "",
      "### Individual cold runs",
      "",
      "| Route | Run | Version | Performance | Accessibility | LCP | Invocation |",
      "| --- | ---: | ---: | ---: | ---: | ---: | --- |",
      ...lighthouse.flatMap((result) =>
        result.runs.map(
          (run) =>
            `| \`${cell(run.route)}\` | ${run.runNumber} | ${cell(run.version)} | ${cell(run.performance)} | ${cell(run.accessibility)} | ${run.lcpMs === undefined ? "—" : seconds(run.lcpMs)} | ${run.error ? `FAIL — ${cell(run.error)}` : run.warning ? `pass with warning — ${cell(run.warning)}` : "pass"} |`,
        ),
      ),
      "",
    );
  }

  lines.push(
    "## Reproduce",
    "",
    "```powershell",
    `node scripts/smoke.mjs --url ${siteUrl.toString().replace(/\/$/, "")} --site-id <site-id> --expected-sha <git-sha> --output docs/reports/smoke.md`,
    "```",
    "",
    `The script uses Lighthouse ${lighthouseVersion} and the public Netlify site endpoint; it does not read or print secrets. Each cold run is a fresh Lighthouse CLI process with Lighthouse's default storage reset.`,
    "",
  );

  return lines.join("\n");
}

async function main() {
  const options = readArguments(process.argv.slice(2));
  const routeResults = await Promise.all(
    publicRoutes().map((route) => checkRoute(options.siteUrl, route)),
  );
  const deployment = await readNetlifyDeployment(options.siteId);
  const temporaryDirectory = path.resolve("docs/reports/.smoke-tmp");
  const lighthouseResults = [];

  if (!options.skipLighthouse) {
    await fs.mkdir(temporaryDirectory, { recursive: true });
    const invocation = await resolveNpxInvocation();

    for (const route of lighthouseRoutes) {
      lighthouseResults.push(
        await auditLighthouseRoute(
          options.siteUrl,
          route,
          temporaryDirectory,
          invocation,
        ),
      );
    }
  }

  const outputPath = path.resolve(options.output);
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(
    outputPath,
    renderReport({
      deployment,
      expectedSha: options.expectedSha,
      lighthouse: lighthouseResults,
      routes: routeResults,
      siteUrl: options.siteUrl,
    }),
    "utf8",
  );
  await fs
    .rm(temporaryDirectory, { force: true, recursive: true })
    .catch(() => {});

  const hasFailure =
    routeResults.some((result) => !result.ok) ||
    lighthouseResults.some((result) => result.error) ||
    lighthouseResults.some(
      (result) =>
        result.medianLcpMs === undefined ||
        result.medianLcpMs >= lighthouseLcpThresholdMs,
    ) ||
    sameCommit(options.expectedSha, deployment.deployedSha) === false ||
    (deployment.state !== undefined && deployment.state !== "ready");

  process.stdout.write(`${outputPath}\n`);
  process.exitCode = hasFailure ? 1 : 0;
}

main().catch((error) => {
  process.stderr.write(
    `${error instanceof Error ? error.stack : String(error)}\n`,
  );
  process.exitCode = 1;
});
