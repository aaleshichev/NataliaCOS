import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const allowedTestTypes = new Set([
  "integration:http",
  "integration:modules",
  "unit",
]);
const testType = process.argv[2];

if (!allowedTestTypes.has(testType)) {
  console.error(`Unsupported TEST_TYPE: ${testType ?? "<missing>"}`);
  process.exit(1);
}

const require = createRequire(import.meta.url);
const jestCli = require.resolve("jest/bin/jest");
const result = spawnSync(
  process.execPath,
  ["--experimental-vm-modules", jestCli, ...process.argv.slice(3)],
  {
    env: {
      ...process.env,
      TEST_TYPE: testType,
    },
    stdio: "inherit",
  },
);

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
