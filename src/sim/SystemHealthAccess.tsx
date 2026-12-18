// The system's health permission sheet, as an app asks for health data: iOS's Health Access (HealthKit's
// requestAuthorization: Don't Allow and Allow in its bar, Turn On All, what the app would write and read, a switch
// each, Allow on once one is on) and Android's Health Connect (Allow all, Allow to read, Allow to write, Cancel and
// Allow at its foot). Not the app's UI: the simulator's stand-in for the system's, as the photo picker
// (SystemPhotoPicker). The system's own icon (Health, Health Connect) is the app's to give (`icon`): HeroCanvas ships
// none of Apple's or Google's. A phone: a tall sheet from the bottom (Android: full height); 600 wide or more (an
// iPad, the iPhone Duo's inner display): centered.
import { useState } from 'react';
import type { DeviceOS } from '../devices/devices';
import { tallSheetTop } from './layout';
import { useSim } from './SimContext';
import styles from './SystemHealthAccess.module.css';
import { useOverlay } from './useOverlay';

const MS = 340;
/** A centered sheet's size at most, in points. */
const FORM = { w: 540, h: 680 };

/** A kind of health data: its name and a Material Symbol (the system draws its own, in the type's color). */
export interface HealthDataType {
  label: string;
  icon: string;
  /** The icon's color (Health's per category: activity orange, body measurements purple, nutrition green). */
  color?: string;
}

export interface SystemHealthAccessProps {
  os: DeviceOS;
  /** The app asking, as the system names it. */
  appName: string;
  /** The system's health app's icon (Health, Health Connect): the app's asset. */
  icon?: string;
  /** What the app would write, and what it would read. */
  write: HealthDataType[];
  read: HealthDataType[];
  open: boolean;
  onClose: () => void;
  /** Allow, with the types switched on (by label). */
  onAllow: (on: string[]) => void;
}

export function SystemHealthAccess({ os, appName, icon, write, read, open, onClose, onAllow }: SystemHealthAccessProps) {
  const { layout: L } = useSim();
  const { mounted, on } = useOverlay(open, MS);
  const all = [...write.map((t) => `w:${t.label}`), ...read.map((t) => `r:${t.label}`)];
  const [picked, setPicked] = useState<string[]>([]);
  if (!mounted) return null;
  const android = os === 'android';
  const form = L.vw >= 600;
  const top = android ? 0 : tallSheetTop(L);
  const sheet = form
    ? (() => {
        const w = Math.min(L.vw - 48, FORM.w);
        const h = Math.min(L.vh - 48, FORM.h);
        return { left: (L.vw - w) / 2, width: w, top: (L.vh - h) / 2, height: h };
      })()
    : { left: 0, right: 0, top, bottom: 0, paddingBottom: L.botIn, paddingTop: android ? L.sbH : 0 };
  const toggle = (k: string) => setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));
  const allOn = picked.length === all.length;
  const setAll = () => setPicked(allOn ? [] : all);
  const allow = () => onAllow(picked.map((k) => k.slice(2)));
  const sym = (name: string, color?: string) => (
    <span className={styles.sym} style={color ? { color } : undefined}>
      {name}
    </span>
  );
  const row = (t: HealthDataType, k: string) => (
    <label key={k} className={styles.row}>
      {sym(t.icon, t.color)}
      <span className={styles.rowLabel}>{t.label}</span>
      <button role="switch" aria-checked={picked.includes(k)} aria-label={t.label} className={`${styles.switch} ${picked.includes(k) ? styles.switchOn : ''}`} onClick={() => toggle(k)} />
    </label>
  );
  const groups = (
    <>
      {write.length > 0 && (
        <section className={styles.section}>
          <h3 className={styles.sectionHead}>{android ? 'Allow to write' : `Allow “${appName}” to Write Data:`}</h3>
          <div className={styles.group}>{write.map((t) => row(t, `w:${t.label}`))}</div>
        </section>
      )}
      {read.length > 0 && (
        <section className={styles.section}>
          <h3 className={styles.sectionHead}>{android ? 'Allow to read' : `Allow “${appName}” to Read Data:`}</h3>
          <div className={styles.group}>{read.map((t) => row(t, `r:${t.label}`))}</div>
        </section>
      )}
    </>
  );
  return (
    <div className={`${styles.root} ${android ? styles.android : styles.ios} ${form ? styles.form : ''} ${on ? styles.on : ''}`}>
      <div className={styles.shim} onClick={onClose} />
      <div className={styles.sheet} style={sheet} role="dialog" aria-label={android ? 'Health Connect' : 'Health Access'}>
        {android ? (
          <>
            <div className={styles.scroll}>
              <div className={styles.head}>
                {icon && <img className={styles.icon} src={icon} alt="" />}
                <p className={styles.title}>Allow {appName} to access Health Connect?</p>
                <p className={styles.text}>Choose data you want {appName} to read or write to Health Connect</p>
              </div>
              <div className={styles.group}>
                <label className={styles.row}>
                  <span className={styles.rowLabel}>Allow all</span>
                  <button role="switch" aria-checked={allOn} aria-label="Allow all" className={`${styles.switch} ${allOn ? styles.switchOn : ''}`} onClick={setAll} />
                </label>
              </div>
              {groups}
            </div>
            <div className={styles.foot}>
              <button className={styles.outline} onClick={onClose}>
                Cancel
              </button>
              <button className={styles.filled} disabled={!picked.length} onClick={allow}>
                Allow
              </button>
            </div>
          </>
        ) : (
          <>
            <div className={styles.bar}>
              <button className={styles.barButton} onClick={onClose}>
                Don’t Allow
              </button>
              <span className={styles.barTitle}>Health Access</span>
              <button className={`${styles.barButton} ${styles.barAllow}`} disabled={!picked.length} onClick={allow}>
                Allow
              </button>
            </div>
            <div className={styles.scroll}>
              <div className={styles.head}>
                {icon && <img className={styles.icon} src={icon} alt="" />}
                <p className={styles.title}>Health Access</p>
                <p className={styles.text}>“{appName}” would like to access and update your Health data in the categories below.</p>
              </div>
              <div className={styles.group}>
                <button className={styles.turnOn} onClick={setAll}>
                  {allOn ? 'Turn Off All' : 'Turn On All'}
                </button>
              </div>
              {groups}
              <p className={styles.footnote}>You can change this later in the Health app, in Sharing › Apps.</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
