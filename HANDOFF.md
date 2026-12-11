# Handoff: Birthday scrapbook website

## Goal
A multi-page, animated birthday website that copies the look of `🌷🌷🌷.jpg` (a burgundy/blush scrapbook-style "Happy Birthday" collage) and adds more pages. The first screen is an archery mini-game. The user shoots an arrow at a heart, and a hit opens the rest of the site. The name and photos are placeholders, and all personal content lives in `src/config.ts`.

## Current status
- Everything in the plan has been written. `npm run build` (which runs `tsc --noEmit` and then `vite build`) passes with no errors.
- **Nothing has been checked by eye in a browser.** The Chrome automation extension wasn't connected. The game, the layout and the animations have never been rendered and looked at, and nobody has played the game.
- Nothing is committed. Note: this folder sits inside a git repo whose root is `C:\Users\anant`, on branch `master`. Don't commit unless the user asks. A local `.gitignore` excludes `node_modules` and `dist`.
- The previous session may have left a dev server running on port 5174 (`npx vite --port 5174 --strictPort`).

## Stack
Vite 6, React 18 and TypeScript (strict). Motion (`motion/react`) for animation, `react-router-dom` 7 with `HashRouter`, and `canvas-confetti`. Styling is plain global CSS (not CSS modules). Fonts come from Google Fonts in `index.html`: Caveat, Nunito, Bebas Neue, Special Elite, Abril Fatface and Shadows Into Light. `vite.config.ts` sets `base: './'` so the built site works from any static host or subfolder.

Commands: `npm install`, `npm run dev`, `npm run build`, `npm run preview`.

## File map
```
index.html                 fonts, emoji favicon
src/main.tsx               HashRouter + global CSS
src/App.tsx                routes; AnimatePresence (mode="wait"); RequireUnlock guard; nav and music are hidden on "/"
src/config.ts              ALL user-editable content (name, photos, letter, reasons, wishes)
src/unlock.ts              unlock flag in sessionStorage (try/catch, with an in-memory fallback)
src/celebrate.ts           heartBurst(x,y) and bigCelebration(ms) using canvas-confetti (heart emoji shape)
src/styles/tokens.css      colour palette variables, graph-paper background, torn clip-path, shared component CSS
src/game/physics.ts        world sizing (separate landscape/portrait layouts), gravity, launch speed, implicit-heart hit test, path prediction
src/game/draw.ts           canvas drawing: heart target, bow with ribbon tips, heart-tipped arrow, guide dots
src/game/ArcheryCanvas.tsx full-screen canvas, pointer drag-to-aim (slingshot style), rAF loop, 4 physics sub-steps per frame
src/components/*           stickers: RansomTitle, Polaroid(+Sparkles), StickyNote, WashiTape, PaperClip, Bow,
                           Doodles (DoodleHeart/FilledHeart/DoodleStar/Twinkle/DoodleArrow/Burst), CakeSticker,
                           LicensePlate (sized in em), Flower(+BabysBreath, HeartLock), TornBanner, EmojiStrip,
                           PageTransition, NavTabs (layoutId pill), MusicToggle
src/pages/Gate.tsx         "/" archery gate; miss messages; skip button after 5 misses; BULLSEYE overlay → /home after 2.6s
src/pages/Home.tsx         "/home" copy of the image; board keeps a 736:1104 ratio; everything placed by % with at()
src/pages/home.css         board, torn edges, reminder card; text sizes use cqw (container query units)
src/pages/Memories.tsx     photo grid + lightbox (drag left/right to swipe, prev/next buttons)
src/pages/Letter.tsx       envelope → letter paper; lines fade in one after another
src/pages/Reasons.tsx      3D flip sticky notes; confetti when all are revealed
src/pages/Wishes.tsx       cake with 5 candles; click or blow into the mic (getUserMedia) → smoke, confetti, wishes wall
src/pages/pages.css        styles for memories, letter, reasons and wishes
public/photos/             user photos go here (empty)
```

## Key implementation details
- **How the Home page is laid out:** `.board` uses `container-type: inline-size`. Each item gets `at(left%, top%, width%)`, and text sizes are in `cqw`, so the whole collage scales as one unit. The SVG stickers are given `size={0}` and then sized by CSS `width: X%; height: auto`. This depends on CSS overriding the SVG `width`/`height` attributes, and on the `viewBox` setting the aspect ratio.
- **Game controls:** press anywhere, drag away from the direction you want to shoot, and release. The aim angle is `atan2(start - current)`. Power is drag distance divided by `min(w,h) * 0.22`. A drag under 8% power cancels the shot. Speed is `maxSpeed * (0.25 + 0.75 * power)`, where `maxSpeed = hypot(w,h) * 1.15` and `gravity = max(w,h) * 0.55`. The heart moves more after each miss (`updateHeart`). The hit test uses the implicit heart curve, scaled by `heartR * 1.05`.
- **Unlocking:** the flag is per tab, using `sessionStorage`. Going straight to `/#/home` before unlocking redirects to `/`.
- **Music:** `MusicToggle` only shows its button if `public/music.mp3` loads.

## Hidden content editor (added later)
- **How to open it:** go to `#/edit`, or press Ctrl/Cmd+Shift+E on any page. It isn't behind the unlock gate. It's hidden, not protected: anyone who knows the URL can open it, though on a deployed site it can only change their own browser's draft.
- **Where content comes from:** `src/content.tsx`, in this order: `config.ts` defaults, then `public/content.json` if it exists, then a localStorage draft (`bday-content-draft`). `normalize()` fills any missing fields from the defaults. Pages call `useContent()` (each does `const config = useContent()`). `fillName()` replaces `NAME` in the letter greeting. The provider shows nothing until the `content.json` fetch finishes.
- **Saving in dev** (`import.meta.env.DEV`): `admin-plugin.ts` is a Vite plugin that only runs on the dev server (`apply: 'serve'`). It adds `POST /__admin/content`, which writes `public/content.json`, and `POST /__admin/upload?name=`, which writes `public/photos/<cleaned name>`. Both require the header `X-Birthday-Admin: 1` and an Origin matching the host; otherwise they return 403. Uploads accept image file extensions only, and files with the same name get a numeric suffix. Tested with curl: 403, 400 and success cases all behave correctly, and saved files are served. Don't add a watch-ignore for `public/`, because Vite then stops serving newly added public files.
- **Saving on a deployed site:** Save stores a draft in that browser only. Photos are shrunk to 1000px JPEG data URLs (localStorage holds roughly 5MB). Export downloads `content.json`, and Import loads one.
- `src/photoUpload.ts` shrinks images on a canvas before upload (1800px in dev, 1000px on a deployed site). GIF and SVG files are left as they are.
- `src/pages/Editor.tsx` has tabs for General, Home photos, Memories, Letter, Reasons and Wishes. Photos can be dropped or picked, and Memories accepts several at once. List items can be reordered and removed. It also has Save & preview, Reset to placeholders and Discard browser draft, plus a warning before leaving the page with unsaved changes. The editor UI hasn't been looked at in a browser yet.

## Supabase cloud mode (shared across devices)
- `src/supabase.ts` creates the client only when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set (in `.env.local`, or in the hosting provider's environment variables at build time). `MODE` in `content.tsx` is `cloud`, `files` (dev server, no Supabase) or `browser` (deployed, no Supabase).
- **Cloud mode:**
  - Content is a single `site_content` row with `id = 'main'` and a `data` jsonb column, which every page view reads.
  - A Realtime subscription refreshes open pages when the content is saved from any device.
  - Photos are stored in the public `photos` bucket, and the site saves their public URLs.
  - The editor asks for an email/password login (`signInWithPassword`) and then checks the `admins` table.
- `supabase/setup.sql` creates the tables, the `is_admin()` helper, the access rules (anyone can read; only admins can insert, update or upload), the Realtime publication and the bucket. Access is controlled by these rules, not by keeping the anon key secret.
- **Not tested against a real Supabase project.** No project was available.
- Replaced or removed photos are not deleted from storage, so unused files will build up over time.

## Mobile responsiveness
- The phone breakpoint is `max-width: 640px`. It's defined as `MOBILE_QUERY` in `src/useIsMobile.ts` and repeated in `src/styles/mobile.css`. Every mobile override lives in `mobile.css`, which `App.tsx` imports after the page CSS. Keep desktop changes out of it.
- **CSS load order matters:** `main.tsx` must import `tokens.css` before `App`. When `tokens.css` loaded last, its `.sticky` rule overrode `.reason-face`, which broke the desktop flip cards.
- **Home on phones:** `Home.tsx` renders `HomeMobile.tsx` (a stacked scrapbook, styled in `home-mobile.css`) below 641px, and the original collage (`HomeDesktop`) everywhere else.
- **Mobile changes:**
  - The nav becomes a bottom tab bar, with the icon above the label.
  - Memories, Reasons and Wishes use two-column grids.
  - The lightbox's previous/next buttons move to the bottom.
  - Page titles get smaller.
  - The editor's action bar becomes one scrollable row with Save first.
  - Safe-area padding is added for notched phones (`viewport-fit=cover`).
- **Game:** phones held sideways (`h < 520`, landscape) place the heart and bow lower, under the title. In portrait the heart sits at least 190px from the top.
- **Checked** with headless Edge (puppeteer-core) at 390×844, 360×740 and 844×390, plus desktop at 1440×900. No page scrolls sideways at any size. Desktop before/after pixel diffs were 0.01% or less on every page except Reasons, where the difference is the flip-card fix, and the archery screen, where the heart is moving. The signed-in editor panel wasn't checked at phone width, because it needs a login.

## Known issues / risks (all unverified)
1. **Compare with the image by eye.** Positions in `Home.tsx` were estimated from the 736×1104 source. Expect overlaps and drift, especially around the title, the reminder card and emoji strip, the "thankful" note between the flower and photo 2, and the bottom banner.
2. **Text is small on phones.** On a 375px screen the board is about 343px wide, so 3.2cqw is roughly 11px. You may need minimum font sizes, or a separate stacked layout under about 480px.
3. **Missing shadows:** `clip-path` cuts off `box-shadow` on `.reminder`, `.torn-banner` and `.emoji-strip`. Wrap each in a parent with `filter: drop-shadow(...)` if you want shadows back.
4. **Duplicate SVG gradient ids:** `Bow` (`satin`) and `Flower` (`petal`) reuse the same gradient id in every copy. This usually renders fine, but it's fragile. Fix with React `useId()`.
5. **Game balance** (speed, gravity, heart size, how much it moves) hasn't been tuned by playing. Check it in both landscape and portrait. In portrait the heart sits at 30% of the height, under the title, so check they don't overlap on short screens.
6. **Mic blow detection:** the threshold (average of the low frequency bins above 150 for more than 8 frames) is a guess. It also needs HTTPS or localhost.
7. `Polaroid`'s `whileHover` sets `zIndex` inside an absolutely positioned board. Check how the hover layering looks.
8. React StrictMode runs effects twice in development. `ArcheryCanvas` cleans up its listeners and rAF loop, but confirm there aren't two loops running.

## Suggested next steps
1. Run `npm run dev` and open the site in a browser. Play the game with a mouse and with touch emulation (375×812 and 1440×900). Fix the controls and balance.
2. Screenshot `/home` next to `🌷🌷🌷.jpg` and adjust the `at()` coordinates.
3. Work through risks 2–4 above.
4. Check `prefers-reduced-motion` (there's a global CSS override, but Motion animations ignore it; consider `MotionConfig reducedMotion="user"` in `App.tsx`).
5. Run `npm run build && npm run preview` and check the built site works when served from a subfolder.

## Constraints from the user
- Use placeholders for the name and photos. Personal content stays in `src/config.ts` only.
- Keep the burgundy/blush scrapbook look from the image.
- Don't use the source jpg on the page. All decorations are hand-made SVG/CSS.
