// Prepares a release: bumps the app version, dates the changelog and runs the checks.
//
//   node scripts/prepare-release.mjs 0.3.0 [--skip-checks]
//
// Run it on a release branch (not main) with a clean working tree and an "## Unreleased"
// section in CHANGELOG.md. It changes three files and leaves them uncommitted for you to
// review: CHANGELOG.md, src-tauri/Cargo.toml and src-tauri/Cargo.lock. See
// docs/RELEASING.md for the whole process.
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));

const CHANGELOG = "CHANGELOG.md";
const CARGO = "src-tauri/Cargo.toml";
const LOCK = "src-tauri/Cargo.lock";

function fail(message) {
  console.error(message);
  process.exit(1);
}
const step = (text) => console.log(`\n== ${text}`);
const git = (args) => execSync(`git ${args}`, { encoding: "utf8" }).trim();
function run(dir, command) {
  try {
    execSync(command, { cwd: dir, stdio: "inherit" });
  } catch {
    fail(`Command failed in ${dir}: ${command}`);
  }
}

const args = process.argv.slice(2);
const skipChecks = args.includes("--skip-checks");
const [version, ...extra] = args.filter((a) => a !== "--skip-checks");
if (extra.length || !/^\d+\.\d+\.\d+$/.test(version ?? "")) {
  fail("Usage: node scripts/prepare-release.mjs X.Y.Z [--skip-checks]");
}

step("Checking the starting point");
const branch = git("branch --show-current");
if (branch === "main" || branch === "master") {
  fail(`On ${branch}. Releases go through a pull request: create a branch such as release-${version} first.`);
}
if (git("status --porcelain")) {
  fail("The working tree has uncommitted changes. Commit or stash them first.");
}

// `\r?`: a Windows checkout can have CRLF line endings, which are left as they are.
const changelog = readFileSync(CHANGELOG, "utf8");
if (changelog.split("\n").some((line) => line.startsWith(`## ${version} - `))) {
  fail(`${CHANGELOG} already has an entry for ${version}.`);
}
const unreleased = /^## Unreleased[ \t]*\r?\n([^]*?)(?=^## |$(?![^]))/m.exec(changelog);
if (!unreleased) {
  fail(`${CHANGELOG} has no "## Unreleased" section. Describe the changes there first.`);
}
if (!unreleased[1].trim()) {
  fail(`The "## Unreleased" section of ${CHANGELOG} is empty.`);
}

const cargo = readFileSync(CARGO, "utf8");
const lock = readFileSync(LOCK, "utf8");
const cargoVersion = /^version = "(.+)"/m;
const lockVersion = /^(name = "unifi-widget"\r?\nversion = ").+(?=")/m;
const current = cargoVersion.exec(cargo)[1];
if (!lockVersion.test(lock)) fail(`${LOCK} has no unifi-widget entry.`);
const [next, now] = [version, current].map((v) => v.split(".").map(Number));
const changed = next.findIndex((n, i) => n !== now[i]);
if (changed < 0 || next[changed] < now[changed]) {
  fail(`${version} is not newer than the current version ${current}.`);
}

step(`Bumping ${current} -> ${version}`);
const date = new Date().toLocaleDateString("sv-SE"); // local date as YYYY-MM-DD
writeFileSync(CHANGELOG, changelog.replace(/^## Unreleased[ \t]*/m, `## ${version} - ${date}`));
writeFileSync(CARGO, cargo.replace(cargoVersion, `version = "${version}"`));
writeFileSync(LOCK, lock.replace(lockVersion, (_, before) => before + version));

if (skipChecks) {
  console.log("\nSkipping checks.");
} else if (process.platform === "win32") {
  step("widget-core: fmt, clippy, tests");
  run(".", "cargo fmt --check");
  run(".", "cargo clippy --all-targets -- -D warnings");
  run(".", "cargo test");

  step("Windows app: fmt, clippy, tests (locked, as in CI)");
  run("src-tauri", "cargo fmt --check");
  run("src-tauri", "cargo clippy --all-targets --locked -- -D warnings");
  run("src-tauri", "cargo test --locked");

  step("UI tests");
  run("ui", "npm test");
} else {
  step("Local checks (the Windows app's own tests run only in CI)");
  run(".", "scripts/check.sh");
}

console.log(`\nReady for ${version}. Review the changes:`);
run(".", "git diff --stat");
console.log(`
Next:
  1. Check README.md and the screenshots match the UI (docs/RELEASING.md, "Docs").
  2. git add -A; git commit -m "Prepare ${version}"
  3. Push the branch, open a pull request and wait for CI.
  4. Do the manual checks, merge, then tag v${version} from main.`);
