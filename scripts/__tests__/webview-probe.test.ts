import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';

const RUNNER = path.resolve(import.meta.dirname, '../webview-probe.ts');
const isMac = process.platform === 'darwin';

describe('webview-probe', () => {
  let folder: string;

  beforeEach(() => {
    folder = mkdtempSync(path.join(tmpdir(), 'webview-probe-'));
  });

  afterEach(() => {
    rmSync(folder, { recursive: true, force: true });
  });

  const run = (script: string, ...options: string[]) => {
    const file = path.join(folder, 'script.js');
    writeFileSync(file, script);
    return spawnSync(process.execPath, [RUNNER, file, ...options], {
      encoding: 'utf8',
    });
  };

  it.runIf(isMac)(
    'runs a script in its page, with a real click and a byte range of a served file',
    { timeout: 120_000 },
    () => {
      writeFileSync(path.join(folder, 'digits.txt'), '0123456789');

      const { status, stdout } = run(
        `const button = document.createElement('button');
        button.style.cssText = 'position: fixed; inset: 0; width: 100px; height: 100px';
        const clicks = [];
        button.addEventListener('click', (event) => clicks.push([event.clientX, event.clientY]));
        document.body.append(button);
        await probe.mouse('down', 40, 60);
        await probe.mouse('up', 40, 60);
        const answer = await fetch('asset://localhost/digits.txt', { headers: { Range: 'bytes=2-4' } });
        probe.log('read');
        return { clicks, status: answer.status, text: await answer.text() };`,
        '--files',
        folder,
      );

      expect(JSON.parse(stdout)).toEqual({
        value: { clicks: [[40, 60]], status: 206, text: '234' },
        error: null,
        log: ['read'],
      });
      expect(status).toBe(0);
    },
  );

  it.skipIf(isMac)('exits 2 and says why on another system', () => {
    const { status, stderr } = run('return 1;');

    expect(stderr).toContain('macOS');
    expect(status).toBe(2);
  });
});
