#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import process from "node:process";

const serviceSlugs = [
  "acne",
  "pigmentation",
  "longevity",
  "laser",
  "laser-hair-removal",
];
const legalSlugs = [
  "privacy",
  "medical-disclaimer",
  "photo-consent",
  "accessibility",
  "store-terms",
];
const locales = ["he", "ru"];
const lighthouseVersion = "12.8.2";
const lighthouseRunCount = 3;
const lighthouseLcpThresholdMs = 2_500;
const productionLighthouseRoutes = locales.flatMap((locale) => [
  `/${locale}`,
  `/${locale}/services/laser-hair-removal`,
]);
const previewLighthouseRoutes = locales.flatMap((locale) => [
  `/${locale}/shop/category/brand/mesoestetic`,
  `/${locale}/shop/products/test-meso-protocol-serum`,
]);
const previewCategoryPaths = [
  "/shop/category/brand/mesoestetic",
  "/shop/category/brand/korean-cosmetics",
  "/shop/category/brand/sun-protection",
  "/shop/category/concern/acne",
  "/shop/category/concern/pigmentation",
  "/shop/category/concern/dryness",
  "/shop/category/concern/longevity",
  "/shop/category/concern/sensitive-skin",
  "/shop/category/collection/longevity-bundles",
];
const previewProductHandles = [
  "test-meso-protocol-serum",
  "test-korean-barrier-cream",
  "test-daily-spf-fluid",
  "test-gentle-cleanser",
  "test-longevity-morning-set",
  "test-gift-card",
];
const previewFeaturePaths = [
  "/quiz",
  "/shop",
  ...previewCategoryPaths,
  ...previewProductHandles.map((handle) => `/shop/products/${handle}`),
  "/shop/cart",
  "/shop/checkout",
  "/shop/gift-card",
  "/shop/thank-you?order=TEST-EVIDENCE",
];
const valueArguments = new Set([
  "url",
  "expected-sha",
  "output",
  "preview-sha",
  "preview-url",
  "site-id",
]);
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

  const previewSha = values.get("preview-sha");
  if (previewSha && !/^[a-f\d]{7,40}$/i.test(previewSha)) {
    throw new Error("--preview-sha must be a 7 to 40 character Git SHA");
  }

  const rawPreviewUrl = values.get("preview-url");
  const previewUrl = rawPreviewUrl ? new URL(rawPreviewUrl) : undefined;
  if (previewUrl && !["http:", "https:"].includes(previewUrl.protocol)) {
    throw new Error("--preview-url must use HTTP or HTTPS");
  }

  if (!previewUrl && previewSha) {
    throw new Error("--preview-sha requires --preview-url");
  }

  if (previewUrl) {
    previewUrl.pathname = "/";
    previewUrl.search = "";
    previewUrl.hash = "";
  }

  const output = values.get("output") ?? "docs/reports/smoke.md";
  if (!output.trim()) {
    throw new Error("--output must not be empty");
  }

  return {
    expectedSha,
    output,
    previewSha,
    previewUrl,
    siteId: values.get("site-id"),
    siteUrl,
    skipLighthouse: values.get("skip-lighthouse") === true,
  };
}

function localizedPublicRoutes() {
  return locales.flatMap((locale) => [
    `/${locale}`,
    `/${locale}/services`,
    ...serviceSlugs.map((slug) => `/${locale}/services/${slug}`),
    `/${locale}/about`,
    `/${locale}/contact`,
    `/${locale}/shop`,
    `/${locale}/booking/thank-you`,
    ...legalSlugs.map((slug) => `/${locale}/legal/${slug}`),
  ]);
}

function localizedPreviewRoutes() {
  return locales.flatMap((locale) =>
    previewFeaturePaths.map((path) => `/${locale}${path}`),
  );
}

async function fetchWithTimeout(url, init = {}, timeoutMs = 20_000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      redirect: "follow",
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function checkRootRedirect(siteUrl) {
  const startedAt = performance.now();

  try {
    const response = await fetchWithTimeout(new URL("/", siteUrl), {
      headers: { "user-agent": "Natalya-Milner-live-smoke/1.0" },
      redirect: "manual",
    });
    const location = response.headers.get("location");
    const isRedirect = [301, 302, 303, 307, 308].includes(response.status);
    let targetStatus;
    let targetUrl;

    if (location) {
      const target = new URL(location, siteUrl);
      targetUrl = target.toString();

      const targetResponse = await fetchWithTimeout(target, {
        headers: { "user-agent": "Natalya-Milner-live-smoke/1.0" },
      });
      targetStatus = targetResponse.status;
    }

    const expectedTarget = location
      ? new URL(location, siteUrl).pathname === "/he"
      : false;

    return {
      elapsedMs: Math.round(performance.now() - startedAt),
      isRootRedirect: true,
      location,
      ok:
        isRedirect &&
        expectedTarget &&
        targetStatus !== undefined &&
        targetStatus >= 200 &&
        targetStatus < 400,
      route: "/",
      status: response.status,
      targetStatus,
      targetUrl,
    };
  } catch (error) {
    return {
      elapsedMs: Math.round(performance.now() - startedAt),
      error: error instanceof Error ? error.message : String(error),
      isRootRedirect: true,
      ok: false,
      route: "/",
      status: 0,
    };
  }
}

async function checkRoute(siteUrl, route, { requireWhatsAppReady = false } = {}) {
  const startedAt = performance.now();

  try {
    const response = await fetchWithTimeout(new URL(route, siteUrl), {
      headers: { "user-agent": "Natalya-Milner-live-smoke/1.0" },
    });
    const html = requireWhatsAppReady ? await response.text() : "";
    const whatsappReady =
      requireWhatsAppReady && html.includes('data-whatsapp-state="ready"');

    return {
      elapsedMs: Math.round(performance.now() - startedAt),
      finalUrl: response.url,
      ok: response.status >= 200 && response.status < 400 && (!requireWhatsAppReady || whatsappReady),
      route,
      status: response.status,
      ...(requireWhatsAppReady ? { whatsappReady } : {}),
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

async function checkLocalizedNotFound(siteUrl, locale) {
  const route = `/${locale}/__smoke-not-found__`;
  const startedAt = performance.now();

  try {
    const response = await fetchWithTimeout(new URL(route, siteUrl), {
      headers: { "user-agent": "Natalya-Milner-live-smoke/1.0" },
    });
    const html = await response.text();
    const fromNatalyaNotFound = html.includes(
      'data-from-natalya-placement="notFound"',
    );

    return {
      elapsedMs: Math.round(performance.now() - startedAt),
      finalUrl: response.url,
      fromNatalyaNotFound,
      ok: response.status === 404 && fromNatalyaNotFound,
      route,
      status: response.status,
    };
  } catch (error) {
    return {
      elapsedMs: Math.round(performance.now() - startedAt),
      error: error instanceof Error ? error.message : String(error),
      fromNatalyaNotFound: false,
      ok: false,
      route,
      status: 0,
    };
  }
}

function normalizeNetlifyDeploy(deployment) {
  if (!deployment || typeof deployment !== "object") {
    return {};
  }

  return {
    branch:
      typeof deployment.branch === "string" ? deployment.branch : undefined,
    commitRef:
      typeof deployment.commit_ref === "string"
        ? deployment.commit_ref
        : undefined,
    context:
      typeof deployment.context === "string" ? deployment.context : undefined,
    createdAt:
      typeof deployment.created_at === "string"
        ? deployment.created_at
        : undefined,
    id: typeof deployment.id === "string" ? deployment.id : undefined,
    deployUrl:
      typeof deployment.deploy_ssl_url === "string"
        ? deployment.deploy_ssl_url
        : typeof deployment.deploy_url === "string"
          ? deployment.deploy_url
          : undefined,
    publishedAt:
      typeof deployment.published_at === "string"
        ? deployment.published_at
        : undefined,
    skipped: deployment.skipped === true,
    state: typeof deployment.state === "string" ? deployment.state : undefined,
  };
}

function deployEventOutcome(deployment) {
  if (deployment.skipped === true || deployment.state === "skipped") {
    return "skipped";
  }

  return deployment.state ?? "unknown";
}

function normalizedOrigin(value) {
  if (typeof value !== "string" || !value) {
    return undefined;
  }

  try {
    return new URL(value).origin.toLowerCase();
  } catch {
    return undefined;
  }
}

async function fetchNetlifyJson(url, label) {
  const response = await fetchWithTimeout(url);

  if (!response.ok) {
    throw new Error(`${label} returned HTTP ${response.status}.`);
  }

  return response.json();
}

async function readNetlifyDeployment(siteId, previewUrl) {
  const notes = [];

  if (!siteId) {
    return {
      latestProduction: {},
      notes: ["Netlify site ID was not supplied."],
      preview: {},
      published: {},
    };
  }

  const encodedSiteId = encodeURIComponent(siteId);
  const [siteResult, deploysResult] = await Promise.allSettled([
    fetchNetlifyJson(
      `https://api.netlify.com/api/v1/sites/${encodedSiteId}`,
      "Netlify public site API",
    ),
    fetchNetlifyJson(
      `https://api.netlify.com/api/v1/sites/${encodedSiteId}/deploys?per_page=100`,
      "Netlify public deploy-list API",
    ),
  ]);

  let published = {};
  if (siteResult.status === "fulfilled") {
    published = normalizeNetlifyDeploy(siteResult.value?.published_deploy);
    if (!published.id) {
      notes.push("The site API did not expose a published deploy.");
    }
  } else {
    notes.push(
      siteResult.reason instanceof Error
        ? siteResult.reason.message
        : String(siteResult.reason),
    );
  }

  let latestProduction = {};
  let preview = {};
  if (deploysResult.status === "fulfilled") {
    if (Array.isArray(deploysResult.value)) {
      const productionDeploys = deploysResult.value
        .filter((deploy) => deploy?.context === "production")
        .sort(
          (left, right) =>
            Date.parse(right.created_at ?? "") -
            Date.parse(left.created_at ?? ""),
        );
      latestProduction = normalizeNetlifyDeploy(productionDeploys[0]);
      if (!latestProduction.id) {
        notes.push("The deploy list did not contain a production event.");
      }

      if (previewUrl) {
        const targetOrigin = previewUrl.origin.toLowerCase();
        const matchingPreview = deploysResult.value.find(
          (deploy) =>
            deploy?.context === "deploy-preview" &&
            [deploy.deploy_ssl_url, deploy.deploy_url]
              .map(normalizedOrigin)
              .includes(targetOrigin),
        );
        preview = normalizeNetlifyDeploy(matchingPreview);
        if (!preview.id) {
          notes.push(
            `The deploy list did not contain deploy-preview URL ${previewUrl.origin}.`,
          );
        }
      }
    } else {
      notes.push("The Netlify deploy-list response was not an array.");
    }
  } else {
    notes.push(
      deploysResult.reason instanceof Error
        ? deploysResult.reason.message
        : String(deploysResult.reason),
    );
  }

  return { latestProduction, notes, preview, published };
}

function runGit(arguments_) {
  return spawnSync("git", arguments_, {
    cwd: process.cwd(),
    encoding: "utf8",
    maxBuffer: 1024 * 1024,
    windowsHide: true,
  });
}

function resolveGitCommit(reference) {
  const result = runGit(["rev-parse", "--verify", `${reference}^{commit}`]);
  const sha = result.stdout?.trim();

  return result.status === 0 && /^[a-f\d]{40}$/i.test(sha) ? sha : undefined;
}

function resolveExpectedCommit(explicitSha) {
  if (explicitSha) {
    return {
      sha: resolveGitCommit(explicitSha) ?? explicitSha.toLowerCase(),
      source: "--expected-sha override",
    };
  }

  for (const reference of ["origin/main", "main"]) {
    const sha = resolveGitCommit(reference);
    if (sha) {
      return { sha, source: `local Git ref ${reference}` };
    }
  }

  throw new Error(
    "Could not resolve the expected commit from origin/main or local main. Supply --expected-sha explicitly.",
  );
}

function resolvePreviewCommit(explicitSha, productionExpectedCommit) {
  if (!explicitSha) {
    return {
      sha: productionExpectedCommit.sha,
      source: `${productionExpectedCommit.source} (preview fallback)`,
    };
  }

  return {
    sha: resolveGitCommit(explicitSha) ?? explicitSha.toLowerCase(),
    source: "--preview-sha override",
  };
}

function exactCommitMatch(expectedSha, deployedSha) {
  if (!expectedSha || !deployedSha) {
    return undefined;
  }

  return expectedSha.trim().toLowerCase() === deployedSha.trim().toLowerCase();
}

function compareDeployRelevantContent(deployedSha, expectedSha) {
  if (!deployedSha || !expectedSha) {
    return {
      note: "A deployed or expected commit SHA is unavailable.",
    };
  }

  if (!/^[a-f\d]{7,40}$/i.test(deployedSha)) {
    return { note: "The deployed commit SHA is not a valid Git revision." };
  }

  if (exactCommitMatch(expectedSha, deployedSha)) {
    return { differs: false };
  }

  const deployedCommit = resolveGitCommit(deployedSha);
  const expectedCommit = resolveGitCommit(expectedSha);
  if (!deployedCommit || !expectedCommit) {
    return {
      note: "One or both commits are missing from the local Git object database, so deploy-relevant content could not be compared.",
    };
  }

  const result = runGit([
    "diff",
    "--quiet",
    "--exit-code",
    deployedCommit,
    expectedCommit,
    "--",
    ":(top)apps/web",
    ":(top)netlify.toml",
  ]);

  if (result.status === 0) {
    return { differs: false };
  }

  if (result.status === 1) {
    return { differs: true };
  }

  return {
    note:
      result.stderr?.trim() ||
      result.error?.message ||
      `git diff exited with status ${String(result.status)}.`,
  };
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

async function auditLighthouseRouteAfterHttpCheck(
  siteUrl,
  route,
  routeResults,
  temporaryDirectory,
  invocation,
) {
  const prerequisite = routeResults.find((result) => result.route === route);

  if (!prerequisite?.ok) {
    const outcome = prerequisite
      ? prerequisite.error
        ? `the prerequisite HTTP check failed: ${prerequisite.error}`
        : `the prerequisite route returned HTTP ${prerequisite.status || "error"}`
      : "no prerequisite HTTP result was recorded";

    return {
      blockedReason: `Lighthouse was not run because ${outcome}.`,
      route,
      runs: [],
    };
  }

  return auditLighthouseRoute(siteUrl, route, temporaryDirectory, invocation);
}

function cell(value) {
  return String(value ?? "—")
    .replaceAll("|", "\\|")
    .replaceAll("\n", " ");
}

function seconds(milliseconds) {
  return `${(milliseconds / 1000).toFixed(3)} s`;
}

function powershellArgument(value) {
  const stringValue = String(value);

  // PowerShell control characters such as &, |, ;, $, and backticks must
  // always force quoting in the copy-paste reproduction command.
  return /^[\w./:?=-]+$/u.test(stringValue)
    ? stringValue
    : `'${stringValue.replaceAll("'", "''")}'`;
}

function renderRouteRows(routes, baseUrl) {
  return routes.map((route) => {
    const expectedPath = new URL(route.route, baseUrl).pathname;
    const navigationDetails = route.isRootRedirect
      ? `redirect to ${cell(route.location)}; target HTTP ${cell(route.targetStatus)}`
      : route.finalUrl && new URL(route.finalUrl).pathname !== expectedPath
        ? `followed to ${cell(route.finalUrl)}`
        : "—";
    const assertions = [
      route.whatsappReady === true ? "WhatsApp ready" : undefined,
      route.whatsappReady === false ? "WhatsApp marker missing" : undefined,
      route.fromNatalyaNotFound === true ? "localized FromNatalya 404 ready" : undefined,
      route.fromNatalyaNotFound === false ? "localized FromNatalya 404 missing" : undefined,
    ].filter(Boolean);
    const details =
      assertions.length > 0
        ? `${navigationDetails === "—" ? "" : `${navigationDetails}; `}${assertions.join("; ")}`
        : navigationDetails;

    return `| \`${cell(route.route)}\` | ${cell(route.status || "error")} | ${cell(`${route.elapsedMs} ms`)} | ${route.ok ? "pass" : `FAIL${route.error ? ` — ${cell(route.error)}` : ""}`} | ${details} |`;
  });
}

function renderReport({
  deployment,
  deployRelevantComparison,
  expectedCommit,
  expectedPreviewCommit,
  lighthouse,
  output,
  previewDeployRelevantComparison,
  previewRoutes,
  previewUrl,
  routes,
  siteId,
  siteUrl,
  skipLighthouse,
  stageTargetCommit,
  stageTargetDeployRelevantComparison,
}) {
  const published = deployment.published;
  const latestProduction = deployment.latestProduction;
  const preview = deployment.preview;
  const commitMatch = exactCommitMatch(expectedCommit.sha, published.commitRef);
  const stageTargetCommitMatch = exactCommitMatch(
    stageTargetCommit.sha,
    published.commitRef,
  );
  const previewCommitMatch = previewUrl
    ? exactCommitMatch(expectedPreviewCommit.sha, preview.commitRef)
    : undefined;
  const rootRedirect = routes.find((route) => route.isRootRedirect);
  const contentComparison =
    deployRelevantComparison.differs === undefined
      ? `not available${deployRelevantComparison.note ? ` — ${cell(deployRelevantComparison.note)}` : ""}`
      : deployRelevantComparison.differs
        ? "DIFFERS"
        : "identical";
  const stageTargetContentComparison =
    stageTargetDeployRelevantComparison.differs === undefined
      ? `not available${stageTargetDeployRelevantComparison.note ? ` — ${cell(stageTargetDeployRelevantComparison.note)}` : ""}`
      : stageTargetDeployRelevantComparison.differs
        ? "DIFFERS"
        : "identical";
  const baselineContext =
    deployRelevantComparison.differs === false
      ? "; published deploy-relevant tree matches the production baseline"
      : "";
  const effectiveAppState =
    stageTargetDeployRelevantComparison.differs === false
      ? stageTargetCommitMatch
        ? "CURRENT for the configured current target"
        : "CURRENT for the configured current target by deploy-relevant tree"
      : stageTargetDeployRelevantComparison.differs
        ? `STALE relative to the configured current target${baselineContext}`
        : "unknown relative to the configured current target";
  const previewContentComparison = previewUrl
    ? previewDeployRelevantComparison.differs === undefined
      ? `not available${previewDeployRelevantComparison.note ? ` — ${cell(previewDeployRelevantComparison.note)}` : ""}`
      : previewDeployRelevantComparison.differs
        ? "DIFFERS"
        : "identical"
    : "not requested";
  const effectivePreviewState = !previewUrl
    ? "not requested"
    : previewDeployRelevantComparison.differs === false
      ? previewCommitMatch
        ? "current"
        : "current by deploy-relevant tree"
      : previewDeployRelevantComparison.differs
        ? "STALE"
        : "unknown";
  const generatedAt = new Intl.DateTimeFormat("en-CA", {
    dateStyle: "medium",
    timeStyle: "long",
    timeZone: "Asia/Jerusalem",
  }).format(new Date());
  const reproduceArguments = [
    "node",
    "scripts/smoke.mjs",
    "--url",
    siteUrl.toString().replace(/\/$/, ""),
  ];

  if (siteId) {
    reproduceArguments.push("--site-id", siteId);
  }

  reproduceArguments.push("--expected-sha", expectedCommit.sha);

  if (previewUrl) {
    reproduceArguments.push(
      "--preview-url",
      previewUrl.toString().replace(/\/$/, ""),
      "--preview-sha",
      expectedPreviewCommit.sha,
    );
  }

  if (skipLighthouse) {
    reproduceArguments.push("--skip-lighthouse");
  }

  reproduceArguments.push("--output", output);
  const lines = [
    "# Live smoke report",
    "",
    `Generated: ${generatedAt} (Asia/Jerusalem)`,
    `Production: ${siteUrl.toString().replace(/\/$/, "")}`,
    "",
    "## Deployment",
    "",
    `- Netlify site ID: \`${cell(siteId)}\``,
    `- Published deploy state: ${cell(published.state ?? "unknown")}`,
    `- Published deploy ID: \`${cell(published.id)}\``,
    `- Published deploy time: ${cell(published.publishedAt)}`,
    `- Published commit: \`${cell(published.commitRef)}\``,
    `- Latest production deploy event outcome: ${cell(deployEventOutcome(latestProduction))}`,
    `- Latest production deploy event ID: \`${cell(latestProduction.id)}\``,
    `- Latest production deploy event time: ${cell(latestProduction.createdAt)}`,
    `- Latest production deploy event commit: \`${cell(latestProduction.commitRef)}\``,
    `- Production baseline commit: \`${cell(expectedCommit.sha)}\` (${cell(expectedCommit.source)})`,
    `- Exact published/baseline comparison: ${commitMatch === undefined ? "not available" : commitMatch ? "match" : "MISMATCH"}`,
    `- Production baseline deploy-relevant comparison (\`apps/web\`, \`netlify.toml\`): ${contentComparison}`,
    `- Current target commit: \`${cell(stageTargetCommit.sha)}\` (${cell(stageTargetCommit.source)})`,
    `- Exact published/current-target comparison: ${stageTargetCommitMatch === undefined ? "not available" : stageTargetCommitMatch ? "match" : "MISMATCH"}`,
    `- Current-target deploy-relevant comparison (\`apps/web\`, \`netlify.toml\`): ${stageTargetContentComparison}`,
    `- Effective deployed app state: ${effectiveAppState}`,
  ];

  for (const note of deployment.notes) {
    lines.push(`- Deployment note: ${cell(note)}`);
  }

  lines.push(
    "",
    "## Root redirect",
    "",
    `- Response status: ${cell(rootRedirect?.status || "error")}`,
    `- Location: \`${cell(rootRedirect?.location)}\``,
    `- Redirect target status: ${cell(rootRedirect?.targetStatus || "error")}`,
    `- Result: ${rootRedirect?.ok ? "pass" : `FAIL${rootRedirect?.error ? ` — ${cell(rootRedirect.error)}` : ""}`}`,
    "",
    "## Public routes",
    "",
    `Checked endpoints: ${routes.length}`,
    "",
    "| Route | HTTP | Time | Result | Details |",
    "| --- | ---: | ---: | --- | --- |",
    ...renderRouteRows(routes, siteUrl),
    "",
    "## Deploy preview",
    "",
    `- Preview requested: ${previewUrl ? "yes" : "no"}`,
    ...(previewUrl
      ? [
          `- Preview URL: ${previewUrl.toString().replace(/\/$/, "")}`,
          `- Preview deploy state: ${cell(preview.state ?? "unknown")}`,
          `- Preview deploy ID: \`${cell(preview.id)}\``,
          `- Preview deploy branch: \`${cell(preview.branch)}\``,
          `- Preview deployed commit: \`${cell(preview.commitRef)}\``,
          `- Expected preview commit: \`${cell(expectedPreviewCommit.sha)}\` (${cell(expectedPreviewCommit.source)})`,
          `- Exact preview commit comparison: ${previewCommitMatch === undefined ? "not available" : previewCommitMatch ? "match" : "MISMATCH"}`,
          `- Preview deploy-relevant comparison (\`apps/web\`, \`netlify.toml\`): ${previewContentComparison}`,
          `- Effective preview app state: ${effectivePreviewState}`,
        ]
      : ["- Preview deployment and shop routes were not requested."]),
    "",
    "## Preview feature routes",
    "",
    `Checked endpoints: ${previewRoutes.length}`,
    "",
    "| Route | HTTP | Time | Result | Details |",
    "| --- | ---: | ---: | --- | --- |",
    ...(previewUrl
      ? renderRouteRows(previewRoutes, previewUrl)
      : ["| — | — | — | skipped | preview URL not supplied |"]),
    "",
    "## Lighthouse mobile",
    "",
    `- Lighthouse version: ${lighthouseVersion}`,
    `- Cold runs per route: ${lighthouseRunCount} (one separate Lighthouse process per run)`,
    `- LCP gate: median must be < ${seconds(lighthouseLcpThresholdMs)}`,
    "- Form factor: mobile; throttling: simulated",
    skipLighthouse
      ? "- Execution: skipped by `--skip-lighthouse`; no Lighthouse process, score, or LCP sample was recorded."
      : "- Execution: enabled; Lighthouse runs only after the corresponding route passes its HTTP check.",
    "",
    "### Route medians",
    "",
    "| Target | Route | Runs | Performance | Accessibility | Median LCP | Result |",
    "| --- | --- | ---: | ---: | ---: | ---: | --- |",
  );

  if (lighthouse.length === 0) {
    lines.push(
      `| — | — | 0 | — | — | — | ${skipLighthouse ? "skipped — explicit `--skip-lighthouse`" : "skipped — no configured routes"} |`,
      "",
    );
  } else {
    lines.push(
      ...lighthouse.map(
        (result) =>
          `| ${cell(result.target)} | \`${cell(result.route)}\` | ${result.runs.length} | ${cell(result.medianPerformance)} | ${cell(result.medianAccessibility)} | ${result.medianLcpMs === undefined ? "—" : seconds(result.medianLcpMs)} | ${result.blockedReason ? `BLOCKED — ${cell(result.blockedReason)}` : result.error ? `FAIL — ${cell(result.error)}` : result.medianLcpMs < lighthouseLcpThresholdMs ? "pass" : `FAIL — median LCP is not < ${seconds(lighthouseLcpThresholdMs)}`} |`,
      ),
      "",
      "### Individual cold runs",
      "",
      "| Target | Route | Run | Version | Performance | Accessibility | LCP | Invocation |",
      "| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |",
      ...lighthouse.flatMap((result) =>
        result.runs.length > 0
          ? result.runs.map(
              (run) =>
                `| ${cell(result.target)} | \`${cell(run.route)}\` | ${run.runNumber} | ${cell(run.version)} | ${cell(run.performance)} | ${cell(run.accessibility)} | ${run.lcpMs === undefined ? "—" : seconds(run.lcpMs)} | ${run.error ? `FAIL — ${cell(run.error)}` : run.warning ? `pass with warning — ${cell(run.warning)}` : "pass"} |`,
            )
          : [
              `| ${cell(result.target)} | \`${cell(result.route)}\` | — | — | — | — | — | ${result.blockedReason ? `BLOCKED — ${cell(result.blockedReason)}` : "not run"} |`,
            ],
      ),
      "",
    );
  }

  lines.push(
    "## Reproduce",
    "",
    "```powershell",
    reproduceArguments.map(powershellArgument).join(" "),
    "```",
    "",
    "By default the expected production commit is `origin/main`, with local `main` as an offline fallback. Use `--expected-sha <git-sha>` only for an intentional override. When a preview URL is supplied, `--preview-sha` should identify the preview branch commit.",
    "",
    `The script uses Lighthouse ${lighthouseVersion} plus the public Netlify site and deploy-list endpoints; it does not read or print secrets. Each cold run is a fresh Lighthouse CLI process with Lighthouse's default storage reset.`,
    "",
  );

  return lines.join("\n");
}

async function main() {
  const options = readArguments(process.argv.slice(2));
  const expectedCommit = resolveExpectedCommit(options.expectedSha);
  const expectedPreviewCommit = resolvePreviewCommit(
    options.previewSha,
    expectedCommit,
  );
  const stageTargetCommit = options.previewUrl
    ? expectedPreviewCommit
    : expectedCommit;
  const [rootRedirect, localizedRoutes, localizedNotFoundRoutes, previewRoutes, deployment] =
    await Promise.all([
      checkRootRedirect(options.siteUrl),
      Promise.all(
        localizedPublicRoutes().map((route) =>
          checkRoute(options.siteUrl, route, { requireWhatsAppReady: true }),
        ),
      ),
      Promise.all(locales.map((locale) => checkLocalizedNotFound(options.siteUrl, locale))),
      options.previewUrl
        ? Promise.all(
            localizedPreviewRoutes().map((route) =>
              checkRoute(options.previewUrl, route, { requireWhatsAppReady: true }),
            ),
          )
        : Promise.resolve([]),
      readNetlifyDeployment(options.siteId, options.previewUrl),
    ]);
  const routeResults = [rootRedirect, ...localizedRoutes, ...localizedNotFoundRoutes];
  const deployRelevantComparison = compareDeployRelevantContent(
    deployment.published.commitRef,
    expectedCommit.sha,
  );
  const stageTargetDeployRelevantComparison = compareDeployRelevantContent(
    deployment.published.commitRef,
    stageTargetCommit.sha,
  );
  const previewDeployRelevantComparison = options.previewUrl
    ? compareDeployRelevantContent(
        deployment.preview.commitRef,
        expectedPreviewCommit.sha,
      )
    : { note: "Preview was not requested." };
  const temporaryDirectory = path.resolve("docs/reports/.smoke-tmp");
  const lighthouseResults = [];

  if (!options.skipLighthouse) {
    await fs.mkdir(temporaryDirectory, { recursive: true });
    const invocation = await resolveNpxInvocation();

    for (const route of productionLighthouseRoutes) {
      lighthouseResults.push({
        ...(await auditLighthouseRouteAfterHttpCheck(
          options.siteUrl,
          route,
          routeResults,
          temporaryDirectory,
          invocation,
        )),
        target: "production",
      });
    }

    if (options.previewUrl) {
      for (const route of previewLighthouseRoutes) {
        lighthouseResults.push({
          ...(await auditLighthouseRouteAfterHttpCheck(
            options.previewUrl,
            route,
            previewRoutes,
            temporaryDirectory,
            invocation,
          )),
          target: "deploy preview",
        });
      }
    }
  }

  const outputPath = path.resolve(options.output);
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(
    outputPath,
    renderReport({
      deployment,
      deployRelevantComparison,
      expectedCommit,
      expectedPreviewCommit,
      lighthouse: lighthouseResults,
      output: options.output,
      previewDeployRelevantComparison,
      previewRoutes,
      previewUrl: options.previewUrl,
      routes: routeResults,
      siteId: options.siteId,
      siteUrl: options.siteUrl,
      skipLighthouse: options.skipLighthouse,
      stageTargetCommit,
      stageTargetDeployRelevantComparison,
    }),
    "utf8",
  );
  await fs
    .rm(temporaryDirectory, { force: true, recursive: true })
    .catch(() => {});

  const hasFailure =
    routeResults.some((result) => !result.ok) ||
    previewRoutes.some((result) => !result.ok) ||
    lighthouseResults.some((result) => result.blockedReason || result.error) ||
    lighthouseResults.some(
      (result) =>
        result.medianLcpMs === undefined ||
        result.medianLcpMs >= lighthouseLcpThresholdMs,
    ) ||
    deployRelevantComparison.differs !== false ||
    stageTargetDeployRelevantComparison.differs !== false ||
    deployment.published.state !== "ready" ||
    (options.previewUrl &&
      (previewDeployRelevantComparison.differs !== false ||
        deployment.preview.state !== "ready"));

  process.stdout.write(`${outputPath}\n`);
  process.exitCode = hasFailure ? 1 : 0;
}

main().catch((error) => {
  process.stderr.write(
    `${error instanceof Error ? error.stack : String(error)}\n`,
  );
  process.exitCode = 1;
});
