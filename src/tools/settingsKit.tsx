// The rows the trying panels share (Screen, User, Device): a section's title with its reset, a setting's row (marked
// when it isn't the default), a dropdown, a switch, a slider over named steps. Each value lives in the URL, so a state
// can be shared; screens read it as usual, never from these panels.
import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { Icon } from '../components/Icon';
import type { PageControl } from '../nav/types';
import { useUrlPatch } from '../sim/SimContext';
import styles from './Panel.module.css';
import { t } from '../i18n/ui';

export interface Option {
  value: string;
  label: string;
}

/** A section's title and its reset (clears its params). */
export function Title({ label, hint, params }: { label: string; hint: string; params: string[] }) {
  const [search] = useSearchParams();
  const patch = useUrlPatch();
  const dirty = params.some((p) => search.has(p));
  return (
    <div className={styles.sectionTitle}>
      <span style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0 }}>
        <span className={styles.name}>{label}</span>
        <span className={styles.muted} style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>
          {hint}
        </span>
      </span>
      <button className={styles.btn} disabled={!dirty} title={t('Back to the defaults')} onClick={() => patch(Object.fromEntries(params.map((p) => [p, null])))}>
        <Icon name="restart_alt" size={14} />
        {t('Reset')}
      </button>
    </div>
  );
}

/** A page control: a dropdown, or a switch when its options are On / Off (the first is the default: the unset param). */
export function Control({ control }: { control: PageControl }) {
  const [search] = useSearchParams();
  const patch = useUrlPatch();
  const first = control.options[0].value;
  const value = search.get(control.param) ?? first;
  // The default is the unset param.
  const set = (v: string) => patch({ [control.param]: v === first ? null : v });
  const on = control.options.length === 2 ? control.options.find((o) => /^on$/i.test(o.label))?.value : undefined;
  const off = control.options.find((o) => o.value !== on)?.value ?? first;
  return (
    <Row label={control.label} note={control.note} overridden={value !== first} overriddenTitle={t('Changed: not the page’s default')}>
      {on ? <Switch label={control.label} checked={value === on} onChange={(c) => set(c ? on : off)} /> : <Select label={control.label} value={value} onChange={set} options={control.options} />}
    </Row>
  );
}

/**
 * A setting: its name on the left, its control on the right, a note under. Marked when its value isn't where it starts
 * (the persona's own, the page's default, the system's), `overriddenTitle` saying which.
 */
export function Row({ label, overridden, overriddenTitle, note, below, children }: { label: string; overridden?: boolean; overriddenTitle?: string; note?: string; below?: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.setting}>
      <div className={styles.settingRow}>
        <span className={styles.settingLabel}>
          {label}
          {overridden && <span className={styles.overriddenDot} title={overriddenTitle ?? t('Overridden: not the persona’s own')} />}
        </span>
        {children}
      </div>
      {below}
      {note && <span className={styles.settingNote}>{note}</span>}
    </div>
  );
}

export function Select({ label, value, options, onChange }: { label: string; value: string; options: Option[]; onChange: (v: string) => void }) {
  return (
    <label className={styles.settingSelect}>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <span className={styles.settingValue}>{options.find((o) => o.value === value)?.label.split(' · ')[0]}</span>
      <Icon name="expand_more" size={16} />
    </label>
  );
}

/**
 * A slider over named steps (the system's text size: a small A and a big A at its ends), one stop each, written to the
 * URL once a step, the default's tick under the track. `ranges`: stretches of its steps named under it (the
 * system each comes from), the one the value is in stronger.
 */
export function StepSlider({ label, value, own, options, ranges = [], onChange }: { label: string; value: string; own: string; options: Option[]; ranges?: { from: number; to: number; label: string }[]; onChange: (v: string) => void }) {
  const last = options.length - 1;
  const at = (v: string) => Math.max(0, options.findIndex((o) => o.value === v));
  const x = (i: number) => `calc(7px + (100% - 14px) * ${last ? i / last : 0})`;
  const slider = (
    <div className={styles.stepSlider}>
      <span style={{ fontSize: 10 }}>A</span>
      <span className={styles.stepTrack}>
        <input type="range" aria-label={label} aria-valuetext={options[at(value)]?.label} min={0} max={last} step={1} value={at(value)} style={{ ['--at' as string]: `calc(7px + (100% - 14px) * ${last ? at(value) / last : 0})` }} onChange={(e) => onChange(options[Number(e.target.value)].value)} />
        <span className={styles.stepOwn} style={{ left: `calc(7px + (100% - 14px) * ${last ? at(own) / last : 0})` }} title={t('The default')} />
      </span>
      <span style={{ fontSize: 16 }}>A</span>
    </div>
  );
  if (!ranges.length) return slider;
  return (
    <>
      {slider}
      {/* Under the track (between the A's): each range a bracket from its first step to its last, and its name. */}
      <div className={styles.stepRanges}>
        <span className={styles.stepRangesTrack}>
          {ranges.map((r) => (
            <span key={r.label} className={`${styles.stepRange} ${at(value) >= r.from && at(value) <= r.to ? styles.stepRangeOn : ''}`} style={{ left: x(r.from), width: `calc(${x(r.to)} - ${x(r.from)})` }}>
              <span>{r.label}</span>
            </span>
          ))}
        </span>
      </div>
    </>
  );
}

export function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <button role="switch" aria-checked={checked} aria-label={label} className={`${styles.switch} ${checked ? styles.switchOn : ''}`} onClick={() => onChange(!checked)} />;
}
