import { spawnSync } from 'node:child_process';

import { describe, expect, it } from 'vitest';

import { openFileCommandFor, openInAppCommandFor, revealFileCommandFor } from '../src/lib/fileLaunch';

const HOSTILE_POSIX_PATH = "/work/it's $(touch pwned) `id`; \"q\" & | > x.txt";

describe('fileLaunch', () => {
  describe.skipIf(process.platform === 'win32')('posix shell quoting', () => {
    it('passes a hostile path to the editor as one literal argument', () => {
      const cmd = openFileCommandFor(HOSTILE_POSIX_PATH, undefined, { EDITOR: 'printf %s' }, 'linux');
      expect(cmd.shell).toBe(true);
      const result = spawnSync('/bin/sh', { input: cmd.command, encoding: 'utf8' });
      expect(result.status).toBe(0);
      expect(result.stdout).toBe(HOSTILE_POSIX_PATH);
    });

    it('quotes the path and line target for code-style editors', () => {
      const cmd = openInAppCommandFor('vscode', HOSTILE_POSIX_PATH, { line: 12 }, 'linux');
      expect(cmd.shell).toBe(true);
      const quoted = cmd.command.slice('code -g '.length);
      expect(cmd.command.startsWith('code -g ')).toBe(true);
      const result = spawnSync('/bin/sh', { input: `printf %s ${quoted}`, encoding: 'utf8' });
      expect(result.stdout).toBe(`${HOSTILE_POSIX_PATH}:12`);
    });
  });

  describe('win32 explorer /select, quoting', () => {
    it('revealFileCommandFor quotes only the path and uses verbatim arguments', () => {
      const cmd = revealFileCommandFor('C:\\some dir\\sub\\file.txt', 'win32');
      expect(cmd.command).toBe('explorer.exe');
      expect(cmd.args).toEqual(['/select,"C:\\some dir\\sub\\file.txt"']);
      expect(cmd.windowsVerbatimArguments).toBe(true);
    });

    it('openInAppCommandFor (finder) quotes only the path and uses verbatim arguments', () => {
      const cmd = openInAppCommandFor(
        'finder',
        'C:\\some dir\\sub\\file.txt',
        { isDirectory: false },
        'win32',
      );
      expect(cmd.command).toBe('explorer.exe');
      expect(cmd.args).toEqual(['/select,"C:\\some dir\\sub\\file.txt"']);
      expect(cmd.windowsVerbatimArguments).toBe(true);
    });

    it('openInAppCommandFor (finder) opens directories without /select,', () => {
      const cmd = openInAppCommandFor(
        'finder',
        'C:\\some dir\\sub',
        { isDirectory: true },
        'win32',
      );
      expect(cmd.command).toBe('explorer.exe');
      expect(cmd.args).toEqual(['C:\\some dir\\sub']);
      expect(cmd.windowsVerbatimArguments).toBeUndefined();
    });

    it('drops a trailing backslash so it cannot escape the closing quote', () => {
      const cmd = revealFileCommandFor('C:\\some dir\\sub\\', 'win32');
      expect(cmd.args).toEqual(['/select,"C:\\some dir\\sub"']);
    });

    it('opens a file through explorer.exe, never through cmd.exe', () => {
      const cmd = openFileCommandFor('C:\\work\\a&calc.exe&b.txt', undefined, {}, 'win32');
      expect(cmd.command).toBe('explorer.exe');
      expect(cmd.args).toEqual(['"C:\\work\\a&calc.exe&b.txt"']);
      expect(cmd.windowsVerbatimArguments).toBe(true);
      expect(cmd.shell).toBeUndefined();
    });

    it('paths without spaces keep the same quoting', () => {
      const cmd = revealFileCommandFor('C:\\proj\\file.txt', 'win32');
      expect(cmd.args).toEqual(['/select,"C:\\proj\\file.txt"']);
      expect(cmd.windowsVerbatimArguments).toBe(true);
    });
  });
});
