// SPDX-License-Identifier: Apache-2.0
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { packageAssessment } from '../interactive-maturity-model/package-assessment.mjs';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const target = 'wasm32-unknown-unknown';
execFileSync('cargo', ['build', '--release', '--locked', '--target', target, '--target-dir', 'target'], { stdio: 'inherit' });
mkdirSync('build', { recursive: true });
const wasm = 'build/maturity-rust.wasm';
copyFileSync('target/' + target + '/release/maturity_rust.wasm', wasm);
packageAssessment(wasm, '-rust');
