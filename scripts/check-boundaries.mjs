import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];

const editorDir = path.join(root, "src", "editor");
if (fs.existsSync(editorDir)) {
  const entries = fs.readdirSync(editorDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isFile() && entry.name !== "main.tsx") {
      errors.push(`Loose file in src/editor/: ${entry.name}. Place feature code inside its own folder.`);
    }
  }
}

const srcDir = path.join(root, "src");
if (fs.existsSync(srcDir)) {
  const allowedTopDirs = new Set(["editor", "compiler"]);
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isFile()) {
      errors.push(`Loose file in src/: ${entry.name}. Place code inside src/editor/<feature>/ or src/compiler/.`);
    } else if (entry.isDirectory() && !allowedTopDirs.has(entry.name)) {
      errors.push(`Unexpected top-level directory in src/: ${entry.name}. Allowed: compiler, editor.`);
    }
  }
}

if (errors.length > 0) {
  for (const message of errors) {
    console.error(message);
  }
  process.exit(1);
}
