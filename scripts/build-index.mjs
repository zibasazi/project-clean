#!/usr/bin/env node
import fs from 'fs/promises';
import path from 'path';

const ROOT = path.resolve(new URL(import.meta.url).pathname, '..', '..');
const OUT_DIR = path.join(ROOT, '.search');
const OUT_FILE = path.join(OUT_DIR, 'index.json');

const INCLUDE_EXT = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.json', '.md', '.html', '.css', '.scss', '.gql', '.graphql']);
const EXCLUDE_DIRS = new Set(['node_modules', '.git', '.next', 'dist', 'out', '.search', 'public', 'build']);
const MAX_SNIPPET = 500; // chars
const MAX_FILE_SIZE = 1024 * 1024 * 2; // 2MB

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results = [];
  for (const e of entries) {
    const name = e.name;
    if (EXCLUDE_DIRS.has(name)) continue;
    const full = path.join(dir, name);
    if (e.isDirectory()) {
      results.push(...await walk(full));
    } else if (e.isFile()) {
      const ext = path.extname(name).toLowerCase();
      if (!INCLUDE_EXT.has(ext)) continue;
      results.push(full);
    }
  }
  return results;
}

function detectTypeByExt(ext) {
  if (ext === '.md') return 'markdown';
  if (ext === '.json') return 'json';
  if (ext === '.html') return 'html';
  if (ext === '.css' || ext === '.scss') return 'style';
  if (ext === '.gql' || ext === '.graphql') return 'graphql';
  if (['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs'].includes(ext)) return 'script';
  return 'file';
}

function extractTitle(content, ext) {
  if (ext === '.md') {
    const m = content.match(/^#\s+(.+)$/m);
    if (m) return m[1].trim();
  }
  if (ext === '.html') {
    const m = content.match(/<title>([^<]+)<\/title>/i);
    if (m) return m[1].trim();
  }
  // try first line for scripts
  const lines = content.split(/\r?\n/);
  for (let i=0;i<Math.min(5,lines.length);i++){
    const l = lines[i].trim();
    if (l.length>0) return l.slice(0,120);
  }
  return '';
}

function langFromExt(ext) {
  if (ext === '.md') return 'markdown';
  if (ext === '.json') return 'json';
  if (ext === '.html') return 'html';
  if (ext === '.css' || ext === '.scss') return 'css';
  if (ext === '.gql' || ext === '.graphql') return 'graphql';
  if (ext === '.ts' || ext === '.tsx') return 'typescript';
  if (ext === '.js' || ext === '.jsx' || ext === '.mjs' || ext === '.cjs') return 'javascript';
  return 'text';
}

async function build() {
  console.log('Scanning project for files...');
  const files = await walk(ROOT);
  console.log(`Found ${files.length} candidate files`);

  const items = [];
  for (const f of files) {
    try {
      const stat = await fs.stat(f);
      if (stat.size > MAX_FILE_SIZE) continue;
      const rel = path.relative(ROOT, f);
      const ext = path.extname(f).toLowerCase();
      const type = detectTypeByExt(ext);
      const raw = await fs.readFile(f, 'utf8');
      const title = extractTitle(raw, ext) || path.basename(f);
      const snippet = raw.slice(0, MAX_SNIPPET).replace(/\s+/g,' ');

      items.push({
        path: rel,
        type,
        title,
        snippet,
        lang: langFromExt(ext),
        mtime: stat.mtime.toISOString(),
        size: stat.size
      });
    } catch (err) {
      // ignore unreadable files
    }
  }

  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.writeFile(OUT_FILE, JSON.stringify({ generatedAt: new Date().toISOString(), items }, null, 2), 'utf8');
  console.log(`Index written to ${OUT_FILE} (${items.length} entries)`);
}

build().catch(err => {
  console.error('Index build failed:', err);
  process.exit(1);
});
