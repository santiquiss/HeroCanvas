// User: who's using the app, on every page. The persona (the app's personas, their data) and what about them the app's
// controls change (appConfig.controls: a plan, a goal, today…), each starting at the persona's own and marked once
// changed. Then, further down, their device: how the app looks and reads on it (DeviceSettings).
import { useSearchParams } from 'react-router';
import { useUrlPatch } from '../sim/SimContext';
import styles from './Panel.module.css';
import { PersonaPicker, usePersonaParam } from './PersonaPicker';
import { APP_CONTROLS, findPersona, PERSONA_PARAM, personaValue } from '../sim/persona';
import { DeviceSettings } from './DeviceSettings';
import { Row, Select, Switch, Title } from './settingsKit';
import { t } from '../i18n/ui';

export function UserPanel() {
  const [persona, pick] = usePersonaParam();
  return (
    <>
      {/* Always there: with no personas, the anonymous user, its menu saying how to make some. */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>{t('Persona')}</div>
        <PersonaPicker persona={persona} onPick={pick} />
      </div>
      {APP_CONTROLS.length > 0 && <AppSection />}
      <DeviceSettings />
    </>
  );
}

/**
 * The app's controls (appConfig.controls), for every page: each at the persona's value unless changed here, marked
 * when it is (picking the persona's own value back undoes it).
 */
function AppSection() {
  const [search] = useSearchParams();
  const patch = useUrlPatch();
  const persona = findPersona(search.get(PERSONA_PARAM));
  return (
    <div className={styles.section}>
      <Title label={t('In the app')} hint={t('from the persona')} params={APP_CONTROLS.map((c) => c.param)} />
      {APP_CONTROLS.map((c) => {
        const own = personaValue(c, persona);
        const value = search.get(c.param) ?? own;
        const set = (v: string) => patch({ [c.param]: v === own ? null : v });
        const on = c.options.length === 2 ? c.options.find((o) => /^on$/i.test(o.label))?.value : undefined;
        const off = c.options.find((o) => o.value !== on)?.value ?? c.options[0].value;
        const options = c.options.map((o) => ({ value: o.value, label: o.value === own && persona ? t('{option} · {persona}', { option: o.label, persona: persona.name }) : o.label }));
        return (
          <Row key={c.param} label={c.label} overridden={value !== own} note={c.note}>
            {on ? <Switch label={c.label} checked={value === on} onChange={(v) => set(v ? on : off)} /> : <Select label={c.label} value={value} onChange={set} options={options} />}
          </Row>
        );
      })}
    </div>
  );
}
