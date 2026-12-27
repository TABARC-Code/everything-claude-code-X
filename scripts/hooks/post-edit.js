#!/usr/bin/env node
/**
 * PostToolUse (Edit|Write): format, type check, spot console.log.
 *
 * One script on purpose. Hooks run in parallel, so three separate ones would
 * have tsc reading a file while Prettier rewrites it.
 *
 * Note it runs the project's own prettier and tsc. Don't enable this in a
 * repository you don't trust.
 */

const { execFileSync } = require('child_process');
const { main, addContext, fs, path } = require('../lib/hook');

function findUp(from, rel) {
  for (let dir = from; ; dir = path.dirname(dir)) {
    const hit = path.join(dir, rel);
    if (fs.existsSync(hit)) return { dir, hit };
    if (dir === path.dirname(dir)) return null;
  }
}

// The locally installed tool only, run by node with an argument list: no shell,
// no npx quietly downloading something, and it works on Windows.
function localTool(from, pkg, bin) {
  const found = findUp(from, path.join('node_modules', pkg, 'package.json'));
  if (!found) return null;
  const { bin: entry } = JSON.parse(fs.readFileSync(found.hit, 'utf8'));
  const rel = typeof entry === 'string' ? entry : entry?.[bin];
  return rel ? path.join(path.dirname(found.hit), rel) : null;
}

function run(script, args, cwd) {
  try {
    execFileSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8', stdio: 'pipe', timeout: 45000 });
    return '';
  } catch (err) {
    return `${err.stdout || ''}${err.stderr || ''}` || err.message;
  }
}

// Vite and friends ship a tsconfig.json that checks nothing itself
// ("files": []) and points at others. Follow the pointers, or tsc passes anything.
function tsconfigs(main) {
  const text = fs.readFileSync(main, 'utf8');
  if (!/"files"\s*:\s*\[\s*\]/.test(text)) return [main];
  const refs = [...text.matchAll(/"path"\s*:\s*"([^"]+)"/g)].map(m => path.resolve(path.dirname(main), m[1]));
  const found = refs
    .map(r => (fs.existsSync(r) && fs.statSync(r).isDirectory() ? path.join(r, 'tsconfig.json') : r))
    .filter(r => fs.existsSync(r));
  return found.length ? found : [main];
}

main(input => {
  const given = input.tool_input?.file_path;
  if (!given || !/\.[cm]?[jt]sx?$/.test(given) || !fs.existsSync(given)) return null;
  const file = path.resolve(given);
  const dir = path.dirname(file);
  const notes = [];

  const prettier = localTool(dir, 'prettier', 'prettier');
  if (prettier) {
    const failed = run(prettier, ['--write', file], dir).trim();
    if (failed) notes.push('Prettier failed:', ...failed.split('\n').slice(0, 5));
  }

  const config = /\.[cm]?tsx?$/.test(file) && findUp(dir, 'tsconfig.json');
  const tsc = config && localTool(config.dir, 'typescript', 'tsc');
  if (tsc) {
    // tsc prints paths relative to where it runs, always with forward slashes.
    const rel = path.relative(config.dir, file).split(path.sep).join('/');
    const errors = tsconfigs(config.hit)
      .flatMap(c => run(tsc, ['--noEmit', '--pretty', 'false', '-p', c], config.dir).split('\n'))
      .filter(l => l.startsWith(`${rel}(`));
    if (errors.length) notes.push('Type errors:', ...[...new Set(errors)].slice(0, 10));
  }

  const logs = fs.readFileSync(file, 'utf8').split('\n')
    .map((line, i) => ({ text: line.trim(), no: i + 1 }))
    .filter(l => l.text.includes('console.log') && !l.text.startsWith('//'))
    .slice(0, 5);
  if (logs.length) notes.push(`console.log left in ${file}:`, ...logs.map(l => `${l.no}: ${l.text}`));

  return notes.length ? addContext('PostToolUse', notes.join('\n')) : null;
});
