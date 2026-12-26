// Optional: sets up the whole Railway project from the command line. See "Railway" in the README.
// Railway replaced railway.json with this file. Importing the repo in the dashboard does not read it.
import { defineRailway, github, preserve, project, service, volume } from 'railway/iac';

// preserve() keeps whatever value is set in Railway, so applying this again never overwrites your settings.
const KEEP = [
  'CLUSTER', 'RPC_URL', 'DEVNET_RPC_URL', 'PINATA_JWT', 'PINATA_GATEWAY', 'PLATFORM_ID', 'PLATFORM_WALLET', 'PUMP_PLATFORM_BPS', 'PUBLIC_URL', 'FOUNDER_WALLET',
  'TOKEN_CA', 'BLOCKED_WORDS', 'CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_API_TOKEN', 'OPENAI_API_KEY', 'AI_DAILY_IDEAS', 'AI_DAILY_LOGOS',
];

export default defineRailway(() => {
  const data = volume('poopad-data');
  const web = service('poopad', {
    source: github('sshrader/poopad', { branch: 'main' }),
    build: 'npm run build',
    start: 'npm start',
    healthcheck: '/api/health',
    volumeMounts: { '/data': data },
    env: {
      ...Object.fromEntries(KEEP.map((k) => [k, preserve()])),
      ADMIN_TOKEN: { generator: '${{secret(48)}}' }, // made once, then kept. Read it in the Variables tab.
    },
  });
  return project('poopad', { resources: [data, web] });
});
