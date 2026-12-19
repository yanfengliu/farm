import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SIMULATION_DIR = join(REPO_ROOT, 'src', 'game', 'simulation');

function collectTsFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const fullPath = join(dir, name);
    if (statSync(fullPath).isDirectory()) {
      out.push(...collectTsFiles(fullPath));
    } else if (name.endsWith('.ts')) {
      out.push(fullPath);
    }
  }
  return out;
}

function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');
}

const PHASER_OR_UI_IMPORT =
  /(?:from\s+|import\s*\(\s*|import\s+|require\s*\(\s*)['"](?:phaser(?:\/[^'"]*)?|(?:\.\.?\/)+(?:phaser|ui)(?:\/[^'"]*)?)['"]/;

const DOM_GLOBAL =
  /(?<!\.)\b(?:window|document)\s*(?:\.|\[)|\btypeof\s+(?:window|document)\b|\bglobalThis\.(?:window|document)\b/;

describe('architecture boundaries', () => {
  it('keeps src/game/simulation free of Phaser, UI imports, and DOM globals', () => {
    const files = collectTsFiles(SIMULATION_DIR);
    expect(files.length).toBeGreaterThan(0);

    const offenders: string[] = [];
    for (const file of files) {
      const code = stripComments(readFileSync(file, 'utf8'));
      const rel = file.slice(REPO_ROOT.length + 1).replaceAll('\\', '/');
      if (PHASER_OR_UI_IMPORT.test(code)) offenders.push(`${rel}: imports Phaser or UI`);
      if (DOM_GLOBAL.test(code)) offenders.push(`${rel}: touches window/document`);
    }

    expect(offenders).toEqual([]);
    expect(PHASER_OR_UI_IMPORT.test("import Phaser from 'phaser';")).toBe(true);
    expect(PHASER_OR_UI_IMPORT.test("import { FarmScene } from '../../phaser/scenes/FarmScene';")).toBe(true);
    expect(DOM_GLOBAL.test('window.localStorage.getItem("k");')).toBe(true);
    expect(DOM_GLOBAL.test('document.querySelector("#app");')).toBe(true);
    expect(PHASER_OR_UI_IMPORT.test("import { World } from 'civ-engine';")).toBe(false);
  });
});
