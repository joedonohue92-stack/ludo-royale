# Ludo Lotus

Mobile-first, installable Ludo PWA with real-time rooms, matchmaking, play chips, cosmetics and provably fair dice. Play chips only: no cash-out.

## Run locally

```bash
npm ci
npm run build
npm start          # serves the PWA and Socket.IO on http://0.0.0.0:3000
```

For UI work, run `npm run dev` (Vite on port 5173) and point it at the API if needed.

```bash
npm test           # node:test integration + fairness tests
npm run typecheck
```

## Storage

- Profiles, friends, blocked players, purchases, moderation reports and live game/room snapshots live in SQLite (`data/ludo.sqlite`, WAL mode) through Node's built-in `node:sqlite` module (Node 24+).
- On first start, an existing `data/db.json` is migrated once and its bearer tokens are replaced with SHA-256 hashes. The old file is kept as `data/db.json.migrated`.
- **Go-live storage:** keep SQLite for launch. Run one paid, always-on instance with a persistent disk and set `DATA_DIR` to the mount path (on Render, mount the disk at `/data` and set `DATA_DIR=/data`). Do not put real player data on the free plan's temporary filesystem: it is wiped on every deploy, restart and spin-down. Schedule `npm run backup` and copy the backup files off the server; test `npm run restore` once before launch. Moving to another host then means copying the database folder and the same environment variables, with no code change.
- For multi-instance production, replace `server/db.ts` with a shared database (Postgres) and share live game/room snapshots across instances. A single instance with a disk does not need this.

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP + Socket.IO port |
| `DATA_DIR` | `./data` | SQLite directory (mount a volume in production) |
| `DB_FILE` | `ludo.sqlite` | SQLite file name inside `DATA_DIR`; backup and restore use it too |
| `NODE_ENV` | – | `production` turns test checkout off; it cannot be enabled in production |
| `TEST_PURCHASES_ENABLED` | on unless production | Test chip-purchase endpoint (`0` disables it; production ignores it) |
| `TEST_PURCHASE_DAILY_LIMIT` | `10` | Max test purchases per profile per 24 h |
| `DISCONNECT_GRACE_MS` | `90000` | Time a disconnected game seat is held before a bot takes over |
| `ROOM_RESERVE_MS` | `120000` | Time a disconnected private-room seat is held |
| `SEED_WAIT_MS` | `1200` | Seed ceremony window before roll 1 |
| `SESSION_TTL_DAYS` | `180` | Sliding session lifetime |
| `ALLOWED_ORIGINS` | same host | Comma-separated extra origins allowed for API/Socket.IO |
| `TRUST_PROXY` | – | Set `1` behind a TLS reverse proxy (enables HSTS + client IPs) |
| `GOOGLE_CLIENT_ID` | – | Google OAuth web client ID (Google sign-in turns on with the secret) |
| `GOOGLE_CLIENT_SECRET` | – | Google OAuth web client secret |
| `GOOGLE_REDIRECT_URI` | derived | Google OAuth callback URL (`https://your-domain/api/auth/google/callback`) |
| `MICROSOFT_CLIENT_ID` | – | Microsoft OAuth application client ID (Microsoft sign-in turns on with the secret) |
| `MICROSOFT_CLIENT_SECRET` | – | Microsoft OAuth client secret |
| `MICROSOFT_TENANT_ID` | `common` | Microsoft tenant: `common` accepts work, school and personal accounts |
| `MICROSOFT_REDIRECT_URI` | derived | Microsoft OAuth callback URL (`https://your-domain/api/auth/microsoft/callback`) |
| `APP_URL` | `RENDER_EXTERNAL_URL` (Render) or request host outside production | Public base URL used for OAuth callbacks and email links. In production, email links and OAuth callbacks return 503 until this or `RENDER_EXTERNAL_URL` is set, so a forged `Host` header cannot change a link |
| `RESEND_API_KEY` | – | Resend API key; password reset and verification emails turn on when this and `EMAIL_FROM` are set |
| `EMAIL_FROM` | – | Sender for password reset and verification emails, for example `Ludo Lotus <no-reply@your-domain>` (domain must be verified in Resend) |
| `EMAIL_REPLY_TO` | – | Optional reply-to address on password reset emails |
| `EMAIL_LOGO_URL` | – | Public `https://` logo for the email header slot (for example `https://<domain>/icon-192.png`); empty shows an initials tile |
| `EMAIL_HERO_IMAGE_URL` | – | Public `https://` wide image for the email hero slot; empty skips the slot |
| `EMAIL_FOOTER_LINE` | – | Company name and address line in the email footer; empty skips the line |
| `EMAIL_API_URL` | Resend API URL | Override for the email send endpoint (tests use a local capture server) |
| `ADMIN_TOKEN` | – | Password for the `/admin` moderation console and for managing moderator accounts; admin routes stay off while it is empty and no moderators exist |
| `SUPPORT_EMAIL` | – | Public support address shown in the app, on the legal pages, About and FAQ |
| `LOBBY_AD_IMAGE` | – | Lobby and in-game 320×50 direct-sponsor image path under `/ads/` (for example `/ads/lobby.jpg`; use 640×100 px or larger at 6.4:1) |
| `LOBBY_AD_URL` | – | `https://` landing page for the sponsor banner; both the image and URL must be set to turn it on |
| `LOBBY_AD_ALT` | `Sponsored offer` | Alt text for the sponsor advert image |
| `ADSENSE_CLIENT_ID` | – | Google AdSense client ID (`ca-pub-` followed by 16 digits); connects the site to AdSense: serves `/ads.txt` and puts the AdSense code on the guide and information pages only. The game app loads no Google display adverts |
| `ADSENSE_BANNER_SLOT_ID` | – | Numeric slot ID of a 320×50 AdSense display ad unit shown at the top and inside each guide/info page (only when `ADSENSE_CLIENT_ID` is set) |
| `ADSENSE_REWARDED_ENABLED` | – | Set `1` only after Google H5 Games Ads approval; makes Free Chips and extra-spin cards use two full real rewarded adverts instead of house bonus breaks. Keep it off for AdSense review |
| `ADSENSE_TEST_MODE` | – | Set `1` for local checks to show Google's mock rewarded ads; ignored in production |
| `BACKUP_DIR` | `$DATA_DIR/backups` | Where backup files are written (`data/backups` when `DATA_DIR` is unset) |
| `BACKUP_KEEP` | `14` | Number of recent backups to keep |
| `PUSH_ENABLED` | on | Set `0` to turn Web Push notifications off |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | generated once | Web Push signing keys (base64url P-256). Leave empty and the server makes a pair on first start and keeps it in the `meta` table. Changing them cancels all saved subscriptions |
| `VAPID_SUBJECT` | `mailto:` + `SUPPORT_EMAIL` | Contact address sent in Web Push tokens |
| `CRON_SECRET` | – | Optional shared secret for `POST /api/cron/daily-reminder`; the GitHub reminder workflow sends it as `x-cron-secret` when the `CRON_SECRET` Actions secret is set |
| `TURN_PUSH_DELAY_MS` | `4000` | Wait before a turn reminder goes to an offline player on their phone |
| `AD_MIN_MS`, `AD_MAX_MS`, `SPIN_AD_MIN_MS`, `SPIN_AD_MAX_MS`, `BOT_PACE`, `TURN_WAIT_MS`, `NO_MOVES_WAIT_MS`, `TURN_PASS_MS`, `TURN_PUSH_DELAY_MS` | normal | Test overrides for bonus-break and game timing |

`.env.example` lists every variable. The server reads them from the process environment. To load a local `.env` file, run `node --env-file=.env --import tsx server/index.ts`; with Docker, use `--env-file .env`.

## Game modes

- **Quick Match** is the only competitive mode. It needs 4 real players: the table starts as soon as the fourth player joins, and bots never fill a Quick Match seat. Each player pays the table entry (4 × entry makes the prize pool). First place takes the prize minus second place's entry, and second place gets their entry back. A finished Quick Match pays one credit for a second or third Free Chips claim that day (the first claim each UTC day is free).
- **Killer** is a rules set for every table type. Pick **Killer** in the lobby, then start a Quick Match, Play bots, private room or pass-and-play table. Jumped counters leave the game for good instead of returning to the yard. Star and start squares stay safe, and a jump still gives an extra roll. The game ends when every counter is home or removed. Most counters home wins, then most jumps, then fewest counters lost, then furthest remaining counters, then seat order. Bots can fill any open seat in Killer, and Play bots starts a free Killer game against three bots. The solo bot game pays the same 100-chip prize for the first win of each UTC day in Classic and Killer; both modes share the daily prize. Quick Match keeps Classic and Killer queues apart. A private Killer rematch keeps Killer mode and its bot seats.
- **Play bots** is free solo play against 3 bots: no entry fee and no level or chip gate. The first win each UTC day pays 100 chips. A loss does not use up the prize, and later games that day are free play with no prize. Solo games give XP and stats but no bonus-break credit. A table with one human and only bots has no turn timer: the game waits for the human on every turn.
- **Private room** is free for 2, 3 or 4 friends and has no rewards or stats. The host's **Fill empty seats with bots** switch adds a bot to every open seat when the game starts; the host can also add bots by hand. A private table with one human and only bots has no turn timer.
- **Pass and play** runs 2–4 people on one phone, with optional bots for open seats. There is no turn clock and no entry fee. The screen asks for the phone to be passed before each player's turn. No chips, XP or stats change hands. Local games close on leave or disconnect and are not restored after a restart.

The lobby shows a live **players online** count: every account with the app open right now, including players at a table. The count updates over the game socket when a player connects or leaves, and hides while the device is offline.

## Push notifications

The app sends Web Push notifications through its own sender (`server/push.ts`, RFC 8291 aes128gcm + VAPID), with no third-party push account. Players turn notifications on with the switch in Profile. The server stores each device subscription (up to 10 per profile; endpoints must be public `https://` addresses, and raw IP addresses and local or private host names are refused) and sends a notice for: your turn while you are offline at the table (once, 4 s after the turn starts), a friend coming online (at most once per pair every 12 hours), a new friend request, an accepted friend request, and the daily bonus reminder. Notification text uses the language chosen in the app. The subscription sends the device's language and time zone, and the server keeps both on the profile; a missing or unknown language uses English. On iPhone and iPad, Web Push works only after the app is added to the Home Screen (iOS 16.4+). When notifications are on, **Send test notification** under the switch sends one test alert to every subscribed device for that account (up to 5 tests per 10 minutes).

The daily bonus reminder goes out at or after 20:00 in the player's own time zone, at most once per local day. It is skipped when the player never claimed the bonus before, already claimed today's bonus, or is suspended. A missing or unknown time zone uses UTC. The reminder never goes out twice for the same local day, even if the sweep runs again in the evening.

`POST /api/cron/daily-reminder` runs the reminder sweep. Render's free plan has no cron jobs and sleeps after 15 minutes without traffic, so the GitHub Actions workflow `.github/workflows/daily-reminder.yml` calls the endpoint every hour at :17 UTC and can also be started by hand from the Actions tab. GitHub can delay a scheduled run by a few minutes under load; the server still sends the reminder later the same evening. The workflow retries a failed call up to six times, with waits of 15, 30, 60, 90 and 120 seconds, so a sleeping Render service can return 502 and wake before the run fails. Hourly calls keep the free Render service awake, so its SQLite data and push subscriptions survive between calls (about 744 of Render's 750 free instance hours in a 31-day month). A deploy still resets the data. GitHub turns off scheduled workflows after 60 days with no repository activity; it sends an email and the workflow can be re-enabled in the Actions tab. To lock the endpoint, set `CRON_SECRET` in Render and add the same value as an Actions secret named `CRON_SECRET`; set a repository variable `APP_URL` to change the target address.

## Reconnect policy

When a player disconnects from a live game, their seat is held for `DISCONNECT_GRACE_MS` (90 s by default). Auto-play covers their turns while they are offline. If they reconnect before the window ends, they get their seat back. After the window, a bot takes over the seat, the entry stays in the prize pool, one loss is recorded, and a fairness record is kept. The same idea reserves private-room seats for `ROOM_RESERVE_MS`. Private rooms are free to set up and play: no entry fee is charged, and private games give no XP or chip rewards and do not change player stats. After a private game ends, **Play again** opens a new free private room with the same table: the players still online and the bots from that game (Killer rematches keep Killer mode and bot seats). The person who taps it becomes the host. In Killer, a seat whose counters are all home or removed has no turns left, so it is never replaced by a bot; during a live Killer game, a disconnected human seat still passes to a bot after the grace period as in Classic.

## Text safety

Display names and table chat reject offensive words, including leet, stretched and spaced-out forms. Chat also rejects emails, phone numbers, links, social handles and contact requests. The rules live in `shared/safety.ts`; the server enforces them and the client shows the same messages instantly.

## Accounts, sign-in, recovery and data export

Guest sessions live on one device. In Profile, **Back up account** creates a 16-character recovery code (shown once, stored only as a one-way hash). **Restore account** on another device moves the profile there and signs out the old device. Creating a new code replaces the old one. Recovery attempts are rate-limited and old session tokens stop working after a restore. **Download my data** exports the profile, purchases and fairness history as JSON.

### Email, Google and Microsoft sign-in

The **Account** card in Profile lets a guest create an account with **any email address** and a password (8–128 characters, stored as a scrypt hash) without losing chips, level or friends. Gmail, Outlook, Yahoo, iCloud, company email and other providers all work. **Sign in** moves the device to an existing email account and signs out other devices. **Sign out** starts a fresh guest profile on the device, and signing out or switching accounts releases the old profile's queue, room or game seat at once. Privacy text, data export and account deletion include the email and sign-in links. Use the recovery code flow for extra backup. **Forgot password?** in the sign-in form sends a one-time reset link by email when email delivery is set up (see below). The link works for 30 minutes, works once, and a new request cancels older links. A successful reset signs in the device that opened the link and signs out every other device. The endpoint gives the same answer for every address, so it does not reveal which emails have accounts, and requests are rate-limited. The reset email is sent in the background, so a slow or down provider never delays the answer. Email verification is built too (see Email verification below).

Google sign-in is optional and the button stays disabled until `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set. In Google Cloud Console, create an OAuth client of type **Web application**, add the authorized redirect URI `https://your-domain.example/api/auth/google/callback` (use `http://localhost:3000/api/auth/google/callback` for local tests), then set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and either `GOOGLE_REDIRECT_URI` or `APP_URL`. Google returns a verified email address. The server links it to an existing Google or Microsoft sign-in with the same address, or to the current guest profile. It never merges into an email + password account, because those email addresses are not verified yet; that player signs in with email and password instead. OAuth state and one-time login codes are single-use and short-lived.

Microsoft sign-in is optional too. Set `MICROSOFT_CLIENT_ID` and `MICROSOFT_CLIENT_SECRET` to turn on **Continue with Microsoft** for Outlook, Hotmail, Live and Microsoft 365 accounts. In the Microsoft Entra admin center, open **App registrations → New registration → Web**, add the redirect URI `https://your-domain.example/api/auth/microsoft/callback` (use `http://localhost:3000/api/auth/microsoft/callback` for local tests), then set the keys and either `MICROSOFT_REDIRECT_URI` or `APP_URL`. `MICROSOFT_TENANT_ID` defaults to `common`; set your tenant ID to limit sign-in to one organisation. The server reads the account email from Microsoft Graph and links it to an existing Google or Microsoft sign-in with that address, or to the current guest profile. It never merges into an email + password account.

### Password reset email

Password reset by email is built in and stays off until an email provider is connected. It uses Resend's HTTPS API, so no extra package is needed:

1. Create a Resend account and add your sending domain under **Domains**. Add the DNS records Resend shows and wait until the domain is verified.
2. Create an API key under **API Keys**, then set `RESEND_API_KEY` and `EMAIL_FROM` (an address on the verified domain, for example `Ludo Lotus <no-reply@your-domain.example>`).
3. Set `APP_URL` to the public site address (Render sets `RENDER_EXTERNAL_URL` automatically) so reset links point at your domain. In production, email links are refused (503) until `APP_URL` or `RENDER_EXTERNAL_URL` is set, so a forged `Host` header cannot change the link. Optionally set `EMAIL_REPLY_TO`.
4. Deploy and check that `GET /api/config` shows `"passwordResetEnabled": true`. The **Forgot password?** link in Profile → Account → Sign in then becomes active.

The template lives in `server/emailTemplates/passwordReset.ts`. It has three optional slots that stay hidden while their variable is empty, so no broken images can appear:

| Slot | Variable | Notes |
| --- | --- | --- |
| Header logo | `EMAIL_LOGO_URL` | Public `https://` image (square works best, shown at 56×56). Without it, a purple tile with the brand initials fills the slot. |
| Hero image | `EMAIL_HERO_IMAGE_URL` | Public `https://` wide image (about 600×240) shown above the heading. |
| Footer line | `EMAIL_FOOTER_LINE` | Company name and postal address (up to 200 characters). |

`SUPPORT_EMAIL`, when set, adds a help contact line to the footer. The email copy uses the brand name `Ludo Lotus`; change `brandName` in the template to rename it. For local checks, point `EMAIL_API_URL` at a capture server.

### Email verification

Creating an email + password account sends a one-time verification link when email delivery is set (use the Resend setup above). The link points at `APP_URL` with `?verify_email=` and works once for 24 hours. Only a SHA-256 hash of the token is stored. Opening the link marks the email **Email verified** in Profile → Account; Google and Microsoft sign-in emails count as verified. Unverified accounts show **Email not verified** with a **Send verification email** button (at most 3 emails per 15 minutes per account). Sign-in does not wait for verification, so an email outage cannot lock players out. Sign-up does not wait for the verification email either: the server sends it in the background, so a slow or down email provider never delays creating an account. Confirm an email before you trust it for receipts or account notices. The email is rendered by `server/emailTemplates/verifyEmail.ts` and uses the same optional `EMAIL_LOGO_URL`, `EMAIL_HERO_IMAGE_URL` and `EMAIL_FOOTER_LINE` slots. `GET /api/config` reports `emailEnabled` when email delivery is set.

## Moderation console and suspensions

Set `ADMIN_TOKEN` to a long random value, then open `/admin`. The admin token opens the console and can add named moderator accounts (username plus a password of 10 or more characters). Each moderator signs in with their own details and gets a 12-hour session. Moderators can review and resolve or dismiss reports, search players, suspend a player for 1–365 days with a reason, and unsuspend them. Their username (`@name`) is saved on every report they handle and in the server log. Removing a moderator in the console ends their sessions at once. The console lists open, resolved and dismissed reports and searches players. Suspending a player removes them from live games (a bot takes over and the game counts as a loss), removes them from queues and rooms, and blocks new tables and chat until the suspension ends. Suspended players see a banner in Profile and get a notice in the app.

Moderation reports are stored in SQLite with status, handler and timestamp. Reports, profile and game data are kept until the account is deleted or no longer needed; see the Privacy Policy for the retention summary.

## Legal pages and support email

Public pages are served at `/privacy`, `/terms` and `/delete-account`. `/privacy` and `/terms` are linked from the legal modals in Profile. `/delete-account` is the public account deletion page for Google Play and for players without the app: the player enters the email address and password of an account, confirms, and the server erases the account with the same cleanup as in-app deletion (`POST /api/account/delete`, rate-limited). Guest accounts and Google/Microsoft accounts delete in the app (**Profile → Delete account**); the page explains this and shows the support contact for requests made without the app. Files live in `public/legal/` (`delete-account.html` and `delete-account.js`). Raw `/legal/*.html` templates return 404; the server renders the public routes with placeholders filled. Set `SUPPORT_EMAIL` to show a real contact address in the app and on the pages. The pages are clear starting templates; have a lawyer review them for your launch markets before you publish.

Guide and information pages are served at `/guides`, `/guides/how-to-play`, `/guides/ludo-rules`, `/guides/ludo-strategy`, `/guides/ludo-history`, `/guides/ludo-board`, `/guides/ludo-terms`, `/guides/ludo-odds`, `/guides/provably-fair-dice`, `/about` and `/faq`. Their HTML, shared CSS and the AdSense unit push script live in `public/content/` (`content.css`, `content-ads.js`). The server fills `{{ADSENSE_HEAD}}`, `{{AD_UNIT_TOP}}`, `{{AD_UNIT}}`, `{{SUPPORT_CONTACT}}`, `{{PAGE_URL}}` and `{{APP_ORIGIN}}` when it serves a page, and blocks raw `/content/*.html` and `/legal/*.html` requests. Only the eight guides, About and FAQ carry AdSense; the `/guides` hub and the 404 page are navigation pages with no ad code. The app's `index.html` holds a short crawlable intro inside `#root` that React replaces when the game starts. `/robots.txt` and `/sitemap.xml` are served by the server, and unknown paths return a real 404 page with status 404. The lobby footer links to How to play, Guides, About, FAQ, Privacy and Terms; the legal pages link to the new pages too.

## Adverts

The lobby and the game table each have one 320×50 mobile banner slot. A direct sponsor fills it; without a sponsor the slot stays hidden, so house promotions are never labelled as adverts. Google AdSense never fills the in-game banner. Google display and Auto ads run only on the server-rendered guide and information pages. This layout follows Google's AdSense policy "Google-served ads on screens without publisher content": the game app loads no AdSense tag for display ads, and the guide pages that carry AdSense have long original articles and two labelled 320×50 ad boxes (one at the top, one inside the article).

Free Chips pays 100 chips for each claim, up to three claims each UTC day. Each claim uses two cards (two bonus breaks or two rewarded adverts). The first claim of the day is free. The second and third claims each need one ad credit from a finished chip-table game.

The Free Chips and extra-spin reward cards have two modes:

- **Real adverts (AdSense rewarded on):** two opt-in rewarded adverts from Google H5 Games Ads. The button says **Watch 2 adverts** and tells the player the reward first. After the first advert, a prompt with a **Watch advert 2 of 2** button starts the second advert. Each advert needs its own tap because Google requires a separate opt-in for every rewarded advert and blocks an advert started inside another advert's callback. The reward is granted only after both adverts are watched to the end. An early close, a skipped second advert or an unavailable advert pays nothing. The app has no skip button; Google's advert window has its own close control, which the app cannot remove. All copy uses advert wording in every language.
- **House bonus breaks (default without real adverts):** two short house cards, labelled **Bonus break**, show real game features. No advert wording is used.

### Direct-sold sponsor banner

1. Add a 640×100 px (or 1280×200 px) JPG, PNG or WebP image under `public/ads/`. Keep the 6.4:1 ratio and keep key text away from the 8 px rounded corners. Use a file name without spaces.
2. Set `LOBBY_AD_IMAGE` to its path (for example `/ads/lobby-acme.jpg`), `LOBBY_AD_URL` to the sponsor's `https://` landing page and `LOBBY_AD_ALT` to a short description of the advert.
3. Restart or deploy. Both banners open the link in a new tab with `rel="sponsored"`. If the image fails to load, the slot hides.

The image is served from this site, so a sponsor-only setup loads no third-party ad script. The rewarded cards stay as bonus breaks unless H5 Games Ads rewarded adverts are also on.

### Google AdSense on the guide pages

AdSense is off until you add your account details. The game screens never show Google display adverts. The pages that carry AdSense are `/guides/how-to-play`, `/guides/ludo-rules`, `/guides/ludo-strategy`, `/guides/ludo-history`, `/guides/ludo-board`, `/guides/ludo-terms`, `/guides/ludo-odds`, `/guides/provably-fair-dice`, `/about` and `/faq` (HTML and CSS in `public/content/`). The `/guides` hub and the 404 page are navigation pages with no ad code.

1. Create an AdSense account for your site domain and verify ownership. Check that AdSense and H5 Games Ads accept a play-chip Ludo game in your markets.
2. Set `ADSENSE_CLIENT_ID` in the host environment and deploy. A valid client ID serves your publisher line at `/ads.txt`, relaxes the Content-Security-Policy for Google ad domains, and adds the AdSense page code (`google-adsense-account` meta tag and `adsbygoogle.js`) to the guide and information pages only. The game shell does not get the tag.
3. Optional explicit unit: create a display ad unit sized 320×50 and set its numeric slot ID as `ADSENSE_BANNER_SLOT_ID`. Each guide and information page then shows two labelled 320×50 units: one at the top under the site header and one inside the article. Without a slot ID no unit box is shown, and the script still loads on those pages for Auto ads. The server fills the `{{ADSENSE_HEAD}}`, `{{AD_UNIT_TOP}}` and `{{AD_UNIT}}` placeholders; `public/content/content-ads.js` asks for the fill for every unit and hides any box that no advert fills.
4. Apply for H5 Games Ads for the rewarded adverts. This is a separate application and approval is not guaranteed. Set `ADSENSE_REWARDED_ENABLED=1` only after approval. Until then the app loads no AdSense script and the reward cards stay as bonus breaks. Keep it off during AdSense site review.
5. Set up a Google-certified consent message (CMP) in AdSense for visitors in the EEA, UK and Switzerland before serving ads there. Update the Privacy Policy if your lawyer asks for more.
6. After deploy, check that `/guides/how-to-play` carries the AdSense script and `/` does not. In AdSense, open the policy issue and click **Request review**. Then test with real adverts on phones: guide-page fill and no fill, offline, the first and second rewarded adverts with the tap between them, early close on either advert, no advert available, all placements, and the language picker. Check that `GET /api/config` lists the active `ads` values.

How the switch works: with no valid AdSense or sponsor settings, the banners stay hidden, the CSP stays strict, the guide pages carry no ad code and `/ads.txt` returns 404. With a valid AdSense client ID, `/ads.txt` serves your publisher line, the CSP allows Google ad domains, guide pages carry the AdSense page code, and the privacy page covers ad-network data. The in-game sponsor banner shows only when `LOBBY_AD_*` is set; a valid AdSense client ID does not fill it. Rewarded adverts run in the app only when `ADSENSE_REWARDED_ENABLED=1`, and only then does the app load the AdSense tag for H5 Games Ads. Google changes its ad domains over time; if the browser console reports a blocked ad request, add the reported domain to the allowlist and retest. `ADSENSE_TEST_MODE=1` shows Google's mock rewarded ads for local UI checks only (it also needs rewarded on); production always ignores it.

## Backups, logs and restarts

```bash
npm run backup                      # copy in data/backups, or $DATA_DIR/backups when DATA_DIR is set
npm run restore -- "<backup-file>"  # stop the server first; copies the database first
```

- `npm run backup` runs `VACUUM INTO`, checks `PRAGMA integrity_check`, and keeps the newest `BACKUP_KEEP` files in `$DATA_DIR/backups` (default `data/backups`). Run it on a timer (cron or your host's scheduler) and copy backups off the server. Test a restore before launch; restore checkpoints WAL data into the safety copy first and stops if the database is busy.
- Prefer a graceful stop (`SIGTERM`/`SIGINT`) so live games and rooms are persisted; restore skips nothing and the server resumes saved snapshots.
- Server events are one JSON object per line on stdout (`logEvent`). Ship stdout to your host's log viewer. Malformed requests, rate limits, origin rejects, admin actions, account recoveries and client errors (`POST /api/client-error`) are logged there.
- `GET /api/health` and `GET /api/ready` are ready for uptime checks and the Docker health check.

## Docker

```bash
docker build -t ludo-royale .
docker run -p 3000:3000 -v ludo-data:/app/data ludo-royale
```

## Deploy on Render (free plan)

`render.yaml` in the repo root is a Render Blueprint that runs the game as a Node web service on the free plan:

| Setting | Value |
| --- | --- |
| Runtime | Node (`NODE_VERSION=24`) |
| Build command | `npm ci --include=dev && npm run build` |
| Start command | `npm start` |
| Health check | `/api/ready` |
| Environment | `NODE_ENV=production`, `TRUST_PROXY=1` |
| Region | `oregon` (change it in `render.yaml` before Apply if you want: `ohio`, `virginia`, `frankfurt`, `singapore`) |

Steps:

1. Put this folder in a GitHub repository. Render deploys the repository's default branch.
2. In Render, choose **New → Blueprint**, pick the repository, and click **Apply**.
3. Wait for the first deploy to finish. Render shows the public address: `https://<service-name>.onrender.com` (for example `https://ludo-royale.onrender.com`).

The server reads `PORT` from the host, listens on `0.0.0.0`, and uses Render's `RENDER_EXTERNAL_URL` as the app address when `APP_URL` is not set.

Free plan limits:

- **No disk.** The SQLite file is on the temporary filesystem. Every deploy, restart or spin-down erases all profiles, chips and live games. A returning player gets a new guest profile.
- **Sleep.** The service stops after 15 minutes with no traffic. The next visit takes about one minute while it starts again.
- **Reminder workflow.** `.github/workflows/daily-reminder.yml` calls the service every hour, so the service stays awake and keeps its data between calls. This uses about 744 of Render's 750 free instance hours in a 31-day month. Disable the workflow in the Actions tab if you need those hours for other services; without it, the service sleeps and daily bonus reminders are not sent.
- **No payments in v1.** The client hides the Coin Shop chip packs, the Lotus Garden and paid Mega Wheel offers behind the `PAYMENTS_ENABLED` switch in `src/lib/features.ts` (set to `false`). Test checkout is off in production (`TEST_PURCHASES_ENABLED`), so chip packs cannot be bought.
- **No real adverts by default.** Without a direct sponsor or AdSense IDs, the lobby and game-table banners stay hidden and the reward cards use house bonus breaks (see Adverts). Set the advert environment variables to show real adverts.
- **Sign-in.** Email sign-up works with no keys. Google and Microsoft sign-in stay off until their keys are added. Password reset and verification emails stay off until `RESEND_API_KEY` and `EMAIL_FROM` are set.
- To keep data, move to a paid instance with a disk mounted at `/data` and set `DATA_DIR=/data` (see Storage).

## Before a paid launch

See [`GO-LIVE.md`](GO-LIVE.md) for the full go-live checklist, with owners and status.

Still open after the code changes in this repo:

- **Real payments:** the v1 client hides the Coin Shop, chip packs, Lotus Garden promotions and paid Mega Wheel offers behind `PAYMENTS_ENABLED` (`false` in `src/lib/features.ts`). The screens, checkout dialogs, promotions and copy stay in the client, and the test-checkout and Lotus Garden code stays on the server for tests and later work. The app does not collect or store card data, and it must stay that way. Before you sell chips or spins, connect a payment provider to the kept payment screens, set `PAYMENTS_ENABLED = true` and follow these rules: on iOS and Android, sell digital chips and spins through Apple In-App Purchase and Google Play Billing, and verify each store receipt on the server (App Store Server API, Google Play Developer API) before you grant chips. On the web, use a provider's hosted checkout page (for example Stripe Checkout), so card numbers go straight to the provider and never touch this server. Grant chips only from a signature-verified webhook, once per provider transaction id (a unique index, as `idempotencyKey` does for the test checkout). Take prices and chip amounts only from the server catalog. Store only provider ids and amounts, never card numbers or CVC. Handle refunds and chargebacks by revoking chips. Add the provider's domains to the CSP only if embedded card fields need it. Keep `TEST_PURCHASES_ENABLED` unset; production ignores it. Test checkout shows fixed local price points for 23 currencies (for example $0.99, £0.99, €0.99, ₹99, ¥150) with a currency picker, in the style of app-store price tiers. Choose a provider that accepts play-chip sales in each market.
- **Email verification:** built and ready when `RESEND_API_KEY`, `EMAIL_FROM` and `APP_URL` are set (see Email verification). Sign-up sends the verification link in the background, so a slow or down email provider never delays account creation. Sign-in does not wait for verification. A player can still register an address they do not own until they open the link, so offer features that need a trusted address only to verified emails. Accounts with a password are never merged with Google or Microsoft sign-in by email, so an unverified address cannot be used to take over an existing password account.
- **Push notifications:** Web Push now works for the installed PWA. Notification text and UI strings are translated into every app language. A native store build needs APNs/FCM instead of Web Push. Set your own `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` so subscriptions survive a move between hosts.
- **Real adverts:** the direct-sponsor and Google AdSense code is built (see Adverts and section 4 of `GO-LIVE.md`). To go live with real adverts, add the account IDs, set the environment variables, confirm `/api/config` and `/ads.txt`, and test live adverts on phones. Without them the banner hides and the reward cards stay as bonus breaks.
- **Hosting setup:** paid always-on instance with a persistent disk mounted at `/data` and `DATA_DIR=/data`, domain, HTTPS, `TRUST_PROXY=1`, `ALLOWED_ORIGINS`, `APP_URL` (or `GOOGLE_REDIRECT_URI`), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM` (plus optional `EMAIL_LOGO_URL`, `EMAIL_HERO_IMAGE_URL`, `EMAIL_FOOTER_LINE`), `ADMIN_TOKEN`, `SUPPORT_EMAIL`, backup timer with off-server copies, uptime alerts and log shipping are deployment steps.
- **Multiple app instances:** move from single-node SQLite and in-memory live state to Postgres and a shared Socket.IO adapter (Redis) before running more than one server.
- **Store packaging:** native wrapper/TWA, in-app purchase for digital chips, and store policy checks for play-chip games and random paid items.
- **Legal review and real-device testing:** have a lawyer review the legal templates and check iOS Safari and Android Chrome (install, background timers, network drops, reconnect).
- **Moderation at scale:** add more languages/terms to `shared/safety.ts` if needed and set a report review rota. Named moderator accounts are in place; each moderator signs in with their own username and password.
