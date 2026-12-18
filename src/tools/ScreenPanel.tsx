// Screen: the page on screen, to try it in each of its states. First its own controls (manifest `controls`: content,
// special cases), then those of the pages under it that still shape it (a cover's page), then a flow's steps. What
// there is to know about it (id, params, stack, link, layout) waits folded under Info. Who uses the app is User's,
// the system's settings Device's: this tab is only the page's.
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Icon } from '../components/Icon';
import { useNavRoot } from '../nav/context';
import { pageInFront } from '../nav/sidePanel';
import { ROLE_NAMES } from '../nav/stack';
import { FlowSection, PageInfo } from './PageInfo';
import { Control, Title } from './settingsKit';
import styles from './Panel.module.css';
import { t } from '../i18n/ui';

const INFO_KEY = 'hc.screenInfo';

export function ScreenPanel() {
  const nav = useNavRoot();
  const [search] = useSearchParams();
  // The page in front (the side panel, when it's on), then the ones under it, each once, those with controls.
  const front = pageInFront(nav.stack, search);
  const def = nav.def(front.id);
  const pages = [front, ...[...nav.stack].reverse()].filter((r, i, all) => nav.def(r.id).controls?.length && all.findIndex((x) => x.id === r.id) === i);
  const empty = !pages.length && !def.flow;
  const noControls = t('No states to try yet. Add {code} to its manifest entry: each sets one of its state params.').split('{code}');

  return (
    <>
      <div className={styles.section}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ flex: 1, fontSize: 14, fontWeight: 600, lineHeight: '20px' }}>{nav.title(front)}</span>
          <span className={styles.badge}>{ROLE_NAMES[def.level]}</span>
        </div>
      </div>

      {pages.map((r) => {
        const d = nav.def(r.id);
        return (
          <div key={r.id} className={styles.section}>
            <Title label={r.id === front.id ? t('States') : nav.title(r)} hint={r.id === front.id ? t('this page') : t('the page under it')} params={d.controls!.map((c) => c.param)} />
            {d.controls!.map((c) => (
              <Control key={c.param} control={c} />
            ))}
          </div>
        );
      })}

      {def.flow && <FlowSection id={front.id} />}

      {empty && (
        <div className={styles.section}>
          <span className={styles.muted} style={{ lineHeight: '16px' }}>
            {noControls[0]}
            <code>controls</code>
            {noControls[1]}
          </span>
        </div>
      )}

      <InfoFold />
    </>
  );
}

/** The page's details, folded: open or closed as the viewer left it. */
function InfoFold() {
  const [open, setOpen] = useState(() => localStorage.getItem(INFO_KEY) === 'open');
  const toggle = () => {
    setOpen(!open);
    try {
      localStorage.setItem(INFO_KEY, open ? 'closed' : 'open');
    } catch {
      /* storage unavailable */
    }
  };
  return (
    <>
      <div className={styles.section}>
        <button className={styles.sectionTitle} style={{ width: '100%', background: 'none', border: 'none', padding: 0, cursor: 'pointer', marginBottom: 0 }} aria-expanded={open} onClick={toggle}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Icon name={open ? 'expand_more' : 'chevron_right'} size={16} />
            {t('Info')}
          </span>
          <span className={styles.muted} style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>
            {t('id, params, link, layout')}
          </span>
        </button>
      </div>
      {open && <PageInfo />}
    </>
  );
}
