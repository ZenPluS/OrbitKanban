'use strict';
// Runs the in-app smoke tests against an isolated portable data folder: node tools/smoke.js [portable.exe]
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { DataFactory, ArchiveValidator } = require('../src/shared/domain');

class SmokeRunner {
  static #MIN_CHECKS = 556;
  static #ROOT = path.join(__dirname, '..');

  static #seed(folder) {
    fs.mkdirSync(path.join(folder, 'data'));
    const data = DataFactory.initialData();
    data.settings.packSources = [{ kind: 'icons', repository: 'smoke/appearance' }, { kind: 'themes', repository: 'smoke/appearance' }];
    fs.writeFileSync(path.join(folder, 'data', 'workspace.json'), JSON.stringify(data));
    const appearance = path.join(folder, 'data', 'appearance');
    fs.mkdirSync(appearance);
    for (const kind of ['icons', 'themes']) {
      const pack = kind === 'icons' ? {
        id: 'sketch', name: 'Offline sketch', icons: {
          tasks: { family: 'line', layers: [{ style: 'line', shapes: [{ tag: 'path', attrs: { d: 'M2 2L22 22' } }] }] },
          search: { family: 'blue', layers: [{ style: 'f', shapes: [{ tag: 'circle', attrs: { cx: 12, cy: 12, r: 8 } }] }] }
        }
      } : { id: 'palettes', name: 'Offline palettes', themes: [{ id: 'paper', name: 'Offline paper', background: '#ffffff', surface: '#eeeeee', text: '#111111', accent: '#224488' }] };
      fs.writeFileSync(path.join(appearance, `${createHash('sha256').update(kind + 'smoke/appearance').digest('hex')}.json`), JSON.stringify({
        format: 'orbitkanban-pack-cache', version: 1, kind, repository: 'smoke/appearance', updatedAt: '2026-01-01T00:00:00.000Z',
        manifest: { format: `orbitkanban-${kind}`, version: 1, packs: [pack] }
      }));
    }
    fs.mkdirSync(path.join(folder, 'data', 'languages'));
    fs.writeFileSync(path.join(folder, 'data', 'languages', 'fr.json'), JSON.stringify({ format: 'orbitkanban-language', version: 1, code: 'fr', name: 'Ignored local language' }));
    fs.writeFileSync(path.join(folder, 'data', 'languages', 'broken.json'), '{ broken');
    const repository = 'smoke/languages';
    fs.writeFileSync(path.join(folder, 'data', 'language-repositories.json'), JSON.stringify({ version: 1, sources: [{ kind: 'languages', repository }] }));
    const cache = path.join(folder, 'data', 'language-cache');
    fs.mkdirSync(cache);
    fs.writeFileSync(path.join(cache, `${createHash('sha256').update('languages' + repository).digest('hex')}.json`), JSON.stringify({
      format: 'orbitkanban-pack-cache', version: 1, kind: 'languages', repository, updatedAt: '2026-01-01T00:00:00.000Z',
      manifest: { format: 'orbitkanban-languages', version: 1, languages: [{ format: 'orbitkanban-language', version: 1, code: 'de', name: 'Deutsch', locale: 'de-DE', messages: { Settings: 'Einstellungen', 'Save settings': 'Einstellungen speichern' } }] }
    }));
  }

  static #verify(folder) {
    const report = JSON.parse(fs.readFileSync(path.join(folder, 'smoke-result.json'), 'utf8'));
    if (!report.ok || report.checks.length < SmokeRunner.#MIN_CHECKS) throw new Error('Smoke test report is incomplete.');
    const stored = ArchiveValidator.validateArchive(JSON.parse(fs.readFileSync(path.join(folder, 'data', 'workspace.json'), 'utf8')));
    if (stored.organizations.length !== 2 || !stored.organizations.every(o => o.data.settings.logo.startsWith('data:image/png;base64,'))) throw new Error('Multi-organization archive is incomplete.');
    if (fs.existsSync(path.join(folder, 'data', 'languages', 'en.template.json')) || !fs.existsSync(path.join(folder, 'data', 'languages', 'fr.json'))) throw new Error('Legacy language files were modified.');
    console.log(`Verified on-disk archive and backup: ${report.checks.length} UI checks passed.`);
  }

  static run(portable) {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'orbita-smoke-run-'));
    const executable = portable || require('electron');
    const args = portable ? ['--smoke-test'] : ['.', '--smoke-test'];
    let exitCode = 1;
    try {
      SmokeRunner.#seed(folder);
      const result = spawnSync(executable, args, {
        stdio: 'inherit',
        // Isolate the launcher's extraction and helper files as well as application data.
        env: { ...process.env, ORBITA_SMOKE_DIR: folder, TEMP: folder, TMP: folder, TMPDIR: folder },
        // The development interface bundle runs React's checks and takes close to two minutes on its own.
        timeout: 240000
      });
      if (result.error) throw result.error;
      exitCode = result.status ?? 1;
      if (exitCode !== 0 && fs.existsSync(path.join(folder, 'smoke-error.json'))) {
        throw new Error(JSON.parse(fs.readFileSync(path.join(folder, 'smoke-error.json'), 'utf8')).error);
      }
      if (exitCode === 0) SmokeRunner.#verify(folder);
    } finally {
      fs.rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
    }
    return exitCode;
  }
}

process.exitCode = SmokeRunner.run(process.argv[2]);