import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

function run(cmd, cwd, env = {}) {
  console.log(`\n> [${path.basename(cwd)}] ${cmd}`);
  execSync(cmd, {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, ...env },
  });
}

function cleanNext(dir) {
  fs.rmSync(path.join(dir, '.next'), { recursive: true, force: true });
  fs.rmSync(path.join(dir, 'out'), { recursive: true, force: true });
}

// 1. Build Mobile-First Web App -> dist/
const webAppDir = path.join(root, 'web-app');
if (!fs.existsSync(path.join(webAppDir, 'node_modules'))) run('npm install', webAppDir);
cleanNext(webAppDir);
run('npm run build', webAppDir);
fs.cpSync(path.join(webAppDir, 'out'), distDir, { recursive: true });

// 2. Build Business Portal -> dist/business
const bpDir = path.join(root, 'business-portal');
if (!fs.existsSync(path.join(bpDir, 'node_modules'))) run('npm install', bpDir);
cleanNext(bpDir);
run('npm run build', bpDir, { STATIC_EXPORT: 'true', BASE_PATH: '/business' });
fs.cpSync(path.join(bpDir, 'out'), path.join(distDir, 'business'), { recursive: true });

// 3. Build Admin Panel -> dist/admin
const adminDir = path.join(root, 'admin-panel');
if (!fs.existsSync(path.join(adminDir, 'node_modules'))) run('npm install', adminDir);
cleanNext(adminDir);
run('npm run build', adminDir, { STATIC_EXPORT: 'true', BASE_PATH: '/admin' });
fs.cpSync(path.join(adminDir, 'out'), path.join(distDir, 'admin'), { recursive: true });

console.log('\nVercel dist/ build completed successfully!');
