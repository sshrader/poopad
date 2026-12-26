# PoopPad

They're all sh*tcoins. Ours just admit it. Launch your own poop coin on **Raydium LaunchLab** or **pump.fun**, from your own wallet.

Status: **not yet run against a live network.** Test on devnet before mainnet.

## Railway

1. In Railway, choose **New Project**, **Deploy from GitHub repo**, and pick this repo.
2. Open the service's **Variables** tab. Railway suggests every variable in `.env.example`. Add them and replace `PASTE_ME` with your values. If the suggestions do not show, open **RAW Editor** and paste the file in.
3. Attach a **volume** to the service, mounted at `/data`. Without it, every redeploy wipes the coin list.
4. Under **Settings**, **Networking**, generate a domain.
5. Deploy, open `/admin` and sign in with your `ADMIN_TOKEN`. The setup check shows what is still missing.

`railway.json` is not used: Railway has retired it for new services, and it never held variables.

**Or from the command line**, which also makes the volume and an admin password: install the Railway CLI, then

    npm install --no-save railway
    railway login
    railway link
    railway config plan     # shows what would change
    railway config apply

This reads `.railway/railway.ts`. Then add your values in the Variables tab and generate a domain.

## Settings

| Name | Meaning |
|---|---|
| `CLUSTER` | `mainnet`; anything else is devnet |
| `ADMIN_TOKEN` | password for `/admin` |
| `RPC_URL` | private mainnet RPC, kept on the server |
| `DEVNET_RPC_URL` | private devnet RPC, kept on the server; the public one can refuse launches |
| `PINATA_JWT` | puts coin logos and metadata on IPFS through Pinata; needs permission to write files. Without it they stay on this server |
| `PINATA_GATEWAY` | your Pinata gateway domain, used in every coin's links; without it, Pinata's rate-limited public gateway is used |
| `PLATFORM_ID` | PoopPad's Raydium platform (create it on `/admin`) |
| `PLATFORM_WALLET` | receives PoopPad's share of pump.fun creator fees |
| `PUMP_PLATFORM_BPS` | that share in basis points, default 100 (1% of creator fees), at most 1000 |
| `PUBLIC_URL` | the site's https address, for your own domain; otherwise the Railway domain is used |
| `FOUNDER_WALLET` | its coins carry a founder badge |
| `TOKEN_CA`, `BLOCKED_WORDS` | optional |
| `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` | turn on AI ideas with Cloudflare Workers AI |
| `OPENAI_API_KEY` | turns on AI ideas with OpenAI, used only without the Cloudflare pair |
| `AI_DAILY_IDEAS`, `AI_DAILY_LOGOS` | site-wide daily caps |
| `CLOUDFLARE_TEXT_MODEL`, `CLOUDFLARE_IMAGE_MODEL`, `AI_TEXT_MODEL`, `AI_IMAGE_MODEL` | change the AI models |
| `DATA_DIR` | where coins and images are kept; defaults to the Railway volume, then `/data` |

## Run it yourself

    npm install
    npm run build     # bundles src/launch.js into dist/launch.js
    cp .env.example .env
    node --env-file=.env server.js     # http://localhost:3000
    npm test

## After launch

The **After Launch** menu on the form picks what opens when the coin lands: GMGN (the default), Padre or nothing. The choice is remembered. These sites only show mainnet coins.

## IPFS

Each coin's link points at your Pinata gateway, and that link cannot be changed after launch. Keep the files pinned, the gateway active and its address the same, or old coins lose their picture. The content itself is on public IPFS and stays reachable by its CID through any gateway while someone pins it.

## Fees

LaunchLab charges a protocol fee, a platform fee and a creator fee on each trade. Without `PLATFORM_ID`, launches use Raydium's own platform and PoopPad earns nothing. To earn the platform fee, connect your wallet on `/admin`, press **Create platform** (once per network), set `PLATFORM_ID` to the address shown and redeploy. A wallet can own only one platform, so if yours already has one from another launchpad, use a different wallet. Creator fees collect in one SOL vault per creator wallet and are claimed on the Creator Fees tab.

**pump.fun** has no platform fee setting. Instead each launch includes a creator fee split: the launcher keeps 99% of the coin's creator fees and `PLATFORM_WALLET` gets 1%. It is 1% of the creator fees, not 1% of trades. It sits in the same transaction as the launch when that fits (long names or links push it into a second transaction, approved at the same time), the pre-signing check (`src/guard-pump.js`) allows no other split, and the server will not list a launch without it. A split coin's fees wait in its own vault until someone presses **Pay out** (Creator Fees tab or `/admin`). The platform wallet's own launches have no split.

pump.fun launches use an address lookup table, which each wallet sets up once.

## How a launch works

1. The wallet signs a free sign-in message; the server opens a launch session for one coin.
2. The coin's logo, then its metadata, are pinned to IPFS through Pinata. If that fails, the launch stops before anything is signed.
3. The browser builds the launch with the Raydium or pump.fun SDK and checks it (`src/guard.js`, `src/guard-pump.js`): only this coin, and no more SOL than the first buy.
4. The launch is dry run, then the wallet approves it.
5. The server reads each launch from the chain before listing it.
