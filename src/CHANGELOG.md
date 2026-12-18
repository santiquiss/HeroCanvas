# HeroCanvas changelog

HeroCanvas's own versions (`src/version.json`, in the toolbar's ⓘ); each release is tagged `vX.Y.Z`, which is what
`npm run update` installs. A team's own changes go in the root `CHANGELOG.md`, not here.

While in 0.x: the minor number (0.**Y**.0) goes up for new features or architecture changes; the patch number
(0.Y.**Z**) for fixes, polish and small additions.

## 0.60.0 — 2026-12-18

- **App Store Assets, experimental** (`src/store`, `#/app-store-assets`): a mode for the store listing's screenshots,
  made from the prototype's screens at every store size and in every language of the app: each screenshot's layers
  (the device, its screen, texts, images, groups as rows and stacks) edited on the canvas, their values per size,
  listing proposals beside the Live listing, comments on the screenshots, a Preview of the listing as the App Store
  shows it, and **Export**, a zip at the store's pixels, made in the browser. Kept in the app's `store-assets.json`.
  **Off unless a copy turns it on**: `experimental: { appStoreAssets: true }` in `herocanvas.config.ts`; then it's in
  the rail, marked Experimental in its tooltip and in the toolbar. Off, its address is a page like any other.
- **The system's health permission sheet** (`SystemHealthAccess`, from `herocanvas`): iOS's Health Access and
  Android's Health Connect, as an app asks for steps, weight or workouts.
- **Capture records the screen alone too** (Screen only, still), and the fingertip stays out of the clip while it
  records; the touches are logged apart.
- **A walkthrough step can go on from the one before** (`continues: true`): opened from its arrow, nothing on screen
  starts over; from a link, the steps before are replayed first. Its marks end just outside what they point at.
- **A popover's own width, label and padding** (Popover `width`, `label`, `showPadding`, and the same on a sheet shown
  as a popover); a part of a screen can be pinned to the other theme (`data-theme` on it).
- The iPhone Duo column's controls at iOS's 44 pt.

**Contract**

- `herocanvas.config.ts` takes `experimental: { appStoreAssets?: boolean }` (off by default). With it on, the mode
  reads and writes `app/store-assets.json` and its images in `public/assets/store/`; nothing to adapt otherwise.
- `herocanvas` exports `SystemHealthAccess` (with `HealthDataType`, `SystemHealthAccessProps`). `WalkStep` takes
  `continues?: boolean`. Both optional: nothing to adapt.

## 0.59.0 — 2026-12-18

- **The right panel by what each thing changes: Screen and User**, instead of Page and Scenarios. **Screen** is the
  page in front: its states (the page's `controls`, then those of the pages under it), its flow's steps, and under
  **Info** (folded, remembered) its id, params, open pages, link and layout. **User** is who uses the app, on every
  page: the persona, **In the app** (the app's `controls`), and further down **Device**: the app's theme and
  appearance, the device's language and accessibility, and the launch, the same for every persona. A value changed
  from its default is marked with a dot (`src/tools/ScreenPanel.tsx`, `UserPanel.tsx`, `DeviceSettings.tsx`, the
  rows they share in `settingsKit.tsx`; Page's info in `PageInfo.tsx`).
- **Tabs that don't fit go in a More dropdown** (`src/tools/PanelTabs.tsx`): a side's tabs keep their names, in their
  order, as many as fit its width (the first always); the rest are in **More** after them, which shows the open one's
  name when it's one of them. They no longer scroll.
- The tour's step, the README and the skills say Screen and User.

**Contract**

- The panels' ids changed: `page` is `screen`, `scenarios` is `user`. A guest profile (`src/share/profiles.ts`) or a
  hidden list that names the old ids still shows the panels that took them over (`RENAMED_TOOLS`), and a tab
  remembered by an old id opens its new one; rename them when convenient. Nothing else to adapt: the manifest's
  `controls`, `appConfig.controls`, personas, themes and launch are read as before.

## 0.58.1 — 2026-11-26

- **With the side panel open, no page of the app's area takes the iPhone Duo's column** (#2): on the inner display in
  landscape, a push or a cover opened after the panel took the column from the panel's page, so two closes showed. The
  app's area ends beside the panel, so none of its layers is at the right edge (`src/sim/DeviceScreen.tsx`).

## 0.58.0 — 2026-11-26

- **Walkthroughs: a proposal's guided tour** (`src/walkthrough`, the Walkthrough panel beside Pages and Layers): a
  proposal's `walkthrough` (in its `pages.tsx`, usually from a `walkthrough.ts`) is a few stories, each a few steps;
  numbers beside the device point at what to look at (a text as shown, `component:<Name>`, or `css:<selector>`). A
  step's way in taps, long-presses, focuses a field and types with the system keyboard up, presses a key, scrolls and
  swipes, always from the app as it opens (the screens drawn anew, every page's state cleared: `RESET_APP_EVENT`). A
  link (`?walk=<step>`) or the browser's Back opens a step in its state; the panel says when one can't be reached. The
  numbers sit in the canvas's own layer, follow the selected device in a set or All devices.
- **`npm run walk`**: every walkthrough step checked in a real browser, from a link and by a real tap on the step
  before (`--devices`, `--shots`, `--all`); a test checks each walkthrough as written.
- **The designer's menus, lists and dialogs on ui-sdk** (`@ui-sdk/react`): the persona and proposal pickers, Inspect's
  checks, a token's color, the theme switch, a comment's ⋯ and its emoji, @mentions (placed with `position()`), the
  changes and Share popovers, a device bar's ⋯ and Capture's motion rows. Same look; the keyboard, focus, typing to
  find, Escape and a click outside are the library's, the same everywhere. Its default look isn't used:
  `src/theme/ui-sdk-base.css` (in `@layer ui-sdk`) keeps only what its parts need to behave.
- **Esc in Capture closes an open list** instead of leaving Capture.
- **The dev server serves text as UTF-8** (`scripts/vite/utf8.ts`): a spec's `.md` showed `Â·` for `·`.
- **The system keyboard's Continue key** has the other keys' radius.

**Contract**

- New runtime dependencies, `@ui-sdk/core` and `@ui-sdk/react` (merged into your `package.json` by the update; run
  `npm install`). A new script, `walk`.
- `herocanvas` exports the walkthrough's types: `WalkStory`, `WalkStep`, `WalkAction`, `WalkTarget`, `WalkMark`. A
  proposal may declare `walkthrough: WalkStory[]` beside its pages; nothing to adapt if it doesn't.

## 0.57.0 — 2026-11-19

- **A proposal's spec** (`npm run spec -- <code>`, `scripts/spec.mjs`): the proposal as files anyone opens from a link
  without the designer, at `/spec/<code>-<key>/` (no password: the key in the address, kept in the proposal's
  `spec.json`, keeps it private; the site's gate lets `/spec/` through). Each screen and state `spec.json` lists, in
  light and dark, with its structure read from the screen (`src/capture/spec/tree.ts`: components and props, boxes,
  spacing, text styles, tokens; what it adds to Live marked `+`) and the logic from `handoff.md`: `index.html` for a
  person (a contents beside it to every section and screen, every heading a link), `index.md` for an agent (a contents
  to each screen's outline and JSON; each screen's file links the previous, the next and the index). The device's
  status bar and home indicator are the system's: left out of it. The **`proposal-spec`** skill writes, generates,
  reads and shares it; `new-proposal` points to it.
- **The spec replaces Handoff for agents**: the Proposal panel's **Spec** section opens it and copies its links for
  people and for agents, or says how to make it (`src/proposals/specs.ts`). The file of instructions it built
  (`src/design/proposalHandoff.ts`) is gone. A proposal in review or handed off has its spec generated: `npm test`
  checks it (`src/proposals/specs.test.ts`), the team's earlier ones listed in `proposals/specs-pending.json`.
- **Capture's Minimal look**: the 3D device in one matte color, as clay, in the place of its finish and metal
  (`src/capture/minimal.ts`, Capture's Style).
- **Layers knows what shows**: a page covered whole by another (a push or a cover on a phone) isn't listed as if it
  showed (`showing`, `unseen` in `src/design/element.ts`).
- **Real mode on a computer is a browser window**: a computer's window (neither iOS nor Android) a tablet's size or
  more is the web's display, as the canvas's desktops: a mouse's pointer (`data-pointer="fine"`: hover, the hand), no
  finger drawn, and never turned on its side (it was a tablet in landscape, so a page with no landscape came out
  rotated, and touch's rules applied). Expand view on Pro's desktops showed no row's hover (`src/sim/realDevice.ts`,
  `src/sim/RealShell.tsx`).
- **A page that fades in over another one, replacing it, crossfades without a flash** (`transition: 'fade'`, opened
  with `open`: Sign in to Sign up): the page leaving stays as it is under the new one until it's gone, instead of fading
  out at the same time, which let the screen's color (the page color) show through halfway, and doesn't move: a page
  under another one moves aside (25% left) only when that one slides in over it (`src/sim/DeviceScreen.tsx`).
- **At Fit, a wide device keeps clear of the right panel**: Fit left 24px on each side, but the stage's content is
  48px wider on each side (the room for the + that adds a device), so a device as wide as the stage (a desktop, a
  tablet on its side) sat 24px off center, against the right panel. Both use `STAGE_SIDE` now, 48px on each side
  (`src/sim/layout.ts`).
- **Expand view from the device's header**: beside a browser window's header (Desktop 1440, Laptop 1280), an item of
  its own with an expand icon opens real mode (`?real=1`): the app fills the window, at its real size. Its way back,
  Exit expanded view with a minimize icon, is a pill at the top's center that shows on entering and when the pointer
  reaches the top edge, and hides by itself, so the app shows as it is; it goes back to the designer as it was. Only
  where the designer is the default (a computer), not where real mode is a phone's own (`src/sim/MultiDevices.tsx`,
  `src/sim/RealShell.tsx`).
- **Share an expanded view, or only the app**: with a browser window's device, Share has Copy expanded link for the
  team, and a guest link can be Only the app: expanded, filling the guest's window, with no way to the designer (no
  Exit expanded view, whatever the URL says), for someone to try it. It's signed in the link (`a`), carried in the
  view's cookie and, tried with Preview, in `?view-app=1` (`src/share/gate.ts`, `src/share/view.ts`,
  `src/share/ShareMenu.tsx`). Its device picker shows a computer's icon for a desktop.

### Contract

- New (optional): `AppNavigation.TopBanner` (`{ useHeight, Component }`): a banner under the status bar over every
  page; while it's up every page starts that much lower (nothing to adapt).
- New: `anchoredFloats` from `herocanvas` (the sheet rule's width: a task is a dialog from 600 wide), for an app's own
  overlay that follows it (nothing to adapt).
- New (optional): a project's `handoff: 'code'` (herocanvas.config.ts `projects`): its builders read the mirror's code,
  so its proposals need no `handoff.md` (the default, `'file'`, asks for one as before: nothing to adapt).
- New (optional): a proposal's `spec.json` and `npm run spec`; a team lists its proposals in review or handed off
  before specs in `proposals/specs-pending.json` (or generates their specs) for `npm test` to pass.
- Removed: the Proposal panel's Handoff for agents (its file is the spec now): nothing in `src/index.ts` changes.

## 0.56.0 — 2026-11-10

- **A carousel that snaps bounces back to where it was**: while a scroller's content is past its end (the iOS
  bounce), its `scroll-snap-type` is off, and back once it's at rest. Its snap points moved with the content, so the
  browser scrolled after them and was left a little past the end (`src/sim/bounce.ts`).
- **The where-used scan is the dev server's**, in a Chrome of its own (`scripts/vite/pageIndexCache.ts`,
  `POST /__hc/index`): the designer's tab only asks how far it is, so nothing in it slows down while every page is
  drawn. What the server made is kept with the code it's from (`node_modules/.cache/hc-index`): after a reload or a
  restart it's there at once, and after a change to the code the one before shows while the new one is made. A
  published site, with no dev server, still scans in the tab.
- **Pages says how far the scan is** under Only changes (Finding where its changes show · 40%), while its list isn't
  whole yet.
- **A proposal's where-used scan draws only what it can change**: its new and changed pages, and the pages where a
  component it replaces shows in Live; every other page is read from Live's index (built first, once per build, when
  there's none). Pages' Only changes, the changes popover and the where-used rail are ready in a second or two for
  each proposal after the first, instead of drawing the whole app again for each one. One page at a time, so the
  longest the scan holds a click back is half what it was. `rescan` still draws every page
  (`src/sim/pageIndex.tsx`: `pagesToDraw`, `mergeIndex`; `liveNav` in `src/nav/manifest.ts`).

## 0.55.0 — 2026-11-10

- **Projects**: a copy can hold more than one app (`herocanvas.config.ts` `projects`, `scripts/vite/projects.ts`). The
  first is the copy's own (`app/`, `proposals/`) at the site's root; each other lives in `<dir>/app` and
  `<dir>/proposals` and is served at `/<id>/`: `npm run dev` serves them all on one port (each its own Vite, its HMR
  at its own path), `vite build` builds each into `dist/<id>/`, `npm test` runs each (`HC_PROJECT=<id>`: its own tests
  and the smoke test), `npm run shot -- … --project <id>`. A project can share another's components, theme and
  connectors (`shares`); nothing else crosses: proposals (`@proposals`), what the browser keeps (`projectKey`,
  `src/project.ts`), comments (a `project` column), the dev server's writes. Proposal codes are the copy's: an
  author's series goes on across projects. The toolbar's menu at the top left goes from one to another.
- **The copy's version in the mode rail**, under the logo (its changelog opens beside it); the toolbar's top left is the
  project menu.
- **Desktop**: browser windows for a web app (Laptop 1280, Desktop 1440, Desktop 1920; os `web`, type `desktop`): the
  browser's toolbar where a phone's status bar is (the app's address, `appConfig.url`), no keyboard on screen, no
  rotation, no 3D body in Capture. Only for an app that targets them.
- **A mouse or a finger** (`data-pointer` on the screen's root and the gallery's: `fine` in a browser window,
  `coarse` on phones, foldables and tablets; `pointerOf`, from `herocanvas`): an app's components adapt to a mouse by
  it (a smaller touch target, a hover, a focus ring), as Flutter's desktop density does. A browser window keeps the
  mouse's own pointer and its hover, not the simulator's fingertip.
- **Pushed pages as whole pages** (`appConfig.layout.splitPushes: false`): on a wide screen a pushed page covers the
  one that pushed it instead of opening beside it (a web app's pages, each its own address).

### Contract

- `appConfig.devices.types` takes `'desktop'`, `platforms` takes `'web'`, and the order of `types` is the device menus'
  order; `devices.default` is the device the canvas opens on. With no `types`, an app gets phones, foldables and
  tablets as before (never a browser window).
- `appConfig.web`: a web app; `appConfig.url`: its address in the browser's toolbar.
- `Layout['os']` can be `'web'`: code that maps every OS (a record per OS) needs a value for it, or to leave it out.
- Comments with a shared store: run `src/comments/supabase.sql` again (it adds `project`) before deploying a copy with
  more than one project.
- New (optional): `ScreenLayout.splitPushes` (true by default: nothing to adapt).
- New: `pointerOf` and `Pointer` from `herocanvas`, and `data-pointer` on the screen's root (nothing to adapt).
- `/__hc/*` is under the project's base (`import.meta.env.BASE_URL + '__hc/…'`); a tool's own call to it uses that.

## 0.54.0 — 2026-11-04

- **Highlight changes compares the screen with Live's**: on a screen the proposal changes, the same screen is drawn in
  Live off screen (following the URL: a flow's step, a state) and the two are lined up as a text diff lines up lines,
  but on their trees (`src/sim/screenDiff.tsx`). What Live doesn't have is marked **new** (cyan), whole (a row added
  with its divider is one mark); what Live shows otherwise is marked **changed** (pink), the smallest part that
  differs. A note on hover says which. Every screen on the canvas is compared, not only the one in use; stills and
  the changes' scan aren't. A changed screen loses its dashed frame (it said nothing of where); a new one keeps it.
  Marks are stripes only, inside the element (no edge to be cut at the screen's edge).
- **Pages' Only changes**: with a proposal on, a checkbox under the search lists every screen it changes on one level
  — its new and changed pages, each new step of a flow (not the whole flow, which opened on its first step), and every
  screen where a component it changes shows — each opening that very screen. On until its checkbox is unchecked
  (opening a screen or navigating keeps it), remembered per viewer. In the tree, a page showing a changed component
  wears its Changed badge.
- **`show` by a page's id**: a page a proposal changes, whose change shows only in a state of it (a closing screen
  after a tap), is opened there and labelled, from the changes popover and Only changes.

### Contract

- **`show`** also takes a page's id: `show: { checkIn: { page: 'checkIn', state: { … }, label: '…' } }`, for a page
  whose first screen is as Live's. Nothing to adapt otherwise.

## 0.53.0 — 2026-11-04

- **What a proposal changes, where to see it** (`show` in `proposal()`): a changed component that isn't on its page as
  it loads (it shows for a new user, after a tap, in a state) says where it can be seen: a page, its params and the URL
  state that shows it (a persona, a control), and a label. The changes popover opens it there, outlined ("On
  Dashboard: as Emily, who signed up today"); that page is listed and marked **Changed** in Pages. A version can have
  its own places.
- **Capture's device controls, in sections** (`src/capture/CaptureSections.tsx`): color and metal, angle, light and
  glare, shadow, each with its fine controls behind a button by its title; numbers typed as well as dragged
  (`TypedNumber`); a shadow of its own color; clay devices (every part in the body's color, matte).
- **More devices**: iPhone 8 Plus (5.5″, a Home button) and iPhone 14 Plus (6.5″, a notch); a display may draw
  other devices inside it (`devices`).
- **Sheets**: on the iPhone Duo a full-height sheet stops under the corner status too; a tablet's top sheet goes over
  the status bar; a sheet can take the app's own look (`sheetStyle`: its radius, its height).
- **A path opens its most specific page** when several patterns match (`/more/nutrients/visibility` over
  `/:from/nutrients/:key`).
- **Comments' pins follow content drawn later** (a canvas whose pages draw as they come into view).
- **`npm run shot -- --hold <text>`**: a long press, as `--click`. The screens' pictures: six at once, texts replaced
  before they're taken (`replace`), every page drawing in the headless Chrome.
- **Smaller things**: the dev server's status is its own answer (a static host that answers every path isn't taken
  for it); `DeviceFrame` takes `content` and `MultiDevices` a `screen`, `devices` and `single` (a canvas of other
  screens on the prototype's devices); `PreviewScreen` its own `theme`; the device's Home button in the frame's color.

### Contract

- **`show`** (optional) in a proposal's `proposal({ … })` and in a version: `{ Name: { page, params?, state?, label? } }`
  (or a list). A proposal whose changed component isn't on a page as it loads should declare it; its replacement
  marks its root with the component's name (`useComponent` or `<Component name>`), so it's found and outlined.

## 0.52.0 — 2026-10-30

- **Guest links** (Share › Guest link): a link to the deployed site that opens it for a while (1 h, 24 h or 7 days) as
  a simpler designer: only the screens (Pages and Light / Dark by default), as a persona and on a device picked, where
  it starts, Pages and changing the device optional, the proposal on screen or Live. The link alone opens it, no
  password; it can't be revoked, it ends. Someone of the team (with the site's password) sees it as the guest does and
  comes back with Exit or the logo. What a guest sees is a profile (`src/share/profiles.ts`: modes, panels, controls);
  a new control a guest shouldn't have asks `can('…')` (`src/share/view.ts`). Share is a menu now (Copy link, Guest
  link).
- **Flow's screens as pictures**: each thumbnail is a still picture of the screen instead of the app running in it,
  so Flow opens and pans light. Locally the dev server draws each once in a headless Chrome
  (`scripts/vite/screenCache.ts`, `POST /__hc/screen`) and again when the app's code changes; **Draw the screens
  again** (↻ by the zoom) redraws them all. A deployed site gets them from its build: `node scripts/flow/prerender.mjs
  <built site>` draws every Flow screen (each variant, each flow step) into `flow-shots/` (about a minute for ~200). A
  screen with no picture (another device, persona or language, a proposal) is the app live, as before.
- **Real mode draws a device's system** (`?system=<device>`) and a screen alone (`?bare=1`): what Flow's pictures are
  made of.
- **The iPhone Duo's own keyboard** (iOS and iPadOS 27 Figma, iPhone Duo › Keyboard), at each display's size in both
  orientations (`keyboard` on a display, `DUO` in `src/sim/SystemKeyboard.tsx`), its return key widening for Continue.

### Contract

- **`middleware.ts` (new, the tool's)**: the deployed site's door, the team's password (`SITE_PASSWORD`) and guest
  links (`SHARE_SECRET` signs them: set it in Vercel's environment to make guest links). It needs
  `@vercel/functions` (in `package.json`). `herocanvas.config.ts` takes `share: { url }`, the production site's
  address, where guest links are made.
- **To have Flow's pictures on the deployed site**, the deploy runs the prerender on the built site before uploading
  it, e.g. after `vercel build`: `node scripts/flow/prerender.mjs .vercel/output/static` (it needs Chrome: GitHub's
  runners have it). Without it, Flow draws its screens live, as before.

## 0.51.1 — 2026-10-28

- **The Light / Dark switch is as far from the canvas's corner as the zoom bar**: 12px from the top and the right
  (`src/sim/ThemeSwitch.module.css` `.floating`; 20px from the top before).

## 0.51.0 — 2026-10-26

- **All comments, Live's and every proposal's** (Comments panel): "All pages" is now **All comments**, every design's
  in one request (archived proposals too), with a **Proposal** filter (with how many each). Each card says where it was
  left (proposal, page, device); threads are numbered per design.
- **Clicking a comment takes you to it**: on this screen its pin scrolls into view and its thread opens; left on
  another page, proposal, version or device, the canvas opens the view it was left on first. **A link to one comment**:
  `?comment=<id>`.
- **Comments out of view**: a pin scrolled off its screen, or under its header or bottom bar, leaves a marker beside
  the device (↑ / ↓, the nearest one's avatar and +N); clicking it scrolls to it.
- **Emoji and @mentions**: a 🙂 in the comment fields; typing @ lists the team (`comments.team`), a mention shows
  highlighted and the comment keeps who it mentions. With Supabase, a trigger posts them in Slack through an Incoming
  Webhook (`supabase.sql`: the `mentions` column, `notify_mentions`).
- **The comments' connection is the team's** (`herocanvas.config.ts` `comments`), so an update can't empty it; a
  browser's own comments upload to the shared store on their own once it's connected (set aside in
  `hc.comments.uploaded`).
- Fix: a page's pins no longer show over another page (a side panel, another tab): they're measured again when the
  URL's query changes. `npm run update` takes a file made here first and then released without a clash.

**Contract**

- `src/comments/supabase.json` is gone: a copy that shared comments moves its `url` and `key` to
  `herocanvas.config.ts` as `comments: { url, key }` (optionally `team: [{ name, slack }]`). Re-run
  `src/comments/supabase.sql` on the project for the `mentions` column and the Slack trigger (it says how to store the
  webhook in the Vault).

## 0.50.1 — 2026-10-23

- **The landscape rules' tests run on any app's devices**: a foldable an app leaves out of its catalog skips its cases
  (they failed on an app without the Galaxy Z Fold).

## 0.50.0 — 2026-10-23

- **Proposals have three statuses**: Draft, In review, Dev handoff (`handed-off`, with its `ticket`). Approved was the
  step before the handoff; Merged meant the folder should go; Archived is now a flag (`"archived": true`), beside the
  status. Old values still read (approved → review, merged → handed-off, archived → the flag).
- **Live tickets** (`proposals/tickets.json`): small changes to the app as it is, each its own ticket with no proposal
  behind it, listed at the bottom of the design picker (a row opens the ticket).
- **A proposal's new flow steps are marked new**: a step in the proposal's page flow that the base page's flow doesn't
  have is new in Pages and its own item in What changes (opening the page at it).
- **Sheets guard their close** (`usePopScope`, as Flutter's PopScope): a tap on the shim, a swipe down or Escape asks
  the content first (an unsaved edit asking before it's dropped).
- **A field that focuses itself only does on the screen in use** (`ownsFocus`): the same sheet open on every device of a
  set no longer brings the keyboard up on the last one mounted.
- **Typing, a tap on a button keeps the field's focus** (as iOS): the keyboard stays until the button acts, so a sheet
  riding on it doesn't drop before the release lands.
- **iOS lists bounce** at their ends (iPhone and iPad; the wheel, the trackpad and the fingertip; `overscroll-behavior:
  none` opts out). **iOS 26's number pad** as an iPhone draws it.
- **Foldables open and close** with one button (Open / Close; Capture: Closed / Open), the iPhone Duo opening in
  landscape; landscape carries over only to displays that rotate.
- **The screen's edge at a fractional zoom**: a ring of the bezel over it, so what scrolls under a sticky header no
  longer shows as a line. **Full-screen sheets clear the iPhone Duo's column** (its width as their right padding),
  and a sheet's padding is set side by side, so a side given in `sheetStyle` stays when the keyboard changes another.
- Layers drops its legend; shots launch Chrome with a mock keychain (no password prompt on macOS).

**Contract**

- `ProposalStatus` is `'draft' | 'review' | 'handed-off'`; `ProposalMeta.archived` is new. A `proposal.json` with
  `approved`, `merged` or `archived` still reads; rewrite it when convenient.
- New exports: `usePopScope` (and `PopScope`), `ownsFocus`. A component that focuses itself (autofocus) checks
  `ownsFocus(el)` first.
- New (optional): `proposals/tickets.json`.

## 0.49.2 — 2026-10-23

- **Under a floating nav, the split's right panels reach under the Duo's column too**: the side panel and
  list–detail's panel, with the iPhone Duo's inner display turned. They stopped at the column, which then showed the
  screen behind it (and changed color later than the pages between light and dark).

## 0.49.1 — 2026-10-23

- **Under a floating nav, the base page's padding clears it too** (`layout.basePadL`, `basePadR`): with
  `navOverPages`, they add the rail's and the Duo column's width, as `usePadL` and `usePadR` do, so a screen padded by
  the layout keeps its content where it was.

**Contract**

- With `navOverPages`, `Layout.basePadL` and `basePadR` include the nav's width (the base page's box starts under the
  rail). A screen that adds `L.railW` to them itself drops it.

## 0.49.0 — 2026-10-23

- **The navigation can float over the pages** (`appConfig.layout.navOverPages`): a tablet's rail and the iPhone Duo's
  column with no background of their own, the pages reaching under them and their content clear of them (`usePadL`
  and `usePadR` add the rail's and the column's width). What spills past them (a card's shadow, a row scrolled
  sideways, the input's shadow) shows behind the nav instead of being cut at its edge. Covers stay over the rail and
  go under the column. Without it, as before.

**Contract**

- New (optional): `ScreenLayout.navOverPages`, and `Layout.navOverPages`. Nothing to adapt; a screen that places
  things by `L.railW` or `L.sideW` itself (rather than `usePadL`, `usePadR`) checks it.

## 0.48.3 — 2026-10-23

- **Scenarios shows the side panel's controls**: with the panel open, its page's controls come first, as the page in
  front (0.48.2 did it for Pages and the Page inspector). They were missing: Scenarios read only the stack.

## 0.48.2 — 2026-10-23

- **The side panel is the page in front**: with it open (`appConfig.sidePanel`, a state over the tabs), Pages
  highlights its page and the Page inspector shows it (its status, note, params), listed in Open pages over the stack.
  They showed the tab under it, as if the panel weren't a page of its own.

## 0.48.1 — 2026-10-23

- **Beside the iPhone Duo's column, a control's shadow shows whole** (#1): where a page has no side padding, against the
  right column, the app's area draws a little past its edge, so a button's or a card's shadow isn't cut there. A pushed
  page's or a cover's own shadow still falls only on its left, never tinting the column.

## 0.48.0 — 2026-10-23

- **An app's own sections in Pages**: a root page declares its section (`group: 'Cuenta'`), and Pages lists those
  pages under it, apart from App (its tabs and other root pages). Sections follow the manifest's order: one whose first
  page comes before the first tab shows above App (sign-in and onboarding), after it otherwise.

**Contract**

- New (optional): `PageDef.group` (a title in the app's words). Nothing to adapt.

## 0.47.4 — 2026-10-23

- **Page roles stay in English in every language**: the badges in Flow, Pages and the Page inspector say `tab`,
  `push`, `cover` and `boot` (the platforms' terms, as developers say them), and their tooltips start with the same
  word. In Spanish they read "apilada", "modal", "arranque".

## 0.47.3 — 2026-10-22

- **The About page shows HeroCanvas's own icon in every copy** (`public/tour/icon.png`), not the copy's app icon
  (`pwa/`, made from its brand logo): a team's copy showed its own app there.

## 0.47.2 — 2026-10-22

- **A team's retired proposal codes are its own** (`proposals/retired.json`): the Proposal panel and
  `npm run proposal:code` never give one again. They were a list in the tool (`src/proposals/code.ts`), which an update
  replaces: a copy's retired codes would be lost, and a new proposal could take one.

**Contract**

- New: `proposals/retired.json` (`[{ "code": "PJ-3", "note": "…" }]`). To adapt: a copy that added codes to
  `RETIRED_CODES` in `src/proposals/code.ts` moves them there.

## 0.47.1 — 2026-10-22

- **The app's theme reaches the screens again**: since 0.47.0 nothing loaded it, so its aliases and its own tokens
  were missing on the screens (a link drawn in the kit's text color). The smoke test checks it's there.
- **The system's text size and Bold Text change an app's own text styles**: the ones its tokens connector lists (any
  name, `font: var(--<name>)`), their parts (a style's own size, line height and weight variables) and its type scale's
  sizes and weights, besides `--app-font-*`.

**Contract**

- New (optional) in the tokens connector: a text style's `parts` (`{ size, line, weight }`: its variables) and
  `typeScale` (`{ sizes, weights }`). Nothing to adapt.

## 0.47.0 — 2026-10-22

- **An app's own tokens, as it organizes them**: with a tokens connector (`app/connectors/tokens.json`, written by
  the app's script from its code and its design file), the Tokens view shows the app's groups, each token with its CSS
  variable, its name in the design file and in the code, how the code reaches the group and the names the code has that
  no token matches; its text styles and elevations. Inspect names a text by the app's text style it's written with and
  a color by the app's token, through the app's own aliases. Without one, as before: the `--app-*` variables.
- **The app's token stylesheets are read as the app writes them**: `app/theme.css` and anything in `app/theme/` (a
  design file's export, a size scale), whatever the selectors' spelling (`:root`, `[data-theme='dark']`,
  `:root[data-theme="dark"]`, `[data-app-theme='<id>']`). Inspect's colors no longer read the designer's own theme.

**Contract**

- New (optional): `app/connectors/tokens.json` (`TokensConnector`: `version`, `groups` with `tokens`, `textStyles`,
  `elevations`, `codeAccess`, `codeOnly`; the code's `textStyles`) and `app/theme/*.css`, read as token stylesheets.
  Nothing to adapt.

## 0.46.0 — 2026-10-22

- **An app's own components for what the simulator presents** (`AppNavigation.kit`): its bottom sheet, action sheet
  and drop-down menu, dialog, popover and snackbar, with the kit's props. What the screens open (`openSheet`,
  `useActionSheet`, `openDialog`, `showSnackbar`) then shows as the app's library draws it, and Inspect and Layers name
  it as the app's code does; any left out is the kit's, on the app's `--app-*` tokens.

**Contract**

- New: `AppNavigation.kit` (`Partial<AppKit>`: `Sheet`, `ActionSheet`, `DropDownMenu`, `Dialog`, `Popover`,
  `Snackbar`, each taking the kit's props) and the `AppKit` type from `herocanvas`. Nothing to adapt.

## 0.45.0 — 2026-10-22

- **An app's side panel** (`appConfig.sidePanel`): a page that opens beside the screens rather than over them, an
  assistant or a chat, kept as a state over the tabs (`?<param>=1`). Where the screen splits (a tablet, the open iPhone
  Duo) it's a panel fixed on the right, drifting in and out, and the app keeps its area on the left; on phones it covers
  the tab the user was on, with no tab bar (tablet-size screens keep theirs). A link to its page opens it over Home.
- A test keeps the app's settings (`app/config`) from loading the API back, which would meet them half loaded.

**Contract**

- New: `AppConfig.sidePanel` (`{ page, param? }`) and `useSidePanel()` from `herocanvas` (`on`, `open`, `close`,
  `toggle`). The page reads `useInPanel()` to draw itself as the panel. Nothing to adapt.
- `app/config.ts` may not import `herocanvas`, however deep (a test fails on it): constants it shares with the screens
  go in a module of their own, free of imports.

## 0.44.2 — 2026-10-22

- **An app's own test setup**: `npm test` runs `app/test/setup.ts` after the tool's, when the app has one: stand-ins
  for what its dependencies need and a DOM doesn't have (a WebAssembly runtime, an SVG animation player).
- The appearance test reads its own settings, not whatever the app's setup loaded first.

**Contract**

- New (optional): `app/test/setup.ts`.

## 0.44.1 — 2026-10-22

- `PreviewScreen` from `herocanvas` loads when it first shows: exported at once, it loaded the app's pages with the
  API, and an app importing the API met it half loaded (`overridable is not a function`). A test keeps what the API
  loads at once off the app's pages.

**Contract**

- None.

## 0.44.0 — 2026-10-22

- **The simulator's services, for a richer app**: the system's camera and photo picker, a sheet a page keeps itself
  (`OnScreen`) and its link (`useSheetLink`), shared-element motion (`useMorph`), an overlay's mount and exit
  (`useOverlay`), the keyboard's helpers, the layout's and the motion's measures, a developer's hidden spot, a page drawn
  on a device of its own (`PreviewScreen` with `computeLayout`), and an element of the app's own named for Inspect and
  Layers (`<Component name props>`, beside `useComponent`).
- **The iPhone Duo's column compacts its navigation** when the page's toolbar doesn't fit above it (smaller tabs,
  closer: Apple's "minimize the tab bar"), only if that makes room for more of it.

**Contract**

- New from `herocanvas`: `Component`, `ComponentProps`, `PageRef`, `Nav`, `liveSearch`, `useUrlNumber`, `holdKeyboard`,
  `inputBar`, `KEYBOARD_GAP`, `dropDownItemsOf`, `useInPanel`, `useColumnNav`, `usePageOpen`, `useColumnCompact`,
  `SIDE_NAV_ATTR`, `NAV_SAVING_ATTR`, `NAV_COMPACT_ATTR`, `SystemCamera`, `SystemPhotoPicker`, `OnScreen`,
  `useSheetLink`, `useMorph`, `useOverlay`, `DEVELOPER_HIDDEN`, `DropDownAlign`, `EASE`, `KEYBOARD_MOTION`,
  `KEYBOARD_MS`, `PAGE_MS`, `computeLayout`, `Layout`, `CONTENT_MAX_W`, `SEARCH_BAR_H`, `TAB_BAR_ROOM`, `tallSheetTop`,
  `tasksKeepNav`, `findDevice`, `findDisplay`, `Display`, `PreviewScreen`, `RAIL_PARAM`. Nothing to adapt.
- An app's `SideNav` that can compact puts `SIDE_NAV_ATTR`, `NAV_SAVING_ATTR` (the pixels it saves) and, while
  `useColumnCompact()` says so, `NAV_COMPACT_ATTR` on its root. Optional.

## 0.43.0 — 2026-10-22

- **On the iPhone Duo the page's toolbar is in the right column**, as Apple's "Designing for iPhone Duo" has it
  (vertical controls): where the bars are vertical (the outer display, the inner one in landscape), the back or close
  of the page on top goes under the corner status, followed by its actions that are only a symbol. The title, the
  actions with a label and a screen's own content stay in its bar. Only a page at the screen's right edge, beside the
  column, puts its controls there (a list beside its detail keeps its own); only what fits above the column's
  navigation goes; it fades as pages come and go. The iOS kit's `NavigationStack` and the tour do it on their own.

**Contract**

- New: `useColumnBar(title, { back, actions })` from `herocanvas`: a page's bar hands its back (or close) and its
  symbol-only actions (`ToolbarAction`) to the column, and leaves out of its row what it returns as moved.
- New: `AppNavigation.ColumnBar` (optional, `ColumnBarProps`): the app's vertical bar, drawn as its own bar draws its
  controls; without one, the kit's round buttons.
- New: the iOS kit's `NavigationStack` takes `toolbarItems` (`ToolbarAction[]`), its symbol-only buttons, which move to
  the column with the back.
- To adapt: an app with its own app bar calls `useColumnBar` in it (an app on the iOS kit's `NavigationStack` passes
  its symbol buttons as `toolbarItems`). Without it, nothing changes: the bar keeps its controls.

## 0.42.0 — 2026-10-22

- **Comments on components**: in Components, with a component open, **Comment** (or `C`) leaves a pin on any of its
  examples, as on a screen: the same box, kinds, threads and replies. The comment belongs to the component's page and
  to the example under the click, not to a device, so its pin follows that example. The Comments panel shows in
  Components too, with **This component** / **All pages**, and each thread says where it was left (`Button · Tinted`).
- **A component Live doesn't have but an open proposal builds** is listed as built, not missing: in the gallery's
  overview with NEW and "in PJ-2", in the Components list with the proposal's code; it opens in that proposal. Its
  state is Local, the proposal a note.
- **A proposal's parameters make a component differ only with that proposal on**: in Live the component matches its
  widget, and Status links the open proposals that add parameters to it; Inspect still marks a screen that sets one.
- **Compare hangs a menu from the right control on every screen**: a drop-down or popover opened on a phone finds the
  same control on the tablet beside it by its name and order, not its place in the tree. On a scrolled page it sits
  by its control (it was placed as if at the top).
- **A scroll closes a drop-down or a popover** (a wheel, a trackpad or a finger dragging), besides a tap outside, as
  the platforms' menus do; once closed, the page takes the scroll.
- **An action sheet's actions may come in groups**: a divider between each in the drop-down on large screens, one list
  in the sheet on phones.
- `npm run shot -- … --press <key>` presses a key in a field (Enter submits a search).

**Contract**

- New: `useActionSheet()`'s `actions` takes groups (`ActionSheetAction[][]`) as well as a list. Nothing to adapt.

## 0.41.2 — 2026-10-22

- Pull requests: the same checks run on each one (typecheck, lint, tests, build), and a fork's leaves the version
  alone: it's bumped and tagged when merged into `main`.

**Contract**

- None.

## 0.41.1 — 2026-10-22

- The changelog speaks of HeroCanvas only: no team's copy by name.

**Contract**

- None.

## 0.41.0 — 2026-10-22

- An app's appearance setting (follow the system, or always light or dark) is declared as itself:
  `appConfig.appearance`, its three options as the app names them. The designer's Light / Dark stays the system's
  (two options, not each app theme times light and dark); the app's choice, when light or dark, overrides it on the
  screens, in Scenarios › Appearance and from the app's own settings (`useAppearance()`). Picking Light or Dark in the
  designer sets the app back to following the system.

**Contract**

- New: `AppConfig.appearance` (`{ system, light, dark }`, the app's labels), `useAppearance()` and `Appearance` from
  `herocanvas`, the `?appearance=` param. An app that declared its appearance setting as `themes` (an "Auto" theme
  with no scheme beside a light and a dark one, none with tokens of its own) moves it to `appearance` and reads it
  with `useAppearance()` instead of `useAppTheme()`.

## 0.40.3 — 2026-10-22

- A carousel dragged with the touch pointer rests on the card it's heading to (its own snap position, one card per
  flick), not on a screen-wide page that can stop between two cards.
- An element that took a press itself (a long press that became a drag) marks itself `[data-held]`: the touch pointer
  leaves the drag to it.
- Capture: a bar's blur (`backdrop-filter`) on a turned device blurs what's under it, instead of cutting it with a
  hard edge.

**Contract**

- None.

## 0.40.2 — 2026-10-22

- A button drawn inline in a sentence (a link that acts: "Read the [terms]") is one of its text's runs, not loose
  text beside it.

**Contract**

- None.

## 0.40.1 — 2026-10-22

- **A variant by state replaces the page's state**: opening one clears the page's other state (a search's text
  gone when its "Auctions" variant opens), and it's the one shown only while the URL holds exactly its state; its
  thumbnail in Flow shows only that state.
- **The app's fonts** (`appConfig.fonts`): stylesheets with its typeface (a Google Fonts `css2` URL), loaded with the
  designer.
- The tool's own tests run in English whatever the copy's language, and the brand's test reads the tour's icon, not
  the team's logo: a copy in Spanish, or with its own logo, passes them.
- An empty inline run (a `<b>` around an empty value) isn't loose text beside a text.
- `npm test` runs a team's own script tests too (`app/**/*.test.mjs`: a connector's).

**Contract**

- `AppConfig.fonts` (new): nothing to adapt.

## 0.40.0 — 2026-10-22

What an app does around its pages, declared instead of forked:

- **Tabs switch at once**, as on iOS and Android, with no animation; `appConfig.layout.tabTransition: 'fade'` keeps
  the old fade for an app that animates its tabs.
- **The system back**: `useBackHandler(enabled, onBack)`, as Android's `BackHandler`: the screen takes the back
  while it's enabled; with none, the device puts the keyboard away, then closes a dialog or a sheet, then goes back a
  page. Sent with Alt+←, Esc while typing in a screen, or the back button in an Android device's header.
- **Variants by state**: a page's variant can set state params (`variants: () => [{ label, state }]`): its error, its
  empty case, a step. The Pages panel opens it, Flow and the page scan show it, the smoke test renders it.
- **Transitions**: a page fades in place (`transition: 'fade'`) or rises from the bottom (`'up'`); a push can keep
  the app's bar over it (`keepNav`), and `usePadB()` gives its content the room.
- **The app's controls**: `appConfig.controls`, conditions for every page (signed in, verified, a feature flag),
  each persona with its `values`; Scenarios › App changes them for a moment, marked, and a link keeps them; picking a
  persona brings its values back. Screens read them with `useAppControl(param)`.
- **The app's own layer**: `navigation.Screen` wraps each device's screen (the app's providers), `navigation.Overlays`
  sits over its pages; `useScreenInsets()` gives the system's insets and the keyboard.
- **Layout**: `compactOnly` (a phone-only app draws its phone layout on tablets and open foldables),
  `tabBarHeight` (the app's bar), `keepTabs` (tabs keep their pages and state when another is picked; the one on
  screen goes back to its root).
- Public: `useUrlParams`, `useUrlPatch`, `useKeyboardInset`, `usePersona`, `useScreenInsets`, `usePadB`, and the
  types `PageVariant`, `PageControl`, `Params`, `StateParams`, `AppControl`.
- The device in hand (real mode) takes the app's layout and the proposal's, as the canvas does.

**Contract**

- A page variant's `params` is optional now (`{ label, params?, state? }`): code reading `variant.params` takes
  `variant.params ?? {}`.
- Tabs no longer fade in: an app whose design fades them sets `appConfig.layout.tabTransition: 'fade'`.
- Everything else is new and optional: nothing to adapt.

## 0.39.0 — 2026-10-22

- **HeroCanvas in Spanish**: its whole interface (the panels, the toolbar and menus, Capture, Flow, the gallery and
  Tokens, comments, proposals) in neutral Latin American Spanish, picked per copy in `herocanvas.config.ts`
  (`language: 'es'`). English stays the default. The app's screens keep their own languages, and what's written for
  developers and agents (handoffs, prompts, exported files) stays English.
- How it's built: `t('English text')` from `src/i18n/ui.ts`, a catalog per area (`src/i18n/es/*.json`) and a glossary
  (`src/i18n/GLOSSARY.md`); a test fails on a text with no translation, an unused one, or one translated two ways.
- Capture's light section reads "Lighting"; Tokens' type group reads "Typography".
- A resolved comment with no name is stored as such and shown in the interface's language.

**Contract**

- `HeroCanvasConfig.language` (new, `herocanvas.config.ts`): nothing to adapt. To have your copy in Spanish, set
  `language: 'es'` and restart `npm run dev`.

## 0.38.2 — 2026-10-22

- Agustina Salas, by her full name, as a creator: NOTICE, the About page and the README.

**Contract**

- None.

## 0.38.1 — 2026-10-22

- `npm test` no longer keeps Vitest's module cache between runs: it kept the old list of proposals, stories and pages,
  so a team's first proposal failed as having no handoff until the cache was cleared.

**Contract**

- None.

## 0.38.0 — 2026-10-22

Tokens and themes beyond light and dark:

- **The theme picker lists every theme**: with the app's own themes (`appConfig.themes`), the canvas's Light / Dark
  becomes a dropdown of them, each with its page color and accent; one that follows the device is there twice
  (Light and Dark). An app with no themes keeps Light / Dark.
- **Tokens has a column per theme**: Light and Dark, or each of the app's (Classic, Graphite, Stone…), its values
  read from `[data-app-theme='<id>']` over its scheme's. A color's swatch sits beside its value in each column.
- Tokens inside a value (a shadow in the theme's shadow color) are resolved per theme, so Elevation shows each one.

**Contract**

- None. (Inside the tool: a token's `value` and `alias` are keyed by theme mode, `THEME_MODES`; `base` is the first's.)

## 0.37.1 — 2026-10-22

- **The keyboards' glyphs as Apple draws them**: on iPhone and iPad, shift, delete, return, emoji, globe, dictation,
  hide and the shortcuts are SF Symbols at the letters' weight when the team made HeroCanvas's own; without them,
  Material's at a lighter weight (its font now loads 100–700), so none stands out bolder than the letters. Android
  keeps Gboard's.
- `npm run symbols` with no names makes HeroCanvas's own symbols (`scripts/symbols/system.json`: the keyboards' and
  the iOS kit's); with names, those too the first time.
- The iOS kit's search field asks for the keyboard's blue Search key.

**Contract**

- None.

## 0.37.0 — 2026-10-22

The iOS kit, from mirroring Studio (AdaptiveAppShell's demo):

- **`Menu`**, in `herocanvas/ios`: a button whose items pop up from it, on an iPhone as on an iPad, as SwiftUI's
  `Menu` does (a Picker in it: its items with `isSelected`).
- A sheet of the new kind `menu` hangs from its control on every screen, phones too; the other kinds float only on
  large screens, as before.
- `SearchField` (and `NavigationStack`'s `searchable`) as iOS 26 draws it: a 44-point capsule, its clear button with
  text, and `scopes` (`.searchScopes`) as a segmented Picker under it while it's active.
- A Form's `TextField`s are divided like its other rows.

**Contract**

- `Menu`, `SearchFieldProps` and the `menu` sheet kind (new): nothing to adapt. `SearchField` is taller (iOS 26's):
  a screen that sized around the old one may want a look.

## 0.36.0 — 2026-10-22

From connecting AdaptiveAppShell (a SwiftUI shell: tabs on iPhone, a sidebar on iPad, three themes of its own):

- **An app's own themes** (`appConfig.themes`): palettes beyond light and dark, as an app whose settings offer
  several. Picked in Scenarios › Theme (`?apptheme=`) or by the app's own settings (`useAppTheme()`); their tokens in
  `app/theme.css` under `[data-app-theme='<id>']`. One made for light or dark (`scheme`, SwiftUI's
  `preferredColorScheme`) sets the screens' scheme and holds the Light / Dark switch on it; a screenshot shows it in
  that scheme alone.
- **Tabs only in the sidebar** (`tab.sidebarOnly`), and the sidebar's sections (`tab.section`): an adaptive app's
  sections that its iPad sidebar lists and its iPhone tab bar doesn't. A screen without the rail (a phone) opens on
  the home tab instead, as the app does when it turns compact.
- `connect-app`: an adaptive app (tabs on phones, a sidebar on tablets) and an app's own themes.

**Contract**

- `AppConfig.themes`, `AppTheme`, `useAppTheme`, `tab.section` and `tab.sidebarOnly` (new): nothing to adapt.

## 0.35.0 — 2026-10-21

- **An iOS kit**, `herocanvas/ios`: SwiftUI's own views as iOS draws them, for mirroring a SwiftUI or UIKit app
  without rebuilding the platform: `NavigationStack` (a screen: its large title collapsing into a glass bar, back,
  toolbar, `searchable`), `Section` (inset grouped), `NavigationLink`, `LabeledContent`, `Label`, `Picker` (segmented
  and menu), `SearchField`, `TextField`, `Toggle`, `Gauge`. Named as SwiftUI names them (Inspect and Layers say so),
  on the app's tokens, right to left as the screen is, their glyphs SF Symbols when the team made them.
- `hasSymbol(name)`, from `herocanvas`: whether an SF Symbol was made.
- `connect-app`, `mirror-screen` and AGENTS.md: a SwiftUI app's mirror uses the kit; only its own components are
  written.

**Contract**

- `herocanvas/ios` (new entry) and `hasSymbol`: nothing to adapt.

## 0.34.1 — 2026-10-21

- The new commands pass the linter.

## 0.34.0 — 2026-10-21

What connecting Food Truck took by hand, now in the tool:

- **`npm run assets -- --from <path>`**: an app's images into `public/<app>/`: an asset catalog's (`.xcassets`, the 2×
  of each, folders kept), Android's `res/` (the densest of each; vector drawables listed) or any folder's; and an asset
  catalog's colors, light and dark, listed to make tokens of.
- **`npm run texts -- --from <path>`**: an app's translations into `app/i18n.<lang>.json`, from `.strings` (UTF-8 or
  UTF-16), String Catalogs (`.xcstrings`), Android's `strings.xml`, ARB or i18next JSON, merged by key.
- **`npm run shot` finds this project's dev server** on its own, on whatever port it took (Vite moves on when 5173 is
  taken, often by another project): no more `--base`. The dev server says which project it serves (`/__hc/status`).
- `connect-app` and `mirror-screen` use the new commands.

## 0.33.0 — 2026-10-21

- **SF Symbols on the screens**: `<Icon name="sf:box.truck" />`, beside Material Symbols. `npm run symbols -- <name>…`
  renders the app's SF Symbols with the Mac's own copy (any weight: `trophy:semibold`), crisp masks in the text's
  color; `npm run symbols -- --from <Assets.xcassets>` turns the app's own symbols (`.symbolset`) into vectors. They go
  in `public/symbols/` and `app/symbols.json`, the team's. `fill` picks a symbol's `.fill` variant and `weight` its
  weight, when made. HeroCanvas ships none: Apple's license lets them be used to design apps for its platforms.
- `connect-app` and `mirror-screen` use the app's own icons: SF Symbols for an Apple app, Material otherwise.

**Contract**

- `Icon` takes `sf:<name>`; `app/symbols.json` and `public/symbols/` are new, the team's. Nothing to adapt.

## 0.32.3 — 2026-10-21

- `mirror-screen`, from mirroring all of Food Truck: translations converted from the app's files into one JSON per
  language, never retyped; what only the platform draws (maps, charts, video) drawn as close as the web allows and
  said so; an app's custom symbols as the closest Material Symbol.

## 0.32.2 — 2026-10-21

- `mirror-screen`: a bar fixed at the top spans the screen's whole width (its side margins taken back), or the page
  shows beside it as it scrolls under.

## 0.32.1 — 2026-10-21

- **A sidebar app upright on a tablet**: when its list and detail show one at a time (an iPad upright), a section
  slides over the sidebar across the whole screen, as SwiftUI does, instead of opening in the tablet's side panel.
- `connect-app`: an iPhone app runs on the iPhone Duo too: an iOS app's targets keep it.

## 0.32.0 — 2026-10-21

- **Page describes the layout, it doesn't edit it**: how a page's list and detail show on this display (side by side,
  or one at a time and from what width), the iPhone Duo's right column, the tablet's side panel and the size class
  are read-only lines of Layout, in words for any layout. The controls that overrode them by hand (and saved them to
  `screen-config.json`) are gone: they're set in code. "Stack" is "Open pages".
- **An app with no rail keeps no room for one**: `appConfig.layout.railWidth: 0` (a sidebar app), said in the
  contract and in `connect-app`. Page's Navigation says when the app draws its own.

**Contract**

- `ScreenLayout.railWidth: 0` means no rail: set it if your app has none on tablets.

## 0.31.0 — 2026-10-21

- **The layout has iOS's size class**: `layout.horizontalSizeClass` (`compact` or `regular`), for a screen that lays
  out by it (SwiftUI's `horizontalSizeClass`: a List on iPhone, a Table on iPad). Regular on tablets and on a big phone
  turned (900 wide or more), as iOS has it. `mirror-screen` says so.
- **Page's list–detail reads a root's split right**: it measured a sidebar app's root by the side panel's width and
  said it stacked while it showed side by side.

**Contract**

- `Layout.horizontalSizeClass` (from `useSim().layout`): new, nothing to adapt.

## 0.30.0 — 2026-10-21

From connecting a real app for the first time (Apple's Food Truck, SwiftUI):

- **The app's theme applies itself**: `app/theme.css` was only read as text (Tokens, Inspect) and the screens showed
  the kit's defaults unless the app imported it. Now HeroCanvas applies it, as it does the tour's.
- **A root page can be a list–detail**: a sidebar app (SwiftUI's `NavigationSplitView`, a split view, Material's
  list-detail) is a root page with a `split`, its sections pushed over it. On a wide screen the sidebar stays and the
  section shows beside it; the tablet's side panel doesn't open over it. Until now only pushed pages could split.
- **Right-to-left languages mirror the screens** (Arabic, Hebrew, Persian, Urdu…): the screen takes `dir="rtl"`, so
  rows, bars and the status bar flip, as iOS and Android do.
- **The tool's tests don't depend on the app**: they look devices up among all of them (`findAnyDevice`), whatever
  the app targets, and accept `/` as a page's path.
- `connect-app` knows more: sidebar apps, an iOS app's theme from the platform's values, images from an asset
  catalog, right-to-left texts, platforms HeroCanvas has no device for, naming the copy after the app.

**Contract**

- `app/theme.css` needs no import: if the app imports it, the import can go (keeping it does no harm).
- A root page may have `split`: nothing to adapt.

## 0.29.3 — 2026-10-21

- **About credits the MacrosFirst team**: made by Santiago Quiss and Agus Salas, in collaboration with the
  [MacrosFirst](https://macrosfirst.com) team, as the README says.

## 0.29.2 — 2026-10-21

- **The built site works under a path** (GitHub Pages' `user.github.io/repo`), not only at a domain's root: the build
  is relative (`base: './'`) and the tool's own images (the rail's logo, About's icon, the tour's icon and emblem, the
  favicon) are reached through `import.meta.env.BASE_URL`. The README's Deploy has GitHub Pages' workflow.

## 0.29.1 — 2026-10-21

- **"Superpowers for Designers"**, HeroCanvas's tagline, under its name on the About page and at the top of the README.

## 0.29.0 — 2026-10-21

- **The tour says how you work with HeroCanvas**: AI first, every change asked of the agent, not drawn by hand as in
  Figma, with words, screenshots, references or Figma links. Welcome has a card for it, second ("You ask, your agent
  builds.", with its illustration: a request with a screenshot and a Figma link becoming a change), and the Tour
  opens with a step of its own, "Working with your agent", with what to try.
- `Illustration` takes `agent`; the deck's cards take a green tint (dark text).

## 0.28.0 — 2026-10-21

- **Apache License 2.0**, instead of PolyForm Shield: open source, free to use, change and share, commercial uses
  included. A `NOTICE` file names its creators, Santiago Quiss and Agus Salas, and any copy or project built from it
  keeps it (the license's section 4(d)); nothing has to show in an app's interface. The README, the About page and
  `package.json` say so; updates bring `NOTICE` too.

## 0.27.0 — 2026-10-21

- **Inspect speaks no one framework**: sizes are Fill, Hug or Fixed and how (the room left in its parent, stretched
  by it, pinned to two sides, its content), alignment is Along / Across (Start, Center, Space between…), a pinned box
  says its sides, a text's overflow its lines and "…", a color at an opacity is its token at that share. It used to
  say them in Flutter's names (Expanded, CrossAxisAlignment.stretch, MainAxisSize, Positioned, TextStyle,
  .withValues(alpha:)) for any app.
- **Inspect's Code**: with a code connector, the call as the app's code writes it; without one, the component as the
  mirror writes it, in JSX, and it says which.
- **Spacing and radius by the app's own tokens** (`--app-space-*`, `--app-radius-*`) in Inspect and handoffs, instead
  of a fixed scale (Spacing/2x, Corner radius/L) from another project: a value none of them has is flagged.
- `CONTRIBUTING.md`, issue and pull request templates; the repository has a description and topics.

## 0.26.3 — 2026-10-21

- **Every test runs**: the four that needed the old sample app (Tasks) now run on whichever pages are loaded (the
  tour's, or the connected app's); 211 pass, none skipped.
- **Dependencies up to date** within their ranges (React 19.3.1, React Router 8.5, Vite 8.3.5, Vitest 5.0.5, oxlint),
  and happy-dom 21 (tests only), which closes a critical advisory.
- The docs no longer mention the project HeroCanvas came from.

## 0.26.2 — 2026-10-21

- **Inspect names Figma and the code only when they're connected**: a token without a code name no longer says
  "Only in Figma" (now "Not in the code", and only with a code connector), and a style's Figma name shows only with
  a Figma file connected.
- **Inspect selects any element by default**: All first and on, Components second.

## 0.26.1 — 2026-10-21

- **Layers speaks the components' states**: its legend and icons were still Library / In app / Local in their old
  colors; now they're the gallery's: Matches code, Differs from code, Local (and In the app when the app has widgets
  of its own), each component's color and word from the same state. With no app connected, only Local.
- **Inspect's tier only when given**: the component's tier (atom, molecule…) shows when the code or Figma names one,
  never guessed, and no longer in the old colors; its state against the code is the colored badge.

## 0.26.0 — 2026-10-21

- **An app says which devices it's for**: `appConfig.devices` (`DeviceTargets`: `platforms` iOS and/or Android,
  `types` phone, foldable, tablet), and the designer offers only those, in the device menus, a set's +, Compare's
  presets (none left empty or repeating All devices) and Capture. Left out: every device, as before. The canvas opens
  on the iPhone 17 Pro, or the first target when it isn't one. A real phone is still matched against every device.
- `connect-app` reads the targets from the app's code (an Xcode or Android project alone, its device family, the
  platform folders it ships); `app/config.ts` shows examples.

**Contract**

- `appConfig.devices` (optional) and the `DeviceTargets` type, exported from `herocanvas`. Nothing to adapt: without
  it, every device stays. To narrow them, add it to `app/config.ts`, e.g. `devices: { platforms: ['ios'] }`.

## 0.25.4 — 2026-10-21

- **A phone for every page** in the lists of pages (Pages, Flow, the changes menu), instead of an icon per role (a
  tab, a document…) that didn't read: the role stays in its tooltip, badge and indent.

## 0.25.3 — 2026-10-21

- **Swiping on past Welcome's last card opens the Tour**, as Take the Tour does; so does Next there, instead of
  being off. `CardDeck` takes `onFinish`.

## 0.25.2 — 2026-10-21

- **Text size says whose sizes they are**: the slider is the device's system's, and now shows it: under it, iOS's
  seven Standard sizes and its five Accessibility ones (Larger Text, AX1–AX5) as named ranges, the current one
  stronger; on Android, its one font size range, 85% to 200%; and a line saying so.

## 0.25.1 — 2026-10-21

- **No personas: the picker all the same**: Scenarios › Persona shows "Anonymous user" in its usual dropdown, and
  opening it lists them over the empty state (what personas are, what to ask the agent). Capture lists personas only
  when the app has some.

## 0.25.0 — 2026-10-21

- **Scenarios › Persona is always there**: with no personas, it shows the one user every app has ("User", anyone with
  the app's sample data) and what personas are, with what to ask the agent to make some.
- **One language, no language picker**: a device's header drops its language when the app has only one, and
  Scenarios › Language shows it with how to add more (ask the agent for the app's languages).

## 0.24.1 — 2026-10-21

- **The comment cursor on every device**: with several devices on the canvas, their touch pointers stayed on in
  comment mode and hid it; now they step aside, as the single device's already did.

## 0.24.0 — 2026-10-21

- **Comments without a shared store say so kindly**: a quiet note instead of a yellow warning, with the two ways to
  share them: Supabase, ready to go (`supabase.sql`, `supabase.json`), or a database the team already has (an
  adapter in `src/comments/backend.ts`), either set up by the agent.
- **No tags on comments for now**: Design, Handoff, Copy… are gone from the composer, the threads and the panel's
  filters. Comments are still stored with one (design), so a connected table needs nothing.
- **Comment opens the Comments tab**: the toolbar's Comment (or C) shows the right panel on Comments.

## 0.23.6 — 2026-10-21

- **The launch plays only where the app starts**: opening (or reloading) on any other page, a tour step, another
  tab, goes straight to it, as an app restored there would. Replay (Pages, Scenarios) still plays it anywhere.

## 0.23.5 — 2026-10-21

- **The ring of the + beside the devices a touch softer** (20% of the icon's color, from 30%).

## 0.23.4 — 2026-10-21

- **The + beside the devices a little less faint**: a ring of the icon's color, mostly see-through, and the button
  nearer to full at rest.

## 0.23.3 — 2026-10-21

- **The room between devices follows how many there are**: 56 for two, 40 for three, 24 for four or more, so a few
  breathe and many still show large.
- **Subtler + buttons**: at rest only their + in a faint ring, solid with a shadow when pointed at; the one between
  two devices is smaller, so it never sits over them.

## 0.23.2 — 2026-10-21

- **The tour's beacons in the emblem's red**: its yellow didn't show on the light interface.

## 0.23.1 — 2026-10-21

- **The tour's beacons in the emblem's yellow** instead of the interface's blue, their ring a little stronger at
  its faintest so it shows on white.

## 0.23.0 — 2026-10-21

- **The tour points at what it talks about**: while a step is open on the device, each part of the interface it
  names pulses (a dot at its corner rippling out, a ring around it in its shape): Inspect and Layers, the device
  menu, rotate and +, Light / Dark and the interface's moon, Pages and Flow, Scenarios, the Live menu and Comment,
  Capture. A part stops once clicked; opening the step again brings it back.
- Steps declare their `spots`; the designer's controls carry `data-tour` (AGENTS.md: a new part's step names its own).

## 0.22.1 — 2026-10-21

- **The bar's glass, as iOS draws it**: an even, lighter blur that ends straight, with a very faint line under it,
  instead of fading out downward.

## 0.22.0 — 2026-10-21

- **The tour's titles behave as iOS's**: a tab opens with an empty bar over its large title (34, at the content's
  left); scrolled, the content goes under the bar, which blurs it, and once the large title is under it, its title shows in the bar, small and centered. The
  bar stays at the top; pushed pages get the same glass. Replaces 0.20.0's centered, smaller titles.
- `NavigationBar` takes no back button (a tab's bar) and `titleShown`; `LargeTitle` no longer takes `top`.

## 0.21.1 — 2026-10-21

- **Welcome's Capture card in purple**, titled "Screens ready to share." with a clearer line, instead of teal and
  "Show it off.". The deck's cards take a purple tint instead of teal.

## 0.21.0 — 2026-10-21

- **A Capture card on Welcome**: "Show it off.", before the tour's card, with its illustration (a phone turned in 3D
  in a camera's frame, Image or Video, recording, the device's colors). `Illustration` takes `capture`; the deck's
  cards take a teal tint.
- **Larger illustrations on tablets**: they grow with their card up to 1.6× (1.25× before).

## 0.20.1 — 2026-10-21

- **Welcome on tablets**: its deck takes more of the screen (up to 580 wide and 790 tall, from an iPad mini up), and
  "Welcome to HeroCanvas" is centered on every device.

## 0.20.0 — 2026-10-21

- **The tour's tab pages**: their titles centered and a size smaller (Title, 28); on tablets the content as wide as
  about 70% of the screen (a phone keeps its whole width).
- **The tour's rail shows its labels** on tablets: each tab its icon and its name beside it, as an iPad's sidebar
  (the rail 200 wide).

**Contract**

- `appConfig.layout` (optional, `ScreenLayout`, exported from `herocanvas`): the room the app's screens give its
  navigation, its rail's width and the like, which until now only a proposal could set. A proposal's layout now
  applies over the app's. Nothing to adapt: without it, the defaults stay.

## 0.19.1 — 2026-10-21

- **The launch's color leaves with it**: the screen takes the launch's background only while its screen shows, and
  the page's again as the exit starts, declared rather than set and restored by hand. The areas beside a tablet's
  rail or the iPhone Duo's column no longer stay the launch's blue.
- **Welcome's shadows reach under the column**: a plain screen (the tour's Welcome) doesn't clip, so its cards'
  shadows go on under the iPhone Duo's column and a tablet's rail, which have no background of their own.

## 0.19.0 — 2026-10-21

- **A device's header fits its device**: when its controls don't fit above a device (a set zoomed out), the ones
  that don't go into a ⋯ menu, the least used first (language, version, video layout, rotate, displays); the name
  keeps what room it can, and remove stays out, last of all.
- **Devices closer together**: a set's devices sit 20 apart instead of 48, and the + at its ends (and beside a
  single device) closer to them, so Fit shows them larger.

## 0.18.2 — 2026-10-21

- **Welcome's last card draws the tour**: its seven stops, in their own icons and colors, orbiting slowly around a
  phone with HeroCanvas's icon, instead of the emblem. `Illustration` takes `tour`.

## 0.18.1 — 2026-10-21

- **Welcome's deck swipes as it should**: a short flick moves on (it's the speed that counts, or a drag past 15% of
  the card, measured in the device's own size), and a drag always ends when the button is let go, even outside the
  deck, instead of the card staying stuck to the pointer. No text selection or image drag while dragging.

## 0.18.0 — 2026-10-21

- **Welcome as a deck of cards**: the icon beside "Welcome to HeroCanvas", over a stack of cards in color to swipe
  (or drag, or step with the buttons under it), as Wallet holds them. Each card has its own illustration (code
  becoming a screen, the devices and themes, versions to compare, a handoff spec) whose pieces pop in when it comes
  to the top; the last one is "Start with the Tour". Replaces 0.17.0's pages.
- **In the tour's kit**: `CardDeck`, `DeckCard` and `Illustration`, with stories; a yellow tint (`--app-yellow` in
  the tour's theme). Gone: `Pager`, `PageControl` and `Hero`, which nothing uses now.

## 0.17.0 — 2026-10-21

- **Welcome in pages**: "Welcome to HeroCanvas" under the icon, then pages to swipe (what it is, the goal, how it
  works) with a page control, the last one "Start with the Tour". No long scroll; on a short phone the hero drops its
  line so the tallest page fits.
- **Pager and PageControl** in the tour's kit, with stories: pages swiped one at a time (a mouse drags them too), a
  dot per page. `Screen` takes `plain` for a screen laid out in its own height, without a large title.

## 0.16.2 — 2026-10-21

- **Welcome's icon shines when tapped** instead of spinning: a band of light across it, in its shape. It still floats
  and tilts after the pointer.

## 0.16.1 — 2026-10-21

- **The launch settles instead of snapping**: flying to a component, the icon lands a little bigger and both shrink
  into place together while one crossfades into the other (the icon fading out faster than the component fades in).
  Two images that don't match to the pixel read as one thing changing, not a jump.

## 0.16.0 — 2026-10-21

- **The tour's launch with its emblem**: the emblem alone on the blue (`brand/hc-emblem.png`), flying onto the emblem
  inside Welcome's app icon (`brand/hc-icon.png`, its rounded tile and depth) and crossfading into it as it lands,
  aligned to the pixel: no jump. The icon starts floating only once the launch is over.
- **The launch's exit lands exactly**: on the component's `data-launch-anchor` when it has one, without overshoot,
  crossfading into it.
- **Contract** (additions, nothing to adapt): `LaunchConfig.iconShape` (`none`: an image with its own shape, the
  sheen following it), and `data-launch-anchor` for where an exit lands inside a component.

## 0.15.2 — 2026-10-21

- **The launch edge to edge**: no light hairline around it any more. Under the launch screen the app isn't shown yet
  (still laid out, for its exit to find where the icon lands), the screen takes the launch's background while it plays,
  and the launch reaches past the screen's rounded clip.
- **Fix**: Scenarios › Launch Off played it anyway on the dev server (React runs effects twice there, read as a
  replay); a replay is now told by its count.

## 0.15.1 — 2026-10-21

- **The launch in Pages**: a Launch section on top, with Launch screen: it opens the app's first screen and plays the
  launch on every device, again each time it's picked, to watch it while building it. Replays (here and Scenarios'
  Replay) play even with the launch Off, and no longer go in the URL.

## 0.15.0 — 2026-10-21

- **Launch, for any app**: an app declares its launch screen in `appConfig.launch`, in the four phases iOS and Android
  share: the **screen** (background per theme, icon, Android's icon background and brand mark), how the icon
  **enter**s (none, fade, spring, shine), how long it **hold**s while the app loads, how it **exit**s (fade, zoom,
  slide, or the icon flying to a component of the first screen). The simulator plays it on every device on a cold
  start, over the app and its navigation, under the status bar.
- **Scenarios › Launch**: once since HeroCanvas loaded (the default), every time a screen opens, or off; Replay.
- **The tour declares its launch** like any app (it had its own): the splash, then its icon flying to Welcome's.
- **`connect-app`** reads a launch screen from the code: iOS's Info.plist or storyboard, Android's SplashScreen theme
  and API, `flutter_native_splash`, Expo's `splash`.
- **Contract** (additions, nothing to adapt): `AppConfig.launch` (`LaunchConfig`), and `useLaunchPhase()` from
  `herocanvas` for a screen to start its entrance when the launch is over.

## 0.14.0 — 2026-10-21

- **Welcome opens with a launch**, to show the motion a screen can have: a splash in the brand's blue where the app
  icon springs in and a sheen sweeps it; the icon flies to its place in the hero (a shared element) while the blue
  fades; the sections rise in one after another. Then the icon stays alive: it floats, tilts in 3D after the pointer
  with a glare, and spins when tapped. Springs from `kit/motion`, transforms and opacity only; still in Flow and with
  reduced motion.
- **Scenarios › Launch**: once (the default) or every time Welcome opens; changing it plays it again.

## 0.13.0 — 2026-10-21

- **A component against the code, in three words**: Matches code, Differs from code, or **Local** (only in
  HeroCanvas, not in the app's code), which replaces "Not in code" and its "build it". Where it came from is a note,
  not a state. A component's page shows its state beside its name; tiers (Atoms…) only when Figma or the code gives
  them, else one list, Components (no more "Local" as a group).
- **The tour in Components and Tokens**: its nine components have stories (all Local), and its look is a theme of
  `--app-*` tokens with iOS's values (`src/tour/theme.css`), so Tokens lists them and the device's text size scales its
  type through its text styles.
- **Tokens without a code connector**: no more "Not in the code" in red on every token; the tour's say Local, an
  app's say nothing until a connector names them.
- **Fix**: Tokens read none of the space, corner and type tokens (a comment before their block hid it): they show now.
- **Contract**: none for a team's app.

## 0.12.0 — 2026-10-21

- **The tour is the starting point, on `main`**: the Tasks sample app is gone (it's kept in the `sample-tasks` tag), and so
  is the `empty` branch. A fresh copy opens on HeroCanvas's own tour until an app is connected.
- **The tour after iOS**: three tabs, Welcome (what HeroCanvas is, its goal, how it works), Tour (a page per part) and
  Get Started (connecting an app's code or a Figma file). Large titles, inset grouped lists, Settings-style icon tiles,
  iOS's system colors in light and dark, SF Pro, capsule buttons, and Liquid Glass on the tab bar, the back button and
  Copy. Its type follows the device's text size.
- **Contract**: none for a team's app. The tool's tests that used Tasks's pages are skipped.

## 0.11.1 — 2026-10-21

- **The tour's Welcome** offers two ways to begin, the app's code or a Figma file: no more "Look at a sample app", since
  the tour is already one.

## 0.11.0 — 2026-10-21

- **The tour**: with no app connected, HeroCanvas shows an app of its own (`src/tour`), declared and built like any
  app: a Welcome tab with the ways to connect yours, and a Tour tab with a page per part of HeroCanvas (devices, light
  and dark, Inspect and Layers, Pages and Flow, Scenarios, proposals and comments, Capture), each saying what it is
  and what to try on the interface around the device, then on to the next.
- **Everything works on it**: Pages and Layers list the tour's pages and components, Inspect names them, the Page
  panel, Scenarios, Comments, Live and Share are on again, Flow lays the tour out, Capture shoots it, and devices
  compare side by side (a tab bar on phones, a rail on tablets). Components and Tokens still say what they show.

## 0.10.0 — 2026-10-21

- **The welcome is a screen**: with no app connected, the devices show HeroCanvas's welcome as an app screen (on the
  app's tokens, so the device's theme and text size apply): the three ways to begin, each ready to copy. It replaces
  the right panel's Get started tab, which took room from the panels.
- **Flow and Capture work in empty mode**, on the welcome screen: try them, take images and videos, before there's an
  app. Components and Tokens keep saying what they show.

## 0.9.0 — 2026-10-21

- **Empty mode**: with no app connected, HeroCanvas shows its whole interface instead of a page of its own. The
  device shows where the app's screens will be; each panel (Pages, Layers, Page, Scenarios, Comments, Proposal,
  Components, Tokens) says what it shows once there's an app; Flow, Components, Tokens and Capture say the same on
  the canvas; Live, Inspect, Comment and Share are on view but off, their tooltips saying what they do. The devices,
  their themes and sizes work.
- **Get started** is the right panel's first tab in empty mode: the three ways to begin, ready to copy.

## 0.8.0 — 2026-10-21

- **Get started**: with no app connected (it declares no pages), HeroCanvas opens on a page that guides the start
  instead of failing: connect the app's code (recommended), start from a Figma file, or look at the sample app first,
  each as a request to the agent, ready to copy. Light and dark.
- **The `empty` branch**: HeroCanvas with no app at all, for a clean start; `main` keeps the sample app.
- **`connect-app` from Figma**: with no code, or when the design leads, the skill builds the mirror from a Figma file
  (frames, prototype links, variables, components), through the agent's Figma connection.
- **Tests without the sample app**: the tool's tests that use the sample app's pages are skipped when another app,
  or none, is connected; with none, a test checks Get started.

## 0.7.0 — 2026-10-21

- **The `new-persona` skill**: one or several personas for the connected app. It reads the app for what about a user
  changes its screens (account state, plan, role, how much data, language), proposes a set or asks what defines each
  one (the app's own values as options), and saves each with its mock data, derived like the rest, and a photo if
  wanted; then checks the screens as them.
- **`npm run persona:avatar -- <image> <id>`**: a persona's photo from an image the person gives: its centered square
  at 256 px, in `public/personas/<id>.png` (JPEG, HEIC and others converted with macOS's `sips`). No photo: their
  initials, as before.

## 0.6.6 — 2026-10-21

- **Page icons by role**: Pages, Flow, the changes menu and a component's places show each page by its role in the
  navigation, from one vocabulary (`ROLE_ICONS`): a tab, a pushed page, a cover, before the app. No longer a tab's own
  icon, which an app may not have, or may have one a Material Symbol can't draw (it showed as text). Hover names the
  role.

## 0.6.5 — 2026-10-21

- **One surface for menus and popovers**: the version's changelog, Live, the dropdowns, the persona and token menus,
  the comment popovers and Capture's menu share it (`src/theme/surface.module.css`): the same background, radius and
  shadow, which in dark has a lighter edge and a deeper shadow so it no longer blends into the background.
- **Live's empty state**: with no proposals, what one is and how to start it, instead of the table's headers alone (or,
  with all of them archived, where they are).

## 0.6.4 — 2026-10-21

- **The rail's ⓘ** shows no version number (the rail is 60px wide: a version like 0.125.34 wouldn't fit). The version is
  in its tooltip and on the About page.

## 0.6.3 — 2026-10-21

- **About, a page of its own**: no toolbar over it (the versions, proposals and Share are the app's), a back arrow at
  the top left to where it was opened from (the prototype, from a link), and its header centered: the app icon at
  192px, sharp at 96, over a larger name and the version.

## 0.6.2 — 2026-10-21

- **Authors**: HeroCanvas is made by Santiago Quiss and Agus Salas, both credited with their GitHub profiles on the
  About page, in the README and in `LICENSE`'s required copyright notice.

## 0.6.1 — 2026-10-21

- **HeroCanvas's page**: an ⓘ at the bottom of the left rail, over the light / dark switch, with HeroCanvas's version
  under it, opens About (`#/about`): who made it, its license and this changelog, as a page of its own (no side
  panels). It replaces the ⓘ beside the version in the toolbar.
- **The copy's version** in the toolbar is a button like its neighbors (the left panel's toggle, the Live menu), with
  the same border.

## 0.6.0 — 2026-10-21

- **Two versions, two changelogs**: a copy's own (`package.json`'s `version`, the root `CHANGELOG.md`: the team's
  mirror and proposals) at the top left of the toolbar, where its changelog opens; HeroCanvas's (`src/version.json`,
  this file) in an ⓘ beside it, with who made it and its license. Here the root changelog is the sample app's.
- **License**: PolyForm Shield 1.0.0 instead of MIT. Free to use, change and share, companies and commercial apps
  included; not to offer a product that competes with HeroCanvas. Source-available, not open source.
- **Contract**:
  - HeroCanvas's version is `src/version.json`, no longer `package.json`'s `version`, which is now the team's (from
    here, the update leaves it alone).
  - The root `CHANGELOG.md` is now the team's. Updating from 0.5.0 leaves HeroCanvas's old changelog there: replace
    it with your own (`## 0.1.0 — <date>` headings), or delete it.
  - `LICENSE` is now PolyForm Shield 1.0.0; `package.json`'s `license` is yours to set (an update doesn't touch it).

## 0.5.0 — 2026-10-21

- **Updates**: `npm run update` brings a newer HeroCanvas into a copy, from the repository's tags with the git
  credentials already set up. The tool's files (`scripts/update/tool-files.json`, read from the new version) are
  replaced; those the team changed are merged three ways, and a clash is left marked; `package.json` is merged by
  field; `app/`, `proposals/`, the config and `brand/` are never touched. `--dry-run` shows what it would do, and it
  prints the changelog in between. Copies from before 0.5.0 lack the command: copy `scripts/update*` in once.
- **The `update-herocanvas` skill**: runs it, resolves the clashes keeping both sides' intent, adapts `app/` and
  `proposals/` to each **Contract** item, then checks and shows the result.

## 0.4.0 — 2026-10-21

- **The team's code and the tool, apart** (as Laravel's skeleton and framework): `app/` and `proposals/` at the root
  are the team's, `src/` is the tool's and what updates replace. The README's layout and AGENTS.md say which is which.
- **The contract**:
  - The app and proposals import the tool only as `herocanvas` (`src/index.ts`, the public API: the same import
    once the tool is a package). A test fails on an import reaching into `src/`.
  - The tool reads the app as `@app`. Moved: `src/app` → `app/`; proposals `src/proposals/<slug>` →
    `proposals/<slug>`; the saved screen config `src/nav/screen-config.json` → `app/screen-config.json`; `AppConfig`,
    `AppNavigation` and `Persona` from `app/types.ts` to the tool (`herocanvas`).
- **Developer experience doc**: the Laravel model, and when it's 1.0: when the contract stops changing, not when the
  features feel done.

## 0.3.1 — 2026-10-21

- **Developer experience doc**: how a team's copy gets HeroCanvas's updates (template, clone, an update command, a
  package) and how they can change the tool itself and still update (configure, extend, eject a piece, eject it all).

## 0.3.0 — 2026-10-20

- **Stories for the sample app**: AppBar, Avatar, Checkbox, EmptyState, ListSection, ListTile, ProjectIcon and
  TextField, each with the variants the app uses (the gallery was empty). Their texts and data come from the app's.
- **Sample data, said so**: the sample app's data lives in `src/app/data/sample.ts` (was `tasks.ts`), marked as made
  up, with helpers for stories (`sampleTask`, `sampleProject`). "Demo" is "sample app" everywhere, and the README says
  its data is invented.
- **Gallery**: without a Figma inventory, the overview no longer shows an empty "0 of 0 Figma components" line.

## 0.2.0 — 2026-10-20

- **Icons from the logo**: the favicon (and the rail's logo), the home-screen icons and the web app manifest are made
  from `herocanvas.config.ts`'s logo, served by the dev server and written by the build (`scripts/vite/png.ts`: PNG
  read, scaled and written, no dependency). Changing the logo changes them all; the hand-made ones in `public/` are
  gone. The 512px icon is a fifth lighter.

## 0.1.0 — 2026-10-20

- **The skeleton**: the canvas and its devices, the simulator (navigation, list–detail, sheets that become menus,
  popovers and dialogs on large screens, the system keyboard, accessibility text sizes), Flow, Scenarios, proposals,
  comments, Capture (images and video), Inspect, Layers and the component gallery.
- **The app boundary** (`src/app`): an app gives its settings (`config.ts`), its pages (`pages.tsx`) and its
  navigation (`nav/`); the tool reads nothing else. Tokens (`--app-*`, `src/kit/tokens.css`) carry its look into the
  overlays the simulator draws.
- **A demo app** (Tasks): tabs, a project list beside its tasks on wide screens, a task's page, a welcome flow, two
  personas and two languages.
- **MIT license**.
