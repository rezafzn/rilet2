import fs from "node:fs";
import path from "node:path";

const ignoredDirs = new Set([".git", ".codegraph", "node_modules", "dist", "exp"]);
const textExtensions = new Set([".ts", ".tsx", ".js", ".mjs", ".cjs", ".json", ".yml", ".yaml", ".html", ".css", ".md", ".env"]);
const patterns = [
  { name: "AWS access key", regex: /AKIA[0-9A-Z]{16}/ },
  { name: "GitHub token", regex: /gh[pousr]_[A-Za-z0-9]{36,}/ },
  { name: "OpenAI-style key", regex: /sk-[A-Za-z0-9_-]{32,}/ },
  { name: "Private key block", regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ }
];

const violations = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!ignoredDirs.has(entry.name)) {
        walk(full);
      }
      continue;
    }
    if (entry.name === "check-secrets.mjs") {
      continue;
    }
    const ext = path.extname(entry.name);
    if (!textExtensions.has(ext)) {
      continue;
    }
    const content = fs.readFileSync(full, "utf8");
    for (const pattern of patterns) {
      if (pattern.regex.test(content)) {
        const rel = path.relative(process.cwd(), full).replaceAll("\\", "/");
        violations.push(`Potential secret (${pattern.name}) in ${rel}`);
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
