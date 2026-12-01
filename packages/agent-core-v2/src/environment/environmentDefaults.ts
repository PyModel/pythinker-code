import * as posixPath from 'node:path/posix';
import type * as win32Path from 'node:path/win32';

import type { HostEnvironmentInfo } from '#/os/interface/hostEnvironment';

import type { EnvironmentPath, EnvironmentWorkspaceMapper } from './environment';
import { EnvironmentError } from './environmentRegistry';

export function normalizeRemoteCwd(cwd: string): string {
  if (!posixPath.isAbsolute(cwd) || cwd.includes('\0')) {
    throw new EnvironmentError('environment.invalid_cwd', 'remote cwd must be an absolute POSIX path; relative paths and ~ are not expanded');
  }
  return posixPath.resolve(cwd);
}

export const DEFAULT_ENVIRONMENT_HOST: HostEnvironmentInfo = {
  osKind: 'unknown',
  osArch: 'unknown',
  osVersion: '',
  shellName: 'sh',
  shellPath: '/bin/sh',
  pathClass: 'posix',
  homeDir: '/',
};

type PathModule = typeof posixPath & typeof win32Path;

export function createEnvironmentPath(path: PathModule): EnvironmentPath {
  return {
    separator: path.sep as '/' | '\\',
    delimiter: path.delimiter as ':' | ';',
    isAbsolute: (value) => path.isAbsolute(value),
    join: (...paths) => path.join(...paths),
    relative: (from, to) => path.relative(from, to),
    resolve: (...paths) => path.resolve(...paths),
    basename: (value) => path.basename(value),
    dirname: (value) => path.dirname(value),
  };
}

export function createWorkspaceMapper(path: PathModule): EnvironmentWorkspaceMapper {
  return {
    mapRoots: (roots) => ({
      workDir: path.resolve(roots.workDir),
      additionalDirs: roots.additionalDirs?.map((root) => path.resolve(root)),
    }),
  };
}

export const POSIX_ENVIRONMENT_PATH: EnvironmentPath = createEnvironmentPath(posixPath);

export const POSIX_ENVIRONMENT_WORKSPACE: EnvironmentWorkspaceMapper =
  createWorkspaceMapper(posixPath);
