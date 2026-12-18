// A side panel's tabs, in their order (the registry's: the first is what the side is for), each with its icon and
// name, as many as fit the panel's width. Those that don't fit go in a dropdown after them: "More", or the open tab's
// name when it's one of them, so the open one always shows. The first tab always stays a tab.
// Widths are measured on a hidden copy of the row, so what fits never depends on what's drawn (no loop between them).
// The dropdown is ui-sdk's Select: opening, closing, the keyboard and focus are its; the rows and their look are ours.
import { useLayoutEffect, useRef, useState, type ComponentType } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@ui-sdk/react/select';
import { Icon } from '../components/Icon';
import panel from './Panel.module.css';
import styles from './PanelTabs.module.css';
import { t } from '../i18n/ui';

export interface PanelTab {
  id: string;
  title: string;
  icon: string;
  badge?: ComponentType;
}

interface Sizes {
  /** Each tab's width, in order. */
  tabs: number[];
  /** The dropdown as "More". */
  more: number;
  /** What the dropdown adds to a tab's width when it shows that tab (its chevron). */
  chevron: number;
  /** The room the bar has, its padding out. */
  room: number;
}

/** How many tabs show as tabs: all if they fit, else as many as fit beside the dropdown (at least the first). */
export function visibleCount(s: Sizes, activeIndex: number): number {
  const sum = (n: number) => s.tabs.slice(0, n).reduce((a, b) => a + b, 0);
  if (sum(s.tabs.length) <= s.room) return s.tabs.length;
  for (let n = s.tabs.length - 1; n > 1; n--) {
    const dropdown = activeIndex >= n ? s.tabs[activeIndex] + s.chevron : s.more;
    if (sum(n) + dropdown <= s.room) return n;
  }
  return 1;
}

export function PanelTabs<T extends PanelTab>({ tools, active, onPick }: { tools: T[]; active: T; onPick: (tool: T) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const [sizes, setSizes] = useState<Sizes | null>(null);
  useLayoutEffect(() => {
    const el = box.current;
    const r = row.current;
    if (!el || !r) return;
    const measure = () => {
      const pad = getComputedStyle(el);
      const kids = [...r.children] as HTMLElement[];
      setSizes({
        tabs: kids.slice(0, tools.length).map((k) => k.offsetWidth),
        more: kids[tools.length].offsetWidth,
        chevron: kids[tools.length + 1].offsetWidth,
        room: el.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight),
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(r);
    return () => ro.disconnect();
  }, [tools.length]);

  const activeIndex = tools.indexOf(active);
  const shown = sizes ? visibleCount(sizes, activeIndex) : tools.length;
  const rest = tools.slice(shown);
  const openInRest = activeIndex >= shown;

  const tab = (tool: T, live: boolean) => (
    <button
      key={tool.id}
      data-tour={live ? `panel-${tool.id}` : undefined}
      tabIndex={live ? undefined : -1}
      className={`${panel.tab} ${tool === active ? panel.tabOn : ''}`}
      title={tool.title}
      onClick={live ? () => onPick(tool) : undefined}
    >
      <Icon name={tool.icon} size={16} />
      {tool.title}
      {tool.badge && <tool.badge />}
    </button>
  );

  return (
    <div ref={box} className={`${panel.tabs} ${styles.bar}`}>
      {/* What each would take, out of sight: every tab, the dropdown as "More", and its chevron. */}
      <div ref={row} className={styles.measure} aria-hidden>
        {tools.map((tool) => tab(tool, false))}
        <span className={panel.tab}>
          {t('More')}
          <Icon name="expand_more" size={16} />
        </span>
        <span className={styles.chevron}>
          <Icon name="expand_more" size={16} />
        </span>
      </div>
      {tools.slice(0, shown).map((tool) => tab(tool, true))}
      {rest.length > 0 && (
        <Select value={openInRest ? active.id : null} onValueChange={(id) => typeof id === 'string' && onPick(tools.find((x) => x.id === id) ?? active)}>
          <SelectTrigger className={`${panel.tab} ${openInRest ? panel.tabOn : ''}`} aria-label={openInRest ? t('More panels: {name} open', { name: active.title }) : t('More panels')}>
            {/* The tour points at each tool by its tab: those in here share the dropdown. */}
            {rest.map((tool) => (
              <span key={tool.id} data-tour={`panel-${tool.id}`} className={styles.spot} />
            ))}
            {openInRest ? (
              <>
                <Icon name={active.icon} size={16} />
                {active.title}
                {active.badge && <active.badge />}
              </>
            ) : (
              t('More')
            )}
            <span className={styles.chevron}>
              <Icon name="expand_more" size={16} />
            </span>
          </SelectTrigger>
          <SelectContent className={styles.menu} sideOffset={4} align="end">
            {rest.map((tool) => (
              <SelectItem key={tool.id} value={tool.id} label={tool.title} className={styles.option}>
                <Icon name={tool.icon} size={16} />
                <span className={styles.name}>{tool.title}</span>
                {tool.badge && <tool.badge />}
                <span className={styles.check}>
                  <Icon name="check" size={14} />
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
