import { packageAssessment } from './package-assessment.mjs';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
mkdirSync('build', {recursive:true});
const wasm = 'build/maturity.wasm';
const env = {...process.env};
if (!env.BLOOD_WASM_LD) {
  try {
    const lib = execFileSync('rustc', ['--print','target-libdir'], {encoding:'utf8'}).trim();
    const ld = join(lib, '../bin/gcc-ld/wasm-ld');
    if (existsSync(ld)) env.BLOOD_WASM_LD = ld;
  } catch { /* Blood searches PATH for wasm-ld. */ }
}
execFileSync('blood', ['build','--emit','cdylib','--target','wasm32-unknown-unknown','-o',wasm], {env,stdio:'inherit'});
packageAssessment(wasm);
