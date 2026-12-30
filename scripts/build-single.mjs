import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

/**
 * Dependency-free single-file HTML bundler.
 * Concatenates all ES modules in topological order, strips import/export statements,
 * inlines theme.css and index.html into dist/rosetta-archive.html.
 */
const moduleOrder = [
  'src/data/glyphs.js',
  'src/data/chapters/ch1_numbers.js',
  'src/data/chapters/ch2_finance.js',
  'src/data/chapters/ch3_chemistry.js',
  'src/data/chapters/ch4_physics.js',
  'src/data/chapters/ch5_health.js',
  'src/data/chapters/ch6_statistics.js',
  'src/data/chapters/index.js',
  'src/engine/storage.js',
  'src/engine/progress.js',
  'src/engine/audio.js',
  'src/ui/diagrams.js',
  'src/ui/app.js',
  'src/main.js',
];

function stripModuleSyntax(code, relPath) {
  // Remove import statements (single-line and multi-line)
  let out = code.replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '');
  // Convert default exports from chapter files to named consts
  const chMatch = relPath.match(/chapters\/(ch\d+)_[a-z]+\.js$/);
  if (chMatch) {
    out = out.replace(/export\s+default\s+/, `const ${chMatch[1]} = `);
  } else {
    out = out.replace(/^\s*export\s+(?=(const|let|var|function|async\s+function|class)\b)/gm, '');
  }
  return out.trim();
}

const css = fs.readFileSync(path.join(rootDir, 'src/styles/theme.css'), 'utf8');
const htmlShell = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');

const bundledJs = moduleOrder
  .map((rel) => {
    const raw = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    return `// ── ${rel} ──\n${stripModuleSyntax(raw, rel)}`;
  })
  .join('\n\n');

// Escape closing </script> inside JS string literals if any ever appear
const safeJs = bundledJs.replace(/<\/script>/gi, '<\\/script>');

const singleHtml = htmlShell
  .replace(
    /<link\s+rel="stylesheet"\s+href="\.\/src\/styles\/theme\.css"\s*\/?>/,
    () => `<style>\n${css}\n</style>`,
  )
  .replace(
    /<script\s+type="module"\s+src="\.\/src\/main\.js"><\/script>/,
    () => `<script>\n(function () {\n"use strict";\n${safeJs}\n})();\n</script>`,
  );

const outDir = path.join(rootDir, 'dist');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'rosetta-archive.html');
fs.writeFileSync(outFile, singleHtml, 'utf8');

console.log(`Built ${path.relative(rootDir, outFile)} (${(Buffer.byteLength(singleHtml, 'utf8') / 1024).toFixed(1)} KB)`);
