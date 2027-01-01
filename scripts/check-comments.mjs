import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const scanDirs = ["src", "scripts", "tests"];
const tsExtensions = new Set([".ts", ".tsx", ".js", ".mjs", ".cjs"]);
const violations = [];

function checkTsFile(filePath, content) {
  const sourceKind =
    filePath.endsWith(".tsx")
      ? ts.ScriptKind.TSX
      : filePath.endsWith(".ts")
        ? ts.ScriptKind.TS
        : ts.ScriptKind.JS;
  const scanner = ts.createScanner(
    ts.ScriptTarget.Latest,
    false,
    ts.LanguageVariant.Standard,
    content
  );
  const sourceFile = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, false, sourceKind);
  let token = scanner.scan();
  while (token !== ts.SyntaxKind.EndOfFileToken) {
    if (
      token === ts.SyntaxKind.SingleLineCommentTrivia ||
      token === ts.SyntaxKind.MultiLineCommentTrivia
    ) {
      const pos = scanner.getTokenPos();
      const { line } = sourceFile.getLineAndCharacterOfPosition(pos);
      const rel = path.relative(process.cwd(), filePath).replaceAll("\\", "/");
      violations.push(`Comment not allowed in ${rel}:${line + 1}`);
      return;
    }
    token = scanner.scan();
  }
}

function checkCssFile(filePath, content) {
  let inSingle = false;
  let inDouble = false;
  let line = 1;
  for (let i = 0; i < content.length; i += 1) {
    const ch = content[i];
    const next = content[i + 1];
    if (ch === "\n") {
      line += 1;
      continue;
    }
    if (ch === "\\" && (inSingle || inDouble)) {
      i += 1;
      continue;
    }
    if (!inDouble && ch === "'") {
      inSingle = !inSingle;
      continue;
    }
    if (!inSingle && ch === '"') {
      inDouble = !inDouble;
      continue;
    }
    if (!inSingle && !inDouble && ch === "/" && next === "*") {
      const rel = path.relative(process.cwd(), filePath).replaceAll("\\", "/");
      violations.push(`Comment not allowed in ${rel}:${line}`);
      return;
    }
  }
}

function walk(dir) {
  if (!fs.existsSync(dir)) {
    return;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
      continue;
    }
    const ext = path.extname(entry.name);
    if (tsExtensions.has(ext)) {
      checkTsFile(full, fs.readFileSync(full, "utf8"));
    } else if (ext === ".css") {
      checkCssFile(full, fs.readFileSync(full, "utf8"));
    }
  }
}

for (const dir of scanDirs) {
  walk(path.join(process.cwd(), dir));
}

if (violations.length > 0) {
  for (const message of violations) {
    console.error(message);
  }
  process.exit(1);
}
