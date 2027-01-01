import fs from "node:fs";
import path from "node:path";

const allowed = new Set([
  "AGENTS.md",
  "CLAUDE.md",
  "GEMINI.md",
  "DESIGN.md",
  "PRD.md",
  "README.md"
]);

const ignoredDirs = new Set([
  ".git",
  ".codegraph",
  "node_modules",
  "dist",
  "exp"
]);

const violations = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!ignoredDirs.has(entry.name)) {
        walk(path.join(dir, entry.name));
      }
      continue;
    }
    if (entry.name.endsWith(".md")) {
      const rel = path.relative(process.cwd(), path.join(dir, entry.name)).replaceAll("\\", "/");
      if (!allowed.has(rel)) {
        violations.push(`Unsolicited markdown file: ${rel}`);
      }
    }
  }
}

walk(process.cwd());

if (violations.length > 0) {
  for (const message of violations) {
    console.error(message);
  }
  process.exit(1);
}
