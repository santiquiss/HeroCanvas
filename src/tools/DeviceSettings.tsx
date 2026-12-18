// The user's device, at the bottom of User: how the app looks on it (the app's theme and appearance, as its settings
// offer them), its language, its accessibility settings (text size, bold text) and the app's launch on a cold start.
// Each starts at its default and is marked once it's changed.
import { useSearchParams } from 'react-router';
import { Icon } from '../components/Icon';
import { ACCESSIBILITY_PARAMS, accessibilityIn, DEFAULT_TEXT_SIZE, TEXT_SIZES, textSizeFor, textSystemOf } from '../sim/systemText';
import { findDevice, findDisplay } from '../devices/devices';
import { useUrlPatch } from '../sim/SimContext';
import { BASE_LANGUAGE, LANG_PARAM, LANGUAGES, languageIn } from '../sim/language';
import { LAUNCH } from '../nav/pages';
import { LAUNCH_PARAM, LAUNCH_PLAYBACK, replayLaunch } from '../sim/launch';
import styles from './Panel.module.css';
import { APPEARANCE_PARAM, APP_THEME_PARAM, APP_THEMES, useAppearance, useAppTheme, type Appearance } from '../sim/appThemes';
import { appConfig } from '@app/config';
import { Row, Select, StepSlider, Switch, Title } from './settingsKit';
import { t } from '../i18n/ui';

/** A theme's forced scheme, as its option says it. */
const SCHEME_WORD = { light: t('light'), dark: t('dark') };

const APPEARANCE = appConfig.appearance;

export function DeviceSettings() {
  return (
    <>
      <div className={styles.group}>
        <Icon name="smartphone" size={16} />
        {t('Device')}
        <span className={styles.groupHint}>{t('the same for every persona')}</span>
      </div>
      {APP_THEMES.length > 0 && <ThemeSection />}
      {APPEARANCE && <AppearanceSection />}
      <LanguageSection />
      <AccessibilitySection />
      {LAUNCH && <LaunchSection />}
    </>
  );
}

/** The device's language: the app shows its texts in it (sim/language), its base language for one it doesn't have. */
function LanguageSection() {
  const [search] = useSearchParams();
  const patch = useUrlPatch();
  const language = languageIn(search.get(LANG_PARAM));
  return (
    <div className={styles.section}>
      <Title label={t('Language')} hint={t('system')} params={[LANG_PARAM]} />
      {LANGUAGES.length > 1 ? (
        <Row label={t('Language')} overridden={language !== BASE_LANGUAGE} overriddenTitle={t('Changed: not the system’s default')} note={t('A device of a set can have its own: its header’s language.')}>
          <Select label={t('Language')} value={language} onChange={(v) => patch({ [LANG_PARAM]: v === BASE_LANGUAGE ? null : v })} options={LANGUAGES.map((l) => ({ value: l.id, label: l.name }))} />
        </Row>
      ) : (
        // One language: nothing to pick yet; how to add more instead.
        <>
          <Row label={t('Language')}>
            <span className={styles.muted}>{LANGUAGES[0].name}</span>
          </Row>
          <p className={styles.sectionHint}>
            {t('The screens are in one language. To try them in more, ask your agent to add your app’s languages: “Add Spanish and Portuguese to my app.” Each screen’s texts get translated in the mirror, and then each device can show its own.')}
          </p>
        </>
      )}
    </div>
  );
}


/**
 * The system's accessibility settings (sim/systemText), the device's whoever uses it: the text size, as the system's
 * own slider with the steps of the device on the canvas (a set: its first), and Bold Text.
 */
function AccessibilitySection() {
  const [search] = useSearchParams();
  const patch = useUrlPatch();
  const system = textSystemOf(findDisplay(findDevice(search.get('device')), search.get('display')).os);
  const { textSize, boldText } = accessibilityIn((k) => search.get(k));
  const steps = TEXT_SIZES[system].map((s) => ({ value: s.id, label: s.label }));
  const size = textSizeFor(system, textSize);
  const normal = textSizeFor(system, DEFAULT_TEXT_SIZE).id;
  // The scale is the device's system's: iOS's seven sizes, then the five it adds with Larger Accessibility Sizes on;
  // Android's one slider, 85% to 200%.
  const ax = TEXT_SIZES.ios.findIndex((s) => s.accessibility);
  const ranges =
    system === 'ios'
      ? [
          { from: 0, to: ax - 1, label: t('Standard') },
          { from: ax, to: steps.length - 1, label: t('Accessibility') },
        ]
      : [{ from: 0, to: steps.length - 1, label: t('Android font size') }];
  return (
    <div className={styles.section}>
      <Title label={t('Accessibility')} hint={t('system')} params={Object.values(ACCESSIBILITY_PARAMS)} />
      <Row
        label={t('Text size')}
        overridden={size.id !== normal}
        overriddenTitle={t('Changed: not the system’s default')}
        below={<StepSlider label={t('Text size')} value={size.id} own={normal} options={steps} ranges={ranges} onChange={(v) => patch({ [ACCESSIBILITY_PARAMS.textSize]: v === normal ? null : v })} />}
        note={system === 'ios' ? t('The device’s own sizes: iOS’s seven, then the five more it has under Accessibility › Larger Text.') : t('The device’s own sizes: Android’s font size, 85% to 200%.')}
      >
        <span className={styles.settingValue}>{size.id === normal ? t('{size} · default', { size: size.label }) : size.label}</span>
      </Row>
      <Row label={t('Bold text')} overridden={boldText} overriddenTitle={t('Changed: not the system’s default')}>
        <Switch label={t('Bold text')} checked={boldText} onChange={(on) => patch({ [ACCESSIBILITY_PARAMS.bold]: on ? 'on' : null })} />
      </Row>
    </div>
  );
}

/**
 * The app's launch (AppConfig.launch): when it plays (once since HeroCanvas loaded, every time a screen opens, or
 * never), and Replay.
 */
function LaunchSection() {
  const [search] = useSearchParams();
  const patch = useUrlPatch();
  const value = search.get(LAUNCH_PARAM) ?? 'once';
  return (
    <div className={styles.section}>
      <Title label={t('Launch')} hint={t('app')} params={[LAUNCH_PARAM]} />
      <Row label={t('Plays')} overridden={value !== 'once'} overriddenTitle={t('Changed: not the default')} note={t('The launch screen while the app starts, then its exit into the first screen: on a cold start.')}>
        <Select label={t('Launch plays')} value={value} onChange={(v) => patch({ [LAUNCH_PARAM]: v === 'once' ? null : v })} options={LAUNCH_PLAYBACK} />
      </Row>
      <div className={styles.setting}>
        <button className={styles.btn} onClick={replayLaunch}>
          <Icon name="replay" size={14} />
          {t('Replay')}
        </button>
      </div>
    </div>
  );
}

/** The app's own themes (appConfig.themes): the one the screens show, as its user picks it in the app's settings. */
function ThemeSection() {
  const [theme, pick] = useAppTheme();
  return (
    <div className={styles.section}>
      <Title label={t('Theme')} hint={t('in the app')} params={[APP_THEME_PARAM]} />
      <Row label={t('Theme')} note={t('The app’s own themes, as its settings offer them. One made for light or dark sets the screens’ scheme.')}>
        <Select label={t('Theme')} value={theme!.id} onChange={pick} options={APP_THEMES.map((th) => ({ value: th.id, label: th.scheme ? `${th.name} · ${SCHEME_WORD[th.scheme]}` : th.name }))} />
      </Row>
    </div>
  );
}


/** The app's appearance setting (appConfig.appearance): follow the system, or always light or dark, as its user picks it. */
function AppearanceSection() {
  const [appearance, pick] = useAppearance();
  const options = (['system', 'light', 'dark'] as const).map((a) => ({ value: a, label: APPEARANCE![a] }));
  return (
    <div className={styles.section}>
      <Title label={t('Appearance')} hint={t('in the app')} params={[APPEARANCE_PARAM]} />
      <Row label={t('Appearance')} note={t('As the app’s settings offer it. Light or dark overrides the system’s, the theme switch above the devices.')}>
        <Select label={t('Appearance')} value={appearance} onChange={(v) => pick(v as Appearance)} options={options} />
      </Row>
    </div>
  );
}

