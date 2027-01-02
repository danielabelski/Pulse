#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const LINT_CHECKS = [
  'lint:eslint',
  'lint:theme',
  'lint:copy',
  'lint:canonical-platforms',
  'lint:form-labels',
  'lint:table-rows',
  'lint:external-domains',
  'lint:planning-docs',
  'lint:feature-releases',
  'lint:shipped-docs-links',
  'lint:test-source-reads',
];

const cwd = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(cwd, 'package.json'), 'utf8'));
const scripts = pkg.scripts ?? {};
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function runCheck(name) {
  const command = scripts[name];
  if (typeof command !== 'string' || command.trim() === '') {
    return Promise.resolve({
      name,
      code: 1,
      stdout: '',
      stderr: `Missing package.json script: ${name}\n`,
    });
  }

  const nodeMatch = command.match(/^node\s+([^\s"'`$&|;<>]+)$/);
  const exe = nodeMatch ? process.execPath : npmCmd;
  const args = nodeMatch ? [nodeMatch[1]] : ['run', name];

  return new Promise((resolve) => {
    const child = spawn(exe, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
    const stdout = [];
    const stderr = [];
    child.stdout.on('data', (chunk) => stdout.push(chunk));
    child.stderr.on('data', (chunk) => stderr.push(chunk));
    child.on('error', (err) => {
      resolve({ name, code: 1, stdout: Buffer.concat(stdout).toString('utf8'), stderr: `${err.message}\n` });
    });
    child.on('close', (code, signal) => {
      const exitCode = code ?? (signal ? 1 : 0);
      const sigNote = signal ? `Terminated by signal ${signal}\n` : '';
      resolve({
        name,
        code: exitCode,
        stdout: Buffer.concat(stdout).toString('utf8'),
        stderr: Buffer.concat(stderr).toString('utf8') + sigNote,
      });
    });
  });
}

const results = await Promise.all(LINT_CHECKS.map(runCheck));
let failed = 0;

for (const result of results) {
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.code !== 0) {
    failed += 1;
    process.stderr.write(`Lint check failed: ${result.name} (exit ${result.code})\n`);
  }
}

process.exitCode = failed > 0 ? 1 : 0;
