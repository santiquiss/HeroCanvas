// The app viewport: theme root, base tab, push layers (or the split panel), covers, overlays and system chrome.
// Every entry of the navigation stack is its own layer, so navigation can go any number of levels deep.
// The app's theme, applied to the screens (its tokens and aliases over the kit's): loaded with what draws them.
import '../design/appTheme';
import { SIDE_PANEL_PAGE, useSidePanel } from '../nav/sidePanel';
import { appConfig } from '@app/config';
import { useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { DesignOverride } from '../design/overridable';
import { composePages } from '../nav/manifest';
import { findProposal } from '../proposals';
import { HOME, LAUNCH, NAVIGATION } from '../nav/pages';
import { useLaunch } from './launch';
import { LaunchPhaseCtx } from './launchPhase';
const { SideNav, SideRail, TabBar, Overlays: AppOverlays, ColumnBar: AppColumnBar, TopBanner } = NAVIGATION;
/** The app's own wrapper around each screen (AppNavigation.Screen), or none. */
const AppScreen = NAVIGATION.Screen ?? (({ children }: { children: ReactNode }) => <>{children}</>);
import { Icon } from '../components/Icon';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { SNACKBAR_MS, sheetMaxWidth, type DialogProps, type PopoverProps, type SheetProps, type SnackbarProps } from '../kit';
import { KIT } from '../kit/appKit';
import { Toast } from '../components/Toast';
import { useDesignRoot } from '../design/DesignContext';
import { DetailPanelCtx, NavCtx, PageScope, RightEdgeCtx, SplitCtx, useNavRoot, type Nav, UnderRailCtx } from '../nav/context';
import { useAppTheme } from './appThemes';
import { BackDispatcherCtx, createBackDispatcher, registerBackTarget } from './back';
import { sideColumnFor, splitFor, useScreenConfig, type ScreenConfig } from '../nav/screenConfig';
import type { PageDef, PageRef, SplitConfig } from '../nav/types';
import { ChangesOverlay } from './ChangesOverlay';
import { LocateFlash } from './locate';
import { anchoredFloats, CONTENT_OVER_BARS, listDetailActive, phoneMotion, tallSheetTop, tasksKeepNav, type Layout } from './layout';
import { EASE, EXIT_MS, PAGE_MS, SWAP, TAB_IN_MS } from './motion';
import { screenRegions } from './regions';
import { boxInScreen, counterpartIn } from './anchor';
import { ColumnBar, ColumnBarCtx, ColumnNavCtx, createColumnBar, PageOpenCtx, SIDE_NAV_ATTR } from './columnBar';
import { DropDownLayer } from './DropDownLayer';
import { RESET_APP_EVENT, useSim, type SheetSpec, type SnackbarSpec } from './SimContext';
import { isTextField, KeyboardInsetCtx, useKeyboardInset } from './keyboard';
import { CornerStatusImage, HomeIndicator, LandscapeCamera, StatusBar } from './SystemChrome';
import { pointerOf } from '../devices/devices';
import { SystemKeyboard } from './SystemKeyboard';
import { useAccessibility } from './scenario';
import { isRtl, useLanguage } from './language';
import { textSystemOf } from './systemText';
import { systemTextVars } from '../theme/systemTextVars';
import { useRealKeyboard } from './useRealViewport';
import { usePresence } from './usePresence';
import { ScreenLayerCtx } from './screenLayer';
import { PopScopeCtx, type PopScope } from './popScope';
import { bounceWheel } from './bounce';
import { SHEET_ATTR } from './sheetLinks';
import { sheetPresentation } from './sheetPresentation';
import { t } from '../i18n/ui';

const T = `transform ${PAGE_MS}ms ${EASE}`;
const SHADOW = '-8px 0 24px rgba(0,0,0,0.12)';
/**
 * The same shadow drawn only to the left (offset and spread so its blur ends at the layer's right edge): beside the
 * iPhone Duo right column, where the layer lets its controls' shadows past that edge, it doesn't tint the column.
 */
const SHADOW_LEFT = '-16px 0 24px -8px rgba(0,0,0,0.12)';
/**
 * How far past its edge the app's area still draws: a control's shadow where the page has no side padding (against the
 * iPhone Duo's column) shows whole, as the app draws it, instead of cut at the edge. The column is above the pages.
 */
const SHADOW_ROOM = 24;
/**
 * The screen's layers, bottom to top: the split panel, pushed pages (beside the tablet rail), the rail (the app's nav: over the pages beside it, so its shadow falls on them), covers (full pages over everything, the rail too),
 * the snackbar (over the pages, under the sheets' and dialogs' routes, as a scaffold has it), dialogs, Inspect.
 */
const Z = { panel: 20, push: 40, rail: 70, cover: 71, banner: 80, column: 84, snackbar: 85, dialog: 91, inspect: 97 };

interface Entry {
  ref: PageRef;
  /** Index in the navigation stack. */
  index: number;
  /** Master–detail page: its split config and the child shown in the detail pane (stack top, else the default). */
  split?: {
    config: SplitConfig;
    detail: Entry;
    selected: PageRef;
    isDefault: boolean;
  };
}

const entryKey = (e: Entry) => `${e.index}:${e.ref.id}:${JSON.stringify(e.ref.params)}`;

/**
 * Master–detail pages that are wide enough keep the pages above them in their detail pane instead of new layers:
 * the first such page in `entries` absorbs the rest (its pane shows the top one, or its default child).
 */
function foldSplit(entries: Entry[], width: number, cfg: ScreenConfig, def: (id: string) => PageDef, layout: Layout): Entry[] {
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    const config = splitFor(e.ref.id, def(e.ref.id), cfg);
    if (!config || !listDetailActive(layout, width, config.minWidth)) continue;
    const rest = entries.slice(i + 1);
    const top = rest[rest.length - 1];
    const detail = top ?? { ref: config.defaultChild, index: e.index + 1 };
    // The master highlights the row that was opened (the first page above it), even when deeper pages are shown.
    const selected = rest[0]?.ref ?? config.defaultChild;
    return [...entries.slice(0, i), { ...e, split: { config, detail, selected, isDefault: !top } }];
  }
  return entries;
}

/** Master pane (the page itself) and detail pane side by side. */
function SplitView({ entry }: { entry: Entry }) {
  const { config, detail, selected, isDefault } = entry.split!;
  const scope = {
    masterIndex: entry.index,
    masterId: entry.ref.id,
    selected,
    isDefault,
  };
  return (
    <div style={{ display: 'flex', height: '100%' }}>
      {/* No divider: the panes are separated by their content, as in Apple's split views. */}
      <div
        style={{
          width: config.ratio === 'equal' ? '50%' : config.masterWidth,
          flex: 'none',
          height: '100%',
          position: 'relative',
        }}
      >
        <SplitCtx.Provider value={{ ...scope, role: 'master' }}>
          {/* The list pane never reaches the right edge. */}
          <RightEdgeCtx.Provider value={false}>
            <PageView entry={{ ref: entry.ref, index: entry.index }} />
          </RightEdgeCtx.Provider>
        </SplitCtx.Provider>
      </div>
      <div style={{ flex: 1, minWidth: 0, height: '100%' }}>
        <SplitCtx.Provider value={{ ...scope, role: 'detail' }}>
          <PageView key={entryKey(detail)} entry={detail} />
        </SplitCtx.Provider>
      </div>
    </div>
  );
}

/** A stack entry: a plain page, or a master–detail page. */
function EntryView({ entry }: { entry: Entry }) {
  return entry.split ? <SplitView entry={entry} /> : <PageView entry={entry} />;
}

// What the simulator presents with, the app's where it gives them (kit/appKit): looked up when they draw.
const KitSheet = (p: SheetProps) => <KIT.Sheet {...p} />;
const KitDialog = (p: DialogProps) => <KIT.Dialog {...p} />;
const KitPopover = (p: PopoverProps) => <KIT.Popover {...p} />;
const KitSnackbar = (p: SnackbarProps) => <KIT.Snackbar {...p} />;

function PageView({ entry }: { entry: Entry }) {
  const nav = useNavRoot();
  // The page as this screen's design has it: a device set to Live (or another proposal) shows that design's page,
  // while the navigation stays the one the screens share.
  const own = useContext(DesignOverride);
  const def = own ? composePages(findProposal(own.proposal))[entry.ref.id] : nav.def(entry.ref.id);
  if (!def)
    return (
      <div style={{ padding: 24, color: 'var(--text-normal-muted)', fontSize: 15, lineHeight: '22px', textAlign: 'center' }}>
        {own?.proposal ? t("This page isn't in this version.") : t("This page isn't in Live.")}
      </div>
    );
  const C = def.component;
  return (
    <PageScope.Provider value={entry}>
      <ErrorBoundary label={t('Page “{page}”', { page: nav.title(entry.ref) })} fill resetKey={entryKey(entry)}>
        <C params={entry.ref.params} />
      </ErrorBoundary>
    </PageScope.Provider>
  );
}

/**
 * A sliding layer. Mounts at its closed position and slides open on the next frame. `fade`: it fades and scales
 * instead (a section swapped for another, SWAP). `covered`: a page is open over it — once that page has slid in, this
 * one stops being drawn: at a fractional zoom the top page's edge is antialiased, and a thin strip of the page under it
 * (slid 25% left, so its content is at that edge) showed through. It's back the moment the page over it starts to leave.
 */
function Layer({
  open,
  animateIn,
  openT,
  closedT,
  fade = false,
  covered = false,
  style,
  page,
  pageId,
  children,
}: {
  open: boolean;
  animateIn: boolean;
  openT: string;
  closedT: string;
  fade?: boolean;
  covered?: boolean;
  style: CSSProperties;
  page: string;
  /** The page's id, for the comment pins (comments/anchor). */
  pageId: string;
  children: ReactNode;
}) {
  const [entered, setEntered] = useState(!animateIn);
  const raf = useRef(0);
  useEffect(() => {
    if (entered) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = requestAnimationFrame(() => setEntered(true));
    });
    return () => cancelAnimationFrame(raf.current);
  }, [entered]);
  return (
    <div
      data-hc-page={page}
      data-page-id={pageId}
      style={{
        ...style,
        transform: open && entered ? openT : closedT,
        visibility: covered ? 'hidden' : 'visible',
        transition: `${fade ? (open ? SWAP.in : SWAP.out) : T}, visibility 0s linear ${covered ? PAGE_MS : 0}ms`,
        ...(fade && { opacity: open && entered ? 1 : 0 }),
      }}
    >
      <PageOpenCtx.Provider value={open}>{children}</PageOpenCtx.Provider>
    </div>
  );
}

/**
 * A tab that's only in the sidebar (`tab.sidebarOnly`) on a screen without the rail (a phone): the home tab instead,
 * as an adaptive app falls back when it turns compact. Every other screen keeps the shared stack.
 */
function useCompactNav(nav: Nav, rail: boolean): Nav {
  const off = !rail && nav.def(nav.stack[0].id).tab?.sidebarOnly;
  return useMemo(() => (off ? { ...nav, stack: [{ id: HOME, params: {} }] } : nav), [nav, off]);
}

/**
 * `preview`: not inspectable, and without overlays (Flow thumbnails). `overlays` shows sheets, dialogs and toasts on a
 * preview anyway: the other screens of a device set or All devices, which share them.
 */
export function DeviceScreen(props: { preview?: boolean; overlays?: boolean }) {
  const nav = useCompactNav(useNavRoot(), useSim().layout.showRail);
  // Put back as it opens (a walkthrough's step): the screen drawn anew, so nothing a page kept of its own (a sheet it
  // opened, a switch, a scroll) is left from before.
  const [fresh, setFresh] = useState(0);
  useEffect(() => {
    const reset = () => setFresh((n) => n + 1);
    window.addEventListener(RESET_APP_EVENT, reset);
    return () => window.removeEventListener(RESET_APP_EVENT, reset);
  }, []);
  return (
    <NavCtx.Provider value={nav}>
      <Screen key={fresh} {...props} />
    </NavCtx.Provider>
  );
}

function Screen({ preview = false, overlays = !preview }: { preview?: boolean; overlays?: boolean }) {
  const { layout: L, theme, toastText, dialog, sheet, closeSheet, closeDialog } = useSim();
  const language = useLanguage();
  const nav = useNavRoot();
  const [appTheme] = useAppTheme();
  const { stack } = nav;
  const { setRoot, captureProps, inspect } = useDesignRoot();
  const [screen, setScreen] = useState<HTMLDivElement | null>(null);
  // The app's launch on a cold start (sim/launch): its phase for the screens, its overlay over them. Only when the
  // app opens on its first screen, as a cold start does: a page deeper in (a reload there) opens straight on it.
  const launch = useLaunch(LAUNCH, screen, theme, stack.length === 1 && stack[0].id === HOME);
  const a11y = useAccessibility();
  const textVars = useMemo(() => systemTextVars(textSystemOf(L.os), a11y.textSize, a11y.boldText), [L.os, a11y.textSize, a11y.boldText]);
  // The iPhone Duo column's toolbar: the top page's back or close and actions (columnBar.tsx).
  const [columnBar] = useState(createColumnBar);
  // Where the sheets a page keeps itself go (screenLayer.tsx).
  const [sheetLayer, setSheetLayer] = useState<HTMLDivElement | null>(null);
  // The system keyboard: up while a text field in this screen has focus (the last field stays while it slides away).
  const [kbField, setKbField] = useState<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const [kbOpen, setKbOpen] = useState(false);
  const [kbH, setKbH] = useState(0);
  // On the device in hand the keyboard is the system's: its height is what it hides of the window.
  const realKb = useRealKeyboard(L.real && !preview);
  // The wheel and the trackpad at a list's end: its bounce (on iPhone and iPad screens, bounce.ts decides).
  useEffect(() => (screen ? bounceWheel(screen) : undefined), [screen]);
  useEffect(() => {
    if (!screen) return;
    const onIn = (e: FocusEvent) => {
      if (!isTextField(e.target)) return;
      setKbField(e.target);
      setKbOpen(true);
    };
    // Focus moving to another field keeps it up; anywhere else (or nowhere) puts it away.
    let t = 0;
    const onOut = () => {
      t = window.setTimeout(() => {
        const a = document.activeElement;
        if (!(a && screen.contains(a) && isTextField(a))) setKbOpen(false);
      });
    };
    // A tap on a button while typing keeps the field's focus, as on iOS: the keyboard stays up until the button acts
    // (a Save that closes the sheet). Otherwise the browser takes the focus on the press, the keyboard slides away, the
    // sheet riding on it drops, and the release lands off the button: no click.
    const onPress = (e: PointerEvent) => {
      const a = document.activeElement;
      if (!(a && screen.contains(a) && isTextField(a)) || isTextField(e.target)) return;
      if (e.target instanceof Element && e.target.closest('button, [role="button"]')) e.preventDefault();
    };
    screen.addEventListener('focusin', onIn);
    screen.addEventListener('focusout', onOut);
    screen.addEventListener('pointerdown', onPress, true);
    return () => {
      window.clearTimeout(t);
      screen.removeEventListener('focusin', onIn);
      screen.removeEventListener('focusout', onOut);
      screen.removeEventListener('pointerdown', onPress, true);
    };
  }, [screen]);
  // The inspectable root. An effect, not a ref: when the active screen of a set changes, every cleanup runs before the
  // new root is set.
  useEffect(() => {
    if (preview || !screen) return;
    setRoot(screen);
    return () => setRoot(null);
  }, [preview, screen, setRoot]);

  // Split the stack: base tab, push pages, then covers (and anything pushed on top of a cover). A boot page (a
  // welcome flow) is the base of a stack with no tab under it: it goes with the covers, full screen, and the nav stays
  // out — there's no app yet.
  const boot = nav.def(stack[0].id).level === 'boot';
  const coverAt = boot ? 0 : stack.findIndex((r, i) => i > 0 && nav.def(r.id).level === 'cover');
  const end = coverAt < 0 ? stack.length : coverAt;
  const [cfg] = useScreenConfig();
  // Every layer's box comes from the regions (src/sim/regions.ts).
  // A root that's a list–detail of its own (a sidebar app) never sends its pages to the tablet's side panel: side by
  // side they go in its detail pane (baseSplit, below); one at a time they slide over it, as on a phone.
  // The app's side panel (nav/sidePanel): where the screen splits, a panel fixed on the right and the app keeps its
  // area on the left; elsewhere it takes the base, over the tab the user was on.
  const panelOn = useSidePanel().on && !boot;
  const regions = screenRegions(L, panelOn);
  const panelInBase = panelOn && !regions.panel;
  // The panel stays a moment after it closes, fading out (`present` false).
  const panelL = usePresence(regions.panel ? [regions.panel] : [], () => 'panel', EXIT_MS);
  const R = nav.def(stack[0].id).split && regions.pushes.inPanel ? { ...regions, pushes: { left: L.railW, width: L.mainW, inPanel: false } } : regions;
  // When the pushes' region moves (the split's right part opening or closing), the pages in it glide
  // from where they were instead of jumping: `glide` is the offset they come from, for one animation. Not on a new
  // screen size (rotation, another device), where everything relays out at once.
  const [prevPush, setPrevPush] = useState({ left: R.pushes.left, vw: L.vw });
  const [glide, setGlide] = useState<number | null>(null);
  if (prevPush.left !== R.pushes.left || prevPush.vw !== L.vw) {
    setPrevPush({ left: R.pushes.left, vw: L.vw });
    if (prevPush.vw === L.vw && stack.length > 1) setGlide(prevPush.left - R.pushes.left);
  }
  useEffect(() => {
    if (glide === null) return;
    const t = window.setTimeout(() => setGlide(null), EXIT_MS);
    return () => window.clearTimeout(t);
  }, [glide]);
  const glideStyle = (glide === null ? {} : { '--glide-from': `${glide}px`, animation: `hcGlide ${PAGE_MS}ms ${EASE}` }) as CSSProperties;
  const appW = R.app.width;
  // The base and pushed pages reach under the rail (navOverPages): their content keeps clear of it.
  const underRail = L.navOverPages && L.railW > 0;
  /** Off the app area's right edge, the room it draws past it and its shadow, from a layer's left. */
  const offRight = (left: number) => `translateX(${appW - left + SHADOW_ROOM + 8}px)`;
  const baseEntry = useMemo(() => ({ ref: stack[0], index: 0 }), [stack]);
  const panelEntry = useMemo(() => ({ ref: { id: SIDE_PANEL_PAGE ?? stack[0].id, params: {} }, index: 0 }), [stack]);
  const pushed = stack.slice(1, end).map((ref, j) => ({ ref, index: j + 1 }));
  // A root that's a list–detail itself (a sidebar app, SwiftUI's NavigationSplitView), wide enough: what's pushed over
  // it shows in its own detail pane, beside it, and nothing slides over it.
  const baseSplit = boot ? null : foldSplit([baseEntry, ...pushed], R.base.width, cfg, nav.def, L)[0];
  const pushes = baseSplit?.split ? [] : foldSplit(pushed, R.pushes.width, cfg, nav.def, L);
  // Covers span the screen, except the iPhone Duo right column (status + nav), which stays reserved.
  // Covers split (list–detail) by the width they actually get.
  const covers = foldSplit(
    stack.slice(end).map((ref, j) => ({ ref, index: end + j })),
    R.covers.width,
    cfg,
    nav.def,
    L,
  );
  const top = stack[stack.length - 1];
  const sideColumn = sideColumnFor(top.id, nav.def(top.id), cfg);
  const pushL = usePresence(pushes, entryKey, EXIT_MS);
  const coverL = usePresence(covers, entryKey, EXIT_MS);
  // What slides over the base page moves it aside; a page that fades in place or rises from the bottom doesn't.
  const anyOpen = pushes.some((p) => nav.def(p.ref.id).transition !== 'fade') || covers.some((c) => !nav.def(c.ref.id).transition);
  // Pushes that keep the bar at the bottom (manifest `keepNav`): the first ones, from the base up.
  const firstOwn = pushes.findIndex((p) => !nav.def(p.ref.id).keepNav);
  const keepNav = firstOwn < 0 ? pushes.length : firstOwn;

  /** The split panel's section being replaced: one first page leaving while another comes in. */
  const swapping = pushL.some((p) => p.item.index === 1 && !p.present) && pushL.some((p) => p.item.index === 1 && p.present);

  /** Present layer with another present layer above it. */
  const covered = (list: typeof pushL, k: number) => list.slice(k + 1).some((p) => p.present);

  const base: CSSProperties = {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: R.base.left,
    width: R.base.width,
    background: 'var(--pg)',
    transform: `translateX(${phoneMotion(L) && anyOpen ? -25 : 0}%)`,
    // Its left moves when the rail changes width (a sidebar folding): the page slides along with it, as its
    // width already does beside the split panel (a layout animation, one page for 380 ms).
    transition: `${T}, width ${PAGE_MS}ms ${EASE}, left ${PAGE_MS}ms ${EASE}`,
  };

  // The system back (sim/back): the screen's handlers (useBackHandler) take it first; with none, the device puts the
  // keyboard away, then closes a dialog or a sheet, then goes back a page (at the root there's nothing to do).
  const fallback = useRef<() => boolean>(() => false);
  fallback.current = () => {
    if (dialog) {
      closeDialog();
      return true;
    }
    if (sheet) {
      closeSheet();
      return true;
    }
    if (stack.length <= 1) return false;
    nav.pop();
    return true;
  };
  const dispatcher = useMemo(() => createBackDispatcher(() => fallback.current()), []);
  const back = useRef<() => boolean>(() => false);
  back.current = () => {
    if (kbOpen && kbField) {
      kbField.blur();
      setKbOpen(false);
      return true;
    }
    return dispatcher.back();
  };
  useEffect(() => {
    if (!overlays) return;
    return registerBackTarget(() => back.current(), !preview);
  }, [overlays, preview]);

  const app = (
    <BackDispatcherCtx.Provider value={dispatcher}>
    <KeyboardInsetCtx.Provider value={L.real ? realKb : kbOpen ? kbH : 0}>
      <div
        ref={setScreen}
        // The screen's root: where a tap's place is counted from (App Store Assets keeps the taps that opened a menu), and
        // what a still picture of it waits for (src/sim/screenStill.tsx).
        data-hc-screen=""
        // The device that's selected (in a set, the last one touched; alone, the only one): where a walkthrough's
        // numbers point, and its steps are done.
        data-hc-active={preview ? undefined : ''}
        data-theme={theme}
        // The app's own theme (appConfig.themes): its tokens' block in app/theme.css.
        data-app-theme={appTheme?.id}
        // The device's language (User › Device › Language): the browser hyphenates and picks quotes by it.
        lang={language}
        // Right to left (Arabic, Hebrew…), the screen mirrors: rows, bars and the status bar flip, as iOS and Android do.
        dir={isRtl(language) ? 'rtl' : 'ltr'}
        data-device-screen
        // A mouse or a finger (devices.ts pointerOf): the app's components adapt to it (their touch targets, hover).
        data-pointer={pointerOf(L.os)}
        // Lists on iPhone and iPad bounce at their ends (sim/bounce); Android's stop.
        data-bounce={L.os !== 'android' && !L.real ? '' : undefined}
        {...(preview ? {} : captureProps)}
        style={{
          // The system's text size and Bold Text (User › Device › Accessibility), as the type tokens they change (none at
          // the defaults).
          // Text with no size of its own has the browser's (16 px): it follows the scale too.
          fontSize: 'calc(16px * var(--text-scale, 1))',
          ...textVars,
          cursor: inspect && !preview ? 'crosshair' : undefined,
          color: 'var(--tx)',
          position: 'relative',
          width: L.vw,
          height: L.vh,
          background: launch.background ?? 'var(--pg)',
          borderRadius: L.screenRadius,
          overflow: 'clip',
          transition: 'background 200ms',
          // An app, not a page: no text selection with the cursor (fields keep theirs).
          userSelect: 'none',
          WebkitUserSelect: 'none',
        }}
      >
        <LaunchPhaseCtx.Provider value={launch.phase}>
        <AppScreen>
        {/* The device in hand shows its own status, camera, home indicator and keyboard. */}
        {/* Wrapped without a box (`display: contents`), marked as the system's: a spec of the screen leaves it out. */}
        {!L.real && <div data-hc-system="" style={{ display: 'contents' }}><StatusBar layout={L} /></div>}
        {/* The app's banner: from the screen's top (behind the status bar) to where the pages now start; over the pages
            and a cover, under the snackbar and the sheets. */}
        {TopBanner && L.bannerH > 0 && (
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: L.sbH + L.bannerH, zIndex: Z.banner }}>
            <TopBanner.Component height={L.bannerH} statusHeight={L.sbH} />
          </div>
        )}

        {/* The app's area (no z-index of its own, so its layers still stack with the nav); it clips its layers to it. */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            width: appW,
            overflow: 'clip',
            overflowClipMargin: SHADOW_ROOM,
            transition: `width ${PAGE_MS}ms ${EASE}`,
            // Under the launch screen there's no app yet (laid out, so its exit can find where the icon lands): its
            // page color would show at the screen's rounded edge, a hairline around the launch.
            opacity: launch.phase === 'screen' ? 0 : undefined,
          }}
        >
          {/* With the side panel open the app's area ends beside it: none of its layers (the pushes and covers too, not
              only the base) reaches the right edge, so none takes the iPhone Duo's column from the panel's page. */}
          <RightEdgeCtx.Provider value={!regions.panel}>
            {/* Under a boot page there's no base: it's empty (and not a page for the layers or the scanner). */}
            <div
              data-hc-page={boot ? undefined : panelInBase ? nav.title(panelEntry.ref) : nav.title(stack[0])}
              data-page-id={boot ? undefined : panelInBase ? panelEntry.ref.id : stack[0].id}
              style={base}
            >
              {/* The base reaches the right edge unless the tablet split panel (or the side panel) is open beside it. */}
              <RightEdgeCtx.Provider value={!L.dashOpen && !regions.panel}>
                {/* Another section comes in at once, as iOS and Android switch tabs; an app that fades them
                    (appConfig.layout.tabTransition) gets a short fade up (keyed by the tab). */}
                <div
                  key={panelInBase ? 'panel' : stack[0].id}
                  style={{
                    height: '100%',
                    animation: appConfig.layout?.tabTransition === 'fade' ? `hcTabIn ${TAB_IN_MS}ms ${EASE}` : undefined,
                  }}
                >
                  {/* Under the rail (navOverPages), its content clear of it (usePadL). */}
                  <UnderRailCtx.Provider value={underRail}>
                    {boot ? null : panelInBase ? <PageView entry={panelEntry} /> : baseSplit?.split ? <EntryView entry={baseSplit} /> : <PageView entry={baseEntry} />}
                  </UnderRailCtx.Provider>
                </div>
              </RightEdgeCtx.Provider>
            </div>
            {R.pushes.inPanel ? (
              // Tablet split: the panel slides in from the right edge; deeper pages push inside it.
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: R.pushes.left,
                  width: R.pushes.width,
                  zIndex: Z.panel,
                  overflow: 'clip',
                  transform: L.dashOpen ? 'translateX(0)' : offRight(R.pushes.left),
                  transition: T,
                  ...glideStyle,
                }}
              >
                {pushL.map((p, k) => {
                  // Another section opening in place of the panel's (its first page, not one pushed inside it): a
                  // crossfade with a slight scale instead of the push slide.
                  const swap = p.item.index === 1 && swapping;
                  return (
                    <Layer
                      key={p.key}
                      page={nav.title(p.item.ref)}
                  pageId={p.item.ref.id}
                      open={p.present}
                      animateIn={p.animateIn && (k > 0 || swap)}
                      fade={swap}
                      covered={covered(pushL, k)}
                      openT={swap ? 'scale(1)' : covered(pushL, k) ? 'translateX(-25%)' : 'translateX(0)'}
                      closedT={swap ? `scale(${SWAP.scale})` : k === 0 ? 'translateX(0)' : 'translateX(calc(100% + 8px))'}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        zIndex: k,
                        background: 'var(--pg)',
                        boxShadow: k > 0 ? SHADOW : 'none',
                      }}
                    >
                      <DetailPanelCtx.Provider value>
                        <EntryView entry={p.item} />
                      </DetailPanelCtx.Provider>
                    </Layer>
                  );
                })}
              </div>
            ) : (
              pushL.map((p, k) => {
                const def = nav.def(p.item.ref.id);
                const fades = def.transition === 'fade';
                // Under the app's bar (TabBar, z-index 26) while every push below it keeps the bar too.
                const underBar = !!def.keepNav && p.item.index - 1 < keepNav;
                return (
                <Layer
                  key={p.key}
                  page={nav.title(p.item.ref)}
                  pageId={p.item.ref.id}
                  open={p.present}
                  animateIn={p.animateIn}
                  fade={fades}
                  covered={covered(pushL, k)}
                  openT={phoneMotion(L) && covered(pushL, k) ? 'translateX(-25%)' : 'translateX(0)'}
                  closedT={fades ? 'translateX(0)' : offRight(R.pushes.left)}
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: R.pushes.left,
                    width: R.pushes.width,
                    zIndex: underBar ? 20 + k : Z.push + k,
                    background: 'var(--pg)',
                    boxShadow: p.present && !L.railW && !fades ? (L.sideNav ? SHADOW_LEFT : SHADOW) : 'none',
                    // Beside the iPhone Duo right column its own shadow stays on the left (it would tint the column);
                    // its controls' shadows reach past the right edge, as the app's.
                    clipPath: L.sideNav ? `inset(0 ${-SHADOW_ROOM}px 0 -40px)` : undefined,
                    ...glideStyle,
                  }}
                >
                  <UnderRailCtx.Provider value={underRail}>
                    <EntryView entry={p.item} />
                  </UnderRailCtx.Provider>
                </Layer>
                );
              })
            )}

            {coverL.map((p, k) => {
              const bg = nav.def(p.item.ref.id).background;
              // `transition: 'up'`: it rises from the bottom of the screen and goes back down.
              const up = nav.def(p.item.ref.id).transition === 'up';
              const fades = nav.def(p.item.ref.id).transition === 'fade';
              // Replaced by a page that fades in over it (Sign in for Sign up, `open`): it stays as it is under the new
              // one until it's gone, instead of fading out too, which let the screen's color show through halfway.
              const underFadeIn = fades && !p.present && coverL.slice(k + 1).some((q) => q.present && nav.def(q.item.ref.id).transition === 'fade');
              // Moved aside (25% left) only by a page that slides in over it: one that fades in or rises leaves it still.
              const slidOver = coverL.slice(k + 1).some((q) => q.present && !nav.def(q.item.ref.id).transition);
              return (
                <Layer
                  key={p.key}
                  page={nav.title(p.item.ref)}
                  pageId={p.item.ref.id}
                  open={p.present || underFadeIn}
                  animateIn={p.animateIn}
                  covered={covered(coverL, k)}
                  fade={fades}
                  openT={slidOver && !up ? 'translateX(-25%)' : 'translate(0, 0)'}
                  closedT={up ? 'translate(0, 100%)' : fades ? 'translate(0, 0)' : offRight(R.covers.left)}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: R.covers.left,
                    width: R.covers.width,
                    height: L.vh,
                    // Above every push, however deep, and the tablet rail (Z.rail).
                    zIndex: Z.cover + k,
                    background: bg ?? 'var(--pg)',
                    boxShadow: p.present ? (L.sideNav ? SHADOW_LEFT : SHADOW) : 'none',
                    // Beside the iPhone Duo right column the shadow stays on the left, as a push's: its blur would
                    // tint the column. A page with a background of its own still reaches under the column; the others'
                    // controls' shadows reach past the right edge.
                    clipPath: L.sideNav ? `inset(0 ${bg ? -L.sideW : -SHADOW_ROOM}px 0 -40px)` : undefined,
                  }}
                >
                  <EntryView entry={p.item} />
                  {/* The page's own background goes on under the iPhone Duo column (the content stays out of it). */}
                  {bg && L.sideW > 0 && <div aria-hidden style={{ position: 'absolute', top: 0, bottom: 0, left: '100%', width: L.sideW, background: bg }} />}
                </Layer>
              );
            })}
          </RightEdgeCtx.Provider>
        </div>

        {panelL.map((p) => (
          // The side panel where the screen splits: fixed on the right, drifting in and out with a fade.
          <div
            key={p.key}
            data-hc-page={nav.title(panelEntry.ref)}
            data-page-id={panelEntry.ref.id}
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: p.item.left,
              width: p.item.width,
              zIndex: Z.panel,
              overflow: 'clip',
              background: 'var(--app-page)',
              animation: p.present ? `hcPanelIn ${PAGE_MS}ms ${EASE}` : `hcPanelOut ${PAGE_MS}ms ${EASE} forwards`,
              pointerEvents: p.present ? undefined : 'none',
            }}
          >
            <DetailPanelCtx.Provider value>
              <PageOpenCtx.Provider value={p.present}>
                <PageView entry={panelEntry} />
              </PageOpenCtx.Provider>
            </DetailPanelCtx.Provider>
          </div>
        ))}

        {/* The side panel over a phone's whole screen is a task of its own: no tab bar. Tablet-size screens keep it. */}
        {!boot && L.bottomNav && (!panelInBase || tasksKeepNav(L)) && <TabBar />}
        {!boot && L.sideNav && sideColumn === 'nav' && (
          <div {...{ [SIDE_NAV_ATTR]: '' }} style={{ display: 'contents' }}>
            <SideNav />
          </div>
        )}
        {!boot && L.showRail && <SideRail />}
        {/* Over the pages and a cover's background under the column, under the snackbar and the sheets. */}
        {L.sideNav && <ColumnBar store={columnBar} zIndex={Z.column} Bar={AppColumnBar} />}

        {overlays && AppOverlays && <AppOverlays />}
        {overlays && <SnackbarLayer layout={L} />}
        {overlays && <div ref={setSheetLayer} style={{ display: 'contents' }} />}
        {overlays && <SheetLayer layout={L} screen={screen} />}
        {overlays && dialog && (
          <div style={{ position: 'absolute', inset: 0, zIndex: Z.dialog }}>
            <KitDialog {...dialog} />
          </div>
        )}
        {overlays && <Toast text={toastText} bottom={L.toastBottom} />}
        <ChangesOverlay screen={screen} zIndex={Z.dialog - 1} radius={L.screenRadius} interactive={!preview} />
        {!preview && <LocateFlash screen={screen} />}
        {inspect && !preview && L.reserved && (
          <div
            title={t('Reserved: corner status. Header controls in this row must avoid it.')}
            style={{
              position: 'absolute',
              top: L.reserved.top,
              right: L.reserved.right,
              width: L.reserved.width,
              height: L.reserved.height,
              border: '1px dashed #f24822',
              borderRadius: 8,
              zIndex: Z.inspect,
              pointerEvents: 'none',
            }}
          >
            <span
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: 2,
                padding: '0 4px',
                borderRadius: 3,
                background: '#f24822',
                color: '#fff',
                font: '600 9px/13px Inter, sans-serif',
                whiteSpace: 'nowrap',
              }}
            >
              {t('Reserved · status')}
            </span>
          </div>
        )}
        {/* A computer's keyboard is its own: a browser window shows none. */}
        {kbField && !L.real && L.os !== 'web' && <SystemKeyboard os={L.os} design={L.keyboard} land={L.land} open={kbOpen} field={kbField} bottomInset={L.botIn} width={L.vw} height={L.vh} onHeight={setKbH} />}
        {launch.overlay}
        {!L.real && <LandscapeCamera layout={L} />}
        {!L.real && <div data-hc-system="" style={{ display: 'contents' }}><HomeIndicator layout={L} /></div>}
        </AppScreen>
        </LaunchPhaseCtx.Provider>
      </div>
    </KeyboardInsetCtx.Provider>
    </BackDispatcherCtx.Provider>
  );
  // The video layout (where the display offers it): a 16:9 video across the top, the app in the rest below. The
  // wrapper is always there (a box only with the video), so turning the video on or off doesn't remount the app.
  return (
    <div style={L.videoH ? { width: L.vw, height: L.videoH + L.vh, borderRadius: L.fullRadius, overflow: 'clip', background: '#000' } : { display: 'contents' }}>
      {L.videoH > 0 && <VideoArea layout={L} />}
      <ScreenLayerCtx.Provider value={overlays ? sheetLayer : null}>
        <ColumnBarCtx.Provider value={columnBar}>
          {/* The same condition the column's navigation (SideNav) is drawn with. */}
          <ColumnNavCtx.Provider value={!boot && L.sideNav && sideColumn === 'nav'}>{app}</ColumnNavCtx.Provider>
        </ColumnBarCtx.Provider>
      </ScreenLayerCtx.Provider>
    </div>
  );
}

/**
 * The video layout's top area: a mock player (a video with its controls). A corner status stays where it always is
 * (layout.videoStatus), in white over the video.
 */
function VideoArea({ layout: L }: { layout: Layout }) {
  const width = L.vw;
  const height = L.videoH;
  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        color: '#fff',
        background: 'radial-gradient(120% 90% at 30% 35%, #3b4a63 0%, #1b2230 55%, #0b0d12 100%)',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {L.videoStatus && (
        <CornerStatusImage kind="horizontal" style={{ position: 'absolute', top: L.videoStatus.top, right: L.videoStatus.right, filter: 'invert(1)' }} />
      )}
      <span
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: 64,
          height: 64,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.18)',
          backdropFilter: 'blur(12px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="play_arrow" size={40} fill color="#fff" />
      </span>
      <div
        style={{
          position: 'absolute',
          left: 24,
          right: 24,
          bottom: 18,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 600, opacity: 0.9 }}>{t('A video playing')}</span>
        <span
          style={{
            height: 3,
            borderRadius: 2,
            background: 'rgba(255,255,255,0.3)',
            overflow: 'hidden',
          }}
        >
          <span
            style={{
              display: 'block',
              width: '38%',
              height: '100%',
              background: '#ff3b30',
            }}
          />
        </span>
        <span
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 11,
            opacity: 0.75,
          }}
        >
          <span>2:14</span>
          <span>5:48</span>
        </span>
      </div>
    </div>
  );
}

/** The snackbar (useSim().showSnackbar): the kit's Snackbar over the screen's insets, kept while it animates out. */
function SnackbarLayer({ layout: L }: { layout: Layout }) {
  const { snackbar } = useSim();
  const last = useRef<SnackbarSpec | null>(null);
  const [, setGone] = useState(0);
  if (snackbar) last.current = snackbar;
  useEffect(() => {
    if (snackbar) return;
    const t = window.setTimeout(() => ((last.current = null), setGone((n) => n + 1)), SNACKBAR_MS);
    return () => window.clearTimeout(t);
  }, [snackbar]);
  const s = last.current;
  if (!s) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: Z.snackbar, pointerEvents: 'none' }}>
      <KitSnackbar text={s.text} level={s.level} action={s.action} open={!!snackbar} bottomInset={s.aboveBars ? L.padB - CONTENT_OVER_BARS : L.botIn} endInset={L.sideNav ? L.sideW : 0} />
    </div>
  );
}

/**
 * The page-opened sheet (useSim().openSheet): a Sheet, or what the screen's sheet rule makes of it on a large screen
 * (sim/sheetPresentation: a drop-down or a popover from its anchor, a dialog). Keeps its last content while it animates out.
 */
function SheetLayer({ layout: L, screen }: { layout: Layout; screen: HTMLElement | null }) {
  const { sheet, closeSheet } = useSim();
  const last = useRef<SheetSpec | null>(null);
  if (sheet) last.current = sheet;
  const s = last.current;
  if (!s) return null;
  // Marked with its id: a comment left on it knows which sheet to open again (sim/sheetLinks).
  return s.id ? (
    <div {...{ [SHEET_ATTR]: s.id }} style={{ display: 'contents' }}>
      <SheetBody layout={L} screen={screen} s={s} open={!!sheet} onClose={closeSheet} />
    </div>
  ) : (
    <SheetBody layout={L} screen={screen} s={s} open={!!sheet} onClose={closeSheet} />
  );
}

function SheetBody({ layout: L, screen, s, open, onClose: closeSheet }: { layout: Layout; screen: HTMLElement | null; s: SheetSpec; open: boolean; onClose: () => void }) {
  // What asks to close it from outside its content (the shim, a swipe, Escape) goes through its PopScope, if it has one.
  const guard = useRef<PopScope | null>(null);
  const dismiss = () => (guard.current && !guard.current.canPop ? guard.current.onPopBlocked?.() : closeSheet());
  return (
    <PopScopeCtx.Provider value={guard}>
      <SheetFrameOf layout={L} screen={screen} s={s} open={open} closeSheet={closeSheet} dismiss={dismiss} />
    </PopScopeCtx.Provider>
  );
}

function SheetFrameOf({ layout: L, screen, s, open, closeSheet, dismiss }: { layout: Layout; screen: HTMLElement | null; s: SheetSpec; open: boolean; closeSheet: () => void; dismiss: () => void }) {
  // Content clears the status bar, or the reserved corner where there's no status strip (iPhone Duo inner portrait).
  const topInset = L.sbH || (L.reserved ? L.reserved.top + L.reserved.height : 0);
  // A bottom sheet's content stays above the keyboard while a field in it has it up (the platform's bottom view inset, which
  // stands in for the home indicator's inset: the keyboard covers it).
  const kb = useKeyboardInset();
  const bottomInset = kb || L.botIn;
  // The anchor, or this screen's counterpart when it was opened on another screen of the canvas.
  const anchorEl =
    s.anchor && screen && !screen.contains(s.anchor)
      ? ((s.id ? screen.querySelector<HTMLElement>(`[data-sheet-anchor="${s.id}"]`) : null) ?? counterpartIn(s.anchor, screen))
      : s.anchor;
  // A menu hangs from its control on every screen; anything else only where anchored menus float.
  const floats = anchoredFloats(L, s.fromNav);
  const anchor = anchorEl && (floats || s.kind === 'menu') ? boxInScreen(anchorEl) : null;
  // What has no `content` to show elsewhere stays the sheet it renders.
  const as = s.content ? sheetPresentation({ kind: s.kind, layout: s.layout, hasAnchor: !!anchor, floats }) : 'sheet';
  const body = () => (typeof s.content === 'function' ? s.content(closeSheet, as) : s.content);
  if (anchor && as === 'dropdown')
    return (
      <DropDownLayer anchor={anchor} bounds={{ w: L.vw, h: L.vh }} open={open} onClose={dismiss} topInset={topInset} align={s.dropdownAlign}>
        {body()}
      </DropDownLayer>
    );
  if (anchor && as === 'popover')
    return (
      <KitPopover
        anchor={anchor}
        bounds={{ w: L.vw, h: L.vh }}
        open={open}
        onClose={dismiss}
        topInset={topInset}
        side={s.popoverSide}
        width={s.popoverWidth}
        label={s.popoverLabel}
        showPadding={s.showPadding}
      >
        {body()}
      </KitPopover>
    );
  if (as === 'dialog')
    return (
      // The keyboard's height: the dialog stays above it (a field in it keeps the keyboard up).
      <KitSheet layout="dialog" width={s.width} surface={s.surface} open={open} onClose={dismiss} bottomInset={kb} topInset={topInset}>
        {body()}
      </KitSheet>
    );
  if (s.render)
    return (
      <>
        {s.render({
          open,
          onClose: dismiss,
          bottomInset: L.botIn,
          topInset,
        })}
      </>
    );
  // The status in the right column (iPhone Duo outer display): a bottom sheet wide enough to reach the column, the
  // one that hugs its content or the one that takes the screen, stops under it, so it never covers the time and the
  // signal.
  const sheetW = Math.min(L.vw, sheetMaxWidth(s.width));
  const underStatus = L.cornerStatus === 'vertical' && ['bottomContent', 'bottomExpanded'].includes(s.layout ?? 'bottomContent') && (L.vw + sheetW) / 2 > L.vw - L.sideW;
  // A top sheet that wide (a day picker) still spans the screen, under the column; its content stops at
  // the column, so nothing of it sits under the time and the signal.
  const reachesColumn = L.cornerStatus === 'vertical' && (L.vw + sheetW) / 2 > L.vw - L.sideW;
  const besideStatus = reachesColumn && s.layout === 'topContent';
  // A top sheet narrower than the screen (a tablet's) goes over the status bar: under it, the time and the battery
  // would sit half on the sheet and half on the scrim. On a phone it spans the screen and the bar stays, as iOS shows it.
  const overStatus = open && s.layout === 'topContent' && sheetW < L.vw && !reachesColumn;
  // Under the status, nothing of the column sits over the sheet: its content reaches its edge (its close too).
  const sheetStyle: CSSProperties = {
    // The opener's restyle (its own sheet's radius and height), then where the device puts it.
    ...s.sheetStyle,
    // As tall as it gets there, kept at the bottom edge (Bottom Expanded grows from the top: the rest goes above it).
    ...(underStatus ? { maxHeight: L.vh - tallSheetTop(L), marginTop: 'auto' } : {}),
    // …and what slides or scrolls sideways in it is cut there too, not at the sheet's edge.
    ...(besideStatus ? { paddingRight: L.sideW, ['--sheet-pad-r' as string]: '0px' } : {}),
  };
  return (
    <>
      {overStatus && <span data-status-bar="hidden" hidden />}
      <KitSheet
        layout={s.layout}
        width={s.width}
        showPadding={s.showPadding}
        surface={s.surface}
        sheetStyle={sheetStyle}
        open={open}
        onClose={dismiss}
        bottomInset={bottomInset}
        topInset={topInset}
      >
        {body()}
      </KitSheet>
    </>
  );
}

