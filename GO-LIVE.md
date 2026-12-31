# Go-live checklist

Last updated: 2026-12-31. Code on `main`.

This file is the one list of everything asked about getting Ludo Lotus live, and what is
still open. It lives in the repo so it stays with the project. Tick an item with `[x]` only
when it is done in the real world.

- **(you)** = needs your account, money or decision.
- **(me)** = code or docs I can do.
- **(both)** = needs both.
- **[later]** = not a launch blocker; needed only at a larger scale (thousands of users).

## 1. Hosting, data storage and backups

Queries: "change the storage to something permanent so players keep info though the server
restarts every 15 mins" and "I want the best set up for go live" (27 Dec); "publish to a
public link" (26 Dec); "next steps to launch" (25 Dec); technical audit (24 Dec).

Done:

- [x] One Node server with SQLite (WAL) holds everything: profiles, email accounts,
      sessions, reset tokens, purchases, push subscriptions, moderation, live games.
      `DATA_DIR` sets the folder. No code change is needed to move to another host.
- [x] Runs on the Render free plan at https://ludo-royale-fjti.onrender.com.
- [x] Health checks: `GET /api/health` and `GET /api/ready`. Server logs are JSON lines on
      stdout. Graceful stop saves live games and rooms; restore brings them back.
- [x] Decision: keep SQLite for launch. Data loss now comes only from the free plan's
      temporary disk, not from the database choice.
- [x] **Reminder workflow retries (31 Dec):** six attempts with waits of 15, 30, 60,
      90 and 120 seconds, so a sleeping Render service can wake after a 502. **(me)**

Open:

- [ ] **Paid always-on host with a persistent disk.** Upgrade the Render service (or use
      another host), mount the disk at `/data`, set `DATA_DIR=/data`. Until then every
      deploy or restart wipes all players and accounts. **(you)**
- [ ] **Own domain and HTTPS.** The app works on the Render address, but a custom
      domain is recommended before launch and store release. No server data moves: the
      new domain points to the same Render service and database. **(you + me)**
  - [ ] Buy a domain from a seller such as Cloudflare or Namecheap. **(you)**
  - [ ] In Render, open the service, go to **Settings → Custom Domains**, and add the
        domain. **(you)**
  - [ ] At the domain seller, add the DNS records Render shows. These settings point
        the domain to Render. Wait from a few minutes to a few hours for the domain to
        verify and Render to add HTTPS. **(you)**
  - [ ] In Render, set `APP_URL` to `https://<your-domain>` in Environment and deploy.
        This sets email links and sign-in callback links. Add the old origin to
        `ALLOWED_ORIGINS` only if the app is opened from another web origin. **(you)**
  - [ ] In GitHub, go to **Settings → Secrets and variables → Actions → Variables** and
        set `APP_URL` to the new address, so the hourly reminder calls the new domain.
        **(you)**
  - [ ] Google / Microsoft sign-in (when turned on): in each console, add
        `https://<your-domain>/api/auth/google/callback` and
        `https://<your-domain>/api/auth/microsoft/callback`. Keep the old callback
        addresses while the old address works. **(you + me)**
  - [ ] Email (Resend, when turned on): add and verify the new domain at Resend, then
        set `EMAIL_FROM` to a sender address on it. **(you)**
  - [ ] AdSense: add the new domain as a new site, check `/ads.txt` on it (the app
        serves it when `ADSENSE_CLIENT_ID` is set), verify it, and click **Request
        review**. Update the site address in the consent message and the privacy policy
        URL (section 5). Keep the old site; do not remove it. The new domain needs its
        own review, which can take days to a few weeks. **(you)**
  - [ ] Decide whether the old `onrender.com` address stays on beside the new one. It
        can keep working; turn it off only when you are ready. Guest accounts and
        installed apps stay tied to the old address, so move before players arrive.
        **(you)**
- [ ] **Backups:** run `npm run backup` on a timer, copy backup files off the server, set
      `BACKUP_KEEP`. **(you)**
- [ ] **Test a restore once** before launch: `npm run restore -- "$DATA_DIR/backups/<file>"`
      (default `data/backups/<file>`). **(you + me)**
- [ ] **Uptime alerts, log shipping and error tracking.** **(you)**
- [ ] **Set your own push keys:** `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`,
      so saved push subscriptions survive a host move. **(you)**
- [ ] **Optional reminder lock:** set `CRON_SECRET` in Render and as a GitHub Actions
      secret. **(you)**
- [ ] **[later] Postgres + shared Socket.IO adapter (Redis)** before running more than one
      server instance. One server with a disk does not need this.

## 2. Accounts, emails and password safety

Queries: "is the email and password data stored securely? do I need to do anything more
to ensure accounts aren't hacked?" and "forgot password process + email template" (27 Dec);
"does email registration work? do I need Google Play / App Store sign-in?" (27 Dec);
"remove all mention of test environment / test payments" (26 Dec); "security around
payments and card information" (26 Dec).

Done:

- [x] Passwords are stored only as scrypt hashes with a random salt. Session tokens are
      stored only as SHA-256 hashes. Sign-in errors do not say whether the email or the
      password was wrong. If the email belongs to a Google or Microsoft sign-in account,
      the server names that provider so the player can use the right button.
- [x] Rate limits on sign-in, recovery and password reset. Forgot-password gives the same
      answer for every address and sends the email in the background, so neither the reply
      nor its timing reveals which emails have accounts.
- [x] 16-character recovery code (hashed), data export, account deletion in the app,
      sign out of other devices.
- [x] Google and Microsoft sign-in never merge into an email + password account, because
      emails are not verified yet. This closes the account-takeover route. Test added.
- [x] Email + password sign-up and sign-in work on the live site (tested end to end).
- [x] **Forgot password is built:** one-time link, 30 minutes, only the token hash is
      stored, rate-limited, translated in all 13 languages. Email template is ready with
      logo, hero image and footer slots. It stays off until an email provider is set.
- [x] Answer: Google Play Games / Google sign-in is not required for Android. Apple does
      not require Sign in with Apple when only email + password is offered.
- [x] **Public web page for account deletion is built:** `/delete-account` deletes an
      email + password account without opening the app (email, password, then confirm) and
      lists what is deleted and kept. Guest accounts and Google/Microsoft accounts delete
      in the app; the page shows the support contact for requests made without the app.
      **(me)**
- [x] **Email verification is built:** creating an email + password account sends a
      one-time verification link (24 hours, single use) in the background, so a slow or
      down email provider never delays sign-up. Profile shows **Email verified** or
      **Email not verified** and a **Send verification email** button; Google and
      Microsoft emails count as verified. Sign-in does not wait for verification. Send
      one real verification email after Resend is connected. **(me)**

Open:

- [ ] **Connect email delivery (Resend).** Create a Resend account, add and verify the
      sending domain (DNS records), set `RESEND_API_KEY`, `EMAIL_FROM` and `APP_URL`.
      Check `/api/config` shows `"passwordResetEnabled": true` and `"emailEnabled": true`,
      then send one real reset email and one real verification email to yourself. Until
      then no reset or verification email can go out. **(you)**
- [ ] **Email images:** add `EMAIL_LOGO_URL`, `EMAIL_HERO_IMAGE_URL` and
      `EMAIL_FOOTER_LINE` when the logo and images exist. Empty slots stay hidden. **(you + me)**
- [ ] **Google / Microsoft sign-in keys** (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
      `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`) are not set; both buttons are off
      on live. Optional: email + password is enough to launch. If kept on iOS, add
      Sign in with Apple (App Store rule 4.8). **(you — decision + keys; me — Apple sign-in)**
- [ ] **Protect the accounts around the app:** two-step login for GitHub, Render and
      Resend. Long random `ADMIN_TOKEN`. Keep keys out of files and chat. **(you)**
- [x] **Dependency check (28 Dec):** the full `npm audit` shows 0 vulnerabilities, and
      `npm audit --omit=dev` shows 0 production vulnerabilities. CI and Render run Node 24,
      and `package-lock.json` is pinned with `npm ci`. CI uses `actions/checkout@v7` and
      `actions/setup-node@v7`, so its runs no longer show the Node 20 warning. **(me)**
- [x] **Dev-only dependency findings (28 Dec):** upgraded `sharp` to 0.35.6 for the icon
      script (`npm run icons` passes), and added an npm `override` so `glob` 14.0.9 is used
      under `workbox-build` with patched `minimatch` 11.0.28 (`npm run build` passes). The
      four old findings are gone. These build tools do not ship to players. **(me)**
- [x] **Server-side block filter (28 Dec):** a blocked player's table chat and emoji are
      filtered on the server before they reach the blocker. Reloading the table also
      leaves blocked messages out of the chat history. Test added. **(me)**
- [x] **Sign-out seat cleanup (28 Dec):** signing out or switching accounts releases the
      old profile's queue, room and game seat at once, and a bot takes over a live game
      seat right away. Other open tabs follow the new session. Test added. **(me)**
- [ ] **[later] Player two-factor login**, shared rate-limit store for more than one
      server. Note: the session token is in browser `localStorage`, so review the CSP
      before adding any third-party script.

## 3. Payments and card safety

Queries: coin shop and offers (25 Dec); "any changes needed from a security perspective,
particularly around payments and card information?" (26 Dec); "remove test payments
mentions" (26 Dec); "hide the Coin Shop chip packs and Vault promise for a v1 launch
without payments, and tell me what still needs my decision" (27 Dec); audits (24 and 27 Dec).

Done:

- [x] **v1 without payments:** the Coin Shop tab, chip packs, Lotus Garden header, ribbons,
      locked Lotus Garden items and links, and paid Mega Wheel offers are hidden by the
      `PAYMENTS_ENABLED` switch in `src/lib/features.ts` (set to `false`). Earned Mega
      spins still work. The chip balance is display-only. The shop shows only Boards,
      Dice and Avatars. The Coin Shop screen, its checkout dialog, the Lotus Garden promotions
      and the payment copy stay in the client behind the switch, so payments can be
      turned back on later.
- [x] Test checkout is off in production (`testCheckout: false`). No "test checkout" text
      is left in the app. Test-checkout and Lotus Garden code stay on the server. With
      `PAYMENTS_ENABLED` off, no client screen calls them. **(me)**
- [x] The app never collects, sends or stores card numbers, CVC or bank details. It is
      play chips only; chips have no cash value and cannot be cashed out.
- [x] **Paid screens checked (28 Dec):** with `PAYMENTS_ENABLED` set to `true` for a local
      test, the Coin Shop, Mega Wheel card, checkout dialog, Lotus Garden card and links, and the
      Boards and Avatars tabs fit 320×568 and 430×932 screens. They also fit in Spanish at
      320×568. No sideways overflow and no page errors. The switch is back to `false`. **(me)**

Open:

- [ ] **Decide v1 payments:** launch without paid chips (current state) or build real
      payments. **(you — decision)**
- [ ] **Real payments, if chosen:**
  - [ ] iOS: Apple In-App Purchase (StoreKit) and App Store Server API receipt check. **(me + you)**
  - [ ] Android: Google Play Billing and Google Play Developer API receipt check. **(me + you)**
  - [ ] Web: hosted checkout (for example Stripe Checkout). Card numbers go straight to
        the provider and never touch this server. Grant chips only from a
        signature-verified webhook, once per transaction id. Store only provider ids and
        amounts. Refunds and chargebacks revoke chips. **(me + you)**
  - [ ] Connect the payment provider to the kept payment screens, then set
        `PAYMENTS_ENABLED = true` in `src/lib/features.ts` to bring back the Coin Shop,
        chip packs, Lotus Garden and paid Mega Wheel offers. Add Mega spin odds where needed.
        Keep `TEST_PURCHASES_ENABLED` unset. **(me)**
- [ ] **Check the provider and stores** accept play-chip sales in each market. Paid
      random Mega spins count as loot boxes. **(you)**
- [ ] **Open decisions from 27 Dec:**
  - [ ] Broke players: a player under 100 chips waits for the daily bonus, the wheel, the
        first daily Play bots win or ad credits. Keep this, or add a free refill? **(you)**
  - [ ] Lotus Garden and Mega Wheel: retire for v1, make earnable later, or bring back with
        payments? **(you)**
  - [x] Keep the Coin Shop, Lotus Garden and test-checkout code in place so purchases can be
        turned on when payments are ready. **(you — decided 28 Dec)**

## 4. Adverts and earning money

Queries: watch adverts for chips (25 Dec); advert for an extra daily spin (26 Dec);
economy and advert review (26 Dec); "how do I connect a real ad network so it can start
earning money?" (26 Dec); banner size in the game (27 Dec); "resize the ad banner in the
lobby, make it suitable and ready for a go-live proper ad" (27 Dec); in-game banner (27 Dec).

Done:

- [x] One 320×50 mobile banner slot in the lobby and one at the top of the game table.
      A direct sponsor can fill them. With no sponsor the slot stays hidden, so no house
      promo is labelled as an advert. Google AdSense display adverts do not run in the game
      app (29 Dec policy fix).
- [x] Direct-sold sponsor is ready: put a 640×100 (or 1280×200) image in `public/ads/`,
      set `LOBBY_AD_IMAGE`, `LOBBY_AD_URL` and `LOBBY_AD_ALT`. It opens in a new tab with
      `rel="sponsored"`. A direct sponsor fills the banner. If the image fails, the slot
      hides; AdSense never fills the in-game banner (29 Dec policy fix).
- [x] **Google AdSense is built behind switches (28 Dec; guide-page layout 29 Dec).**
      A valid `ADSENSE_CLIENT_ID` connects the site to AdSense: `/ads.txt` serves the
      publisher line and the AdSense page code goes on the guide and information pages
      only (`/guides/how-to-play`, `/guides/ludo-rules`, `/guides/ludo-strategy`,
      `/guides/ludo-history`, `/guides/ludo-board`, `/guides/ludo-terms`,
      `/guides/ludo-odds`, `/guides/provably-fair-dice`, `/about`, `/faq`). With
      `ADSENSE_BANNER_SLOT_ID` set, each of those pages shows two labelled 320×50 units:
      one at the top under the site header and one inside the article. The game app loads no Google display or Auto ads: the tag loads
      in the app only when `ADSENSE_REWARDED_ENABLED=1` (H5 Games Ads rewarded adverts),
      which stays off until Google approves H5 Games Ads. Then Free Chips and the extra
      spin use two real opt-in rewarded adverts: the player taps for each advert, because
      Google requires a separate opt-in tap for every rewarded advert and blocks a second
      advert started inside an ad callback. The reward is paid only after both adverts are
      reported watched to the end; an early close, a skipped second advert or an
      unavailable advert pays nothing. The app has no skip button; Google's advert window
      has its own close control, which the app cannot remove. When AdSense rewarded is
      off, the cards stay as house bonus breaks. All 13 languages have both advert and
      bonus-break copy. `/ads.txt` is served and the CSP/COOP allow Google ad domains
      while a valid client ID is set; `/api/config` reports `ads`. Privacy Policy and
      Terms cover ad-network data, cookies and consent. Typecheck, build, i18n tests and
      the server advert tests pass. **(me)**
- [x] **AdSense policy fix: ads only on publisher-content pages (29 Dec).** AdSense
      reported "Google-served ads on screens without publisher content" for
      `ludo-royale-fjti.onrender.com`. The old build loaded the AdSense script in the
      game app (a single-page game with an empty HTML shell and no content pages), so
      Google could serve ads on game screens and navigation screens. Fix: the game no
      longer loads the AdSense tag for display or Auto ads (the in-game banner is direct
      sponsor only); AdSense runs only on ten new guide and information pages with
      original text (about 600–1,500 words each) and two labelled units (top of the page
      and inside the article);
      the app's `index.html` has a crawlable intro and links to the guides; the lobby
      footer links to How to play, Guides, About, FAQ, Privacy and Terms; the legal pages
      link to the new pages; `/robots.txt`, `/sitemap.xml` and a real 404 page (status
      404, no ads) replace the old fallback that returned the app shell with status 200
      for every unknown URL; raw `/content/*.html` templates return 404; the service
      worker does not answer guide URLs with the game shell; the Privacy Policy explains
      that AdSense runs only on guide pages. Server tests cover the new routes, the 404,
      robots/sitemap and that the game shell has no AdSense code while guide pages do.
      **(me)**
- [x] "Free Chips" reward: take 2 short house bonus breaks (about 20–30 seconds each),
      or in real-ad mode watch two rewarded adverts, for 100 chips. The first claim each
      UTC day is free. The second and third claims each need a credit from a finished
      paid game (28 Dec change). Three claims a day at most. The extra-spin offer
      gives one extra daily spin (2 house cards, or two rewarded adverts in real-ad mode).
- [x] Economy: 500 starting chips, login calendar, daily wheel, level-up chips, low-chip
      reward button.

Open:

- [x] **Launch without real adverts: no fake advert labels (28 Dec).** Without a sponsor
      or AdSense IDs, the lobby/table banner is hidden and the reward cards are labelled
      **Bonus break** with real house cards (Daily bonus, Private room, Fair dice). **(me)**
- [ ] **Connect real adverts (optional before launch).** Pick one path or both: **(you)**
  - [ ] Direct-sold banner only: send the image and link, set the three `LOBBY_AD_*`
        env vars. Rewarded cards stay as bonus breaks unless AdSense rewarded is also on. **(you)**
  - [ ] Google AdSense: set `ADSENSE_CLIENT_ID` in Render, then in AdSense choose
        "Ads.txt snippet" and click Verify; the site already serves your publisher line
        at `/ads.txt`. Optional: create a 320×50 display unit and set `ADSENSE_BANNER_SLOT_ID` so the guide pages show
        two labelled 320×50 units, one at the top and one inside the article (Auto ads
        also need no slot). Apply for H5 Games Ads (approval
        is not guaranteed) and set `ADSENSE_REWARDED_ENABLED=1` only after approval. Set
        up a Google-certified consent message (CMP) for EEA/UK/Switzerland visitors with
        the final game name, logo and privacy policy URL (see section 5), pass the policy
        check for a play-chip Ludo app in each target market, and check `/api/config`
        shows the `ads` values. **(you)**
- [x] **AdSense review requested (31 Dec 2026):** the policy issue was confirmed fixed
      and **Request review** was clicked after the new build went live. Keep
      `ADSENSE_REWARDED_ENABLED` unset until H5 Games Ads is approved. `SUPPORT_EMAIL`
      is set to the temporary plus-address (section 6). **(you — done 31 Dec)**
- [ ] **Set up Google vignette ads (after the site is approved):** vignette ads are the
      full-screen ads inside Auto ads. They cannot be turned on until your site has
      **Ready** status on the AdSense **Sites** page and appears under **Ads → By site**.
      After the review passes, open **Ads → By site → Edit**, turn on **Auto ads**, open
      **Overlay formats**, select **Vignette ads**, and click **Apply to site**. Set the
      frequency (default 10 minutes, range 1 minute to 1 hour) and choose whether they
      show on desktop screens wider than 1000 pixels. Check on a phone that a full-screen
      ad appears between page loads, that the close and back controls work, and that it
      respects the frequency. **(you)**
- [ ] **Live-ad check after the fix is deployed:** test in Chrome and Safari on phones:
      the guide pages load AdSense and fill or hide the unit cleanly; the game lobby and
      table make no Google ad requests while rewarded adverts are off; then, after H5
      Games Ads approval, test the first rewarded advert, the tap between the two adverts,
      the second rewarded advert, early close on either advert, no advert available, all
      placements and languages. Check the console for CSP-blocked Google domains and add
      any new domain to the allowlist in `server/index.ts`. `ADSENSE_TEST_MODE=1` shows
      Google mock rewarded ads for local checks only. Have the updated Privacy Policy and
      consent flow reviewed by a lawyer. **(me + you)**

## 5. App Store and Google Play launch

Queries: "long term aim is Google Play and Apple store" (26 Dec); competitor analysis
(26 Dec); commercial launch audit for 10,000+ daily users (24 Dec); "next steps towards
getting this live on the App Store" (27 Dec); push notifications and WhatsApp share
(26–27 Dec).

Done:

- [x] Installable, offline-capable PWA with app icons and a 1024×1024 App Store icon with
      no transparency (`design/app-store-icon-1024.png`).
- [x] Web Push notices: your turn while offline, friend online, friend request, accepted
      request, daily bonus reminder at 20:00 local time, and a "Send test notification"
      button. All in the app's languages. Hourly reminder sweep by GitHub Actions.
- [x] WhatsApp share link, friend requests, player reports, blocks, moderator console,
      suspensions.
- [x] Provably fair dice with in-app verification; 13 languages (English plus 12);
      translated server errors, table prompts and system chat lines.
- [x] In-app account deletion, data export, Privacy Policy and Terms pages
      (`/privacy`, `/terms`).
- [x] Killer mode on every table type, Classic, Play bots daily prize, private rooms,
      pass-and-play, reconnect grace and bot takeover.
- [x] Server-side game state, rate limits, HTTPS with HSTS and CSP; no Freebuff hosting
      dependency (plain Node + Docker + `render.yaml`).
- [x] **Smaller first load (28 Dec):** non-English dictionaries load on demand as their own
      chunks. First-load JavaScript is 535 kB (159 kB gzip) instead of 2.14 MB (533 kB gzip)
      in English. Another language adds about 136–216 kB (37–42 kB gzip). All chunks stay
      in the offline precache (69 entries, 2.86 MiB). **(me)**
- [x] Answered: app is a PWA today; a store release needs a native wrapper.

Open:

- [x] **App name:** **Ludo Lotus** chosen (29 Dec). No App Store app or US trademark uses
      this exact name, and `ludolotus.com` is free. UK/EU and India trademark checks and
      legal clearance are still open. **(you — decision; trademark check open)**
- [ ] **Logo, consent message and Privacy Policy (after the name is chosen):** **(you + me)**
  - [x] Create the game logo, a wide version for the consent message and the app icon
        set. **(done 29 Dec — lotus icon, wide lockup and "Let luck bloom." line)**
  - [ ] Add the name and logo to the AdSense consent message: open **Privacy & messaging →
        European regulations → Manage → Edit**, set the site name to `Ludo Lotus`, add
        the logo, set the privacy policy URL to `https://<your-domain>/privacy`, then
        click **Publish**. **(you)**
  - [x] Put the name and logo on the Privacy Policy page (`/privacy`, with `/terms` and
        `/delete-account`) and in the app: UI text in all 13 languages, page title,
        installed app name, share messages and emails. **(done 29 Dec; you — check)**
- [x] **Lotus theme and room names (29 Dec):** the six rooms are now Petal, Bud, Bloom,
      Blue Lotus, Night Lotus and Golden Lotus. The wheel host figure is removed. **(me)**
- [x] **Lotus wording pass (29 Dec):** chip packs, Boutique items, emoji, wheel header,
      pot-to-prize lines, Vault-to-Lotus Garden, legal pages, README and internal names
      updated in all 13 languages. **(me — done; you — check)**
- [ ] **Native shell** (for example Capacitor): bundled assets, API URL on a configurable
      HTTPS address, deep/invite links, native push (APNs/FCM) or push hidden in v1.
      Needs a Mac with Xcode, an Apple Developer account ($99/year), a Google Play
      account, a bundle ID and signing keys. **(you — accounts; me — code)**
- [ ] **Store sign-in rule:** email + password only is fine on iOS. If Google or
      Microsoft sign-in is kept on iOS, add Sign in with Apple. **(you — decision; me — code)**
- [ ] **Age rating and gambling rules:** play-chip entries and prize wheels count as
      simulated gambling (13+ or 18+ depending on frequency). Paid random Mega spins
      need odds shown. Decide whether to keep the 18+ gate. **(you)**
- [ ] **Rewarded adverts on store builds:** web AdSense banner and rewarded adverts are
      ready (section 4). Store apps need AdMob (Android WebView) or native ads, store
      privacy answers, and their own live-ad test. **(both)**
- [ ] **Release assets:** iPhone screenshots, store text, keywords, a demo account for
      reviewers, TestFlight build, App Review submission, App Privacy answers, privacy
      policy URL, support URL. **(you + me)**
- [ ] **Real-phone testing:** iOS Safari and Android Chrome. Install, background timers,
      network drops, reconnect, audio, layout, chat, push. **(you + me)**
- [ ] **Store policy check** for play-chip games and random paid items in each market. **(you)**

## 6. Legal, support and moderation

Queries: "next steps towards getting this ready for launch" (25 Dec); launch audit (27 Dec).

Done:

- [x] Public Privacy Policy and Terms templates at `/privacy` and `/terms`. They cover
      accounts, adverts and the no-timer rule.
- [x] Legal modals (Privacy Policy and Terms). There is no 18+ age gate in the code yet;
      see the age decision in section 8. The support contact line appears when
      `SUPPORT_EMAIL` is set.
- [x] Moderation: report queue, named moderator accounts with their own logins,
      suspend and unsuspend, console at `/admin`.

Open:

- [x] **Temporary support contact (29 Dec):** `SUPPORT_EMAIL` is set to a plus-address on a
      personal Gmail, so the app and legal pages show a working contact link. **(you)**
- [ ] **Set up a proper support email address.** Create a dedicated mailbox (for example a
      new Gmail account such as `ludolotussupport@gmail.com`) or a `support@` address once
      your own domain is live. Change `SUPPORT_EMAIL` in Render to the new address and
      redeploy. Check that `/about`, `/faq`, `/privacy`, `/terms` and `/delete-account`
      show the new address, and keep the old inbox open for a while so no replies are
      lost. **(you)**
- [ ] **Lawyer review** of the Terms and Privacy Policy for each launch market
      (play-chip rules, refunds, age limits, data retention). **(you)**
- [ ] **Moderator rota** and any extra languages or terms in `shared/safety.ts`. **(you)**
- [ ] **[later] More safety languages** as the player base grows. **(me)**

## 7. Suggested order

1. Name and logo chosen: Ludo Lotus with the lotus icon and "Let luck bloom." (29 Dec).
   Finish the UK/EU and India trademark checks.
2. App, Privacy Policy and Terms now use Ludo Lotus and the logo (29 Dec). Add the
   name and logo to the AdSense consent message.
3. Decide v1 payments (recommended: no paid chips) and adverts: connect a direct sponsor
   banner and/or Google AdSense + H5 Games Ads (code ready), or launch without real
   adverts (banner hidden, bonus breaks run).
4. Paid host with disk, own domain (follow the steps in section 1), environment variables,
   support email, backups.
5. Email provider (Resend) and DNS records, then send one real verification email and one real reset email.
6. Native shell, push / in-app purchase scope, TestFlight.
7. Real-phone tests, legal review, store listing, submit.

## 8. Needs your decision

- [x] App name and logo: Ludo Lotus, lotus icon and "Let luck bloom." (29 Dec).
- [ ] Trademark check for Ludo Lotus in the UK, EU and India, then legal clearance.
- [ ] v1 payments: stay without paid chips, or build Apple / Google / web payments.
- [ ] Broke players under 100 chips: keep the wait, or add a free refill.
- [ ] Lotus Garden and Mega Wheel for v1: retire, make earnable, or bring back with payments.
- [ ] Adverts: direct sponsor banner, Google AdSense (banner + rewarded), both, or none
      (hidden banner and house bonus breaks).
- [ ] Google / Microsoft sign-in: keep off, or turn on (needs keys; iOS then needs Apple sign-in).
- [ ] Age gate: keep 18+, or change for a younger audience. The Privacy Policy
      currently says general audience (under 13), and no age gate is in the code; align
      both once decided.
- [ ] Render plan, custom domain, Resend account, support email address.
- [ ] Google Play and Apple Developer accounts, Mac with Xcode.

## 9. Already answered (no action)

- [x] Keep the Coin Shop, Lotus Garden and purchase code in place until payments are ready (28 Dec).
- [x] Google Play Games / App Store sign-in is not required (27 Dec).
- [x] FreeBuff has no rights over the game (26 Dec).
- [x] Data is safe to move hosts with SQLite; Postgres is only needed for several servers (27 Dec).
- [x] Infrastructure cost and revenue estimates at various daily-user counts (24–26 Dec).
