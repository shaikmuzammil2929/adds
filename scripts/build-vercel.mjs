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

// 1. Build Business Portal -> dist/business
const bpDir = path.join(root, 'business-portal');
if (!fs.existsSync(path.join(bpDir, 'node_modules'))) run('npm install', bpDir);
run('npm run build', bpDir, { STATIC_EXPORT: 'true', BASE_PATH: '/business' });
fs.cpSync(path.join(bpDir, 'out'), path.join(distDir, 'business'), { recursive: true });

// 2. Build Admin Panel -> dist/admin
const adminDir = path.join(root, 'admin-panel');
if (!fs.existsSync(path.join(adminDir, 'node_modules'))) run('npm install', adminDir);
run('npm run build', adminDir, { STATIC_EXPORT: 'true', BASE_PATH: '/admin' });
fs.cpSync(path.join(adminDir, 'out'), path.join(distDir, 'admin'), { recursive: true });

// 3. Copy Logo & Generate Root Hub (dist/index.html)
const logoSrc = path.join(root, 'assets', 'ticketfree-logo.png');
if (fs.existsSync(logoSrc)) {
  fs.copyFileSync(logoSrc, path.join(distDir, 'logo.png'));
}

const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TicketFree — Create. Share. Go Live. Grow.</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: radial-gradient(circle at top left, #1c0e3c, #080817 60%);
      color: #ffffff;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .container {
      max-width: 880px;
      width: 100%;
      background: rgba(27, 20, 53, 0.85);
      border: 1px solid rgba(118, 43, 250, 0.4);
      border-radius: 28px;
      padding: 40px 28px;
      text-align: center;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
    }
    .logo { width: 112px; height: 112px; border-radius: 26px; margin-bottom: 18px; }
    h1 { font-size: 2rem; font-weight: 900; letter-spacing: 2px; margin-bottom: 8px; }
    .tagline { color: #B8B3CE; font-size: 1rem; margin-bottom: 32px; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      text-align: left;
    }
    .card {
      background: #100D27;
      border: 1px solid rgba(118, 43, 250, 0.35);
      border-radius: 18px;
      padding: 22px;
      text-decoration: none;
      color: inherit;
      transition: transform 0.15s ease, border-color 0.15s ease;
      display: block;
    }
    .card:hover { transform: translateY(-3px); border-color: #F025A8; }
    .badge {
      display: inline-block;
      font-size: 0.72rem;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 999px;
      margin-bottom: 10px;
      background: rgba(118, 43, 250, 0.28);
      color: #e9d5ff;
    }
    .card h2 { font-size: 1.15rem; margin-bottom: 6px; }
    .card p { font-size: 0.86rem; color: #B8B3CE; line-height: 1.45; }
    .footer { margin-top: 28px; font-size: 0.8rem; color: #B8B3CE; }
  </style>
</head>
<body>
  <div class="container">
    <img src="./logo.png" alt="TicketFree" class="logo" />
    <h1>TICKETFREE</h1>
    <p class="tagline">Create. Share. Go Live. Grow. — Unified Entertainment & Creator Commerce Platform</p>
    <div class="grid">
      <a href="/business" class="card">
        <span class="badge">WEB PORTAL</span>
        <h2>Business Portal</h2>
        <p>Create advertising campaigns, manage local shop catalogues, AI Studio jobs, and view analytics.</p>
      </a>
      <a href="/admin" class="card">
        <span class="badge" style="background: rgba(240, 37, 168, 0.25); color: #fbcfe8;">CONTROL CENTER</span>
        <h2>Admin Panel</h2>
        <p>17 operational modules: user/business verification, moderation, Earn challenges, Coin & payout ledger.</p>
      </a>
      <div class="card">
        <span class="badge" style="background: rgba(22, 140, 255, 0.25); color: #bae6fd;">ANDROID & iOS</span>
        <h2>Mobile App (Expo)</h2>
        <p>Run <code>cd mobile &amp;&amp; npx expo start</code> to launch the React Native app with all 12+ screens.</p>
      </div>
    </div>
    <p class="footer">Set <code>NEXT_PUBLIC_API_URL</code> in Vercel Environment Variables to connect to your deployed TicketFree Backend API.</p>
  </div>
</body>
</html>`;

fs.writeFileSync(path.join(distDir, 'index.html'), indexHtml, 'utf8');
console.log('\nVercel dist/ build completed successfully!');
