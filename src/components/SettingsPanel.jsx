import { WALLPAPERS } from '../state.js';
import { t } from '../i18n.js';
import { GlassDialogContent, GlassDialogTitle, GlassDialogClose } from './liquid-glass/glass-dialog';
import { GlassTabs } from './liquid-glass/glass-tabs';
import { GlassInput } from './liquid-glass/glass-input';
import { GlassButton } from './liquid-glass/glass-button';
import { Switch } from './liquid-glass/controls/Switch';

const BASE = import.meta.env.BASE_URL;

const LANG_OPTIONS = [
  { value: 'zh', label: '中文' },
  { value: 'en', label: 'English' },
];

export default function SettingsPanel({ state, onChange, lang }) {
  const themeOptions = [
    { value: 'auto', label: t(lang, 'themeAuto') },
    { value: 'light', label: t(lang, 'themeLight') },
    { value: 'dark', label: t(lang, 'themeDark') },
  ];

  const toggles = [
    { key: 'clock', label: t(lang, 'clock'), value: state.clock },
    { key: 'date', label: t(lang, 'date'), value: state.date },
    { key: 'weather', label: t(lang, 'weather'), value: state.weather },
    { key: 'shortcuts', label: t(lang, 'shortcuts'), value: state.shortcuts },
    { key: 'newTab', label: t(lang, 'openNewTab'), value: state.newTab },
    { key: 'hour24', label: '24h', value: state.hour24 },
    { key: 'seconds', label: 'ss', value: state.seconds },
  ];

  return (
    <GlassDialogContent className="settings-panel">
      <div className="dialog-heading">
        <GlassDialogTitle>{t(lang, 'settings')}</GlassDialogTitle>
        <GlassDialogClose aria-label="✕">✕</GlassDialogClose>
      </div>

      <div className="settings-body">
        <h3>{t(lang, 'language')}</h3>
        <GlassTabs
          aria-label={t(lang, 'language')}
          value={state.lang}
          onValueChange={(v) => onChange({ lang: v })}
          options={LANG_OPTIONS}
        />

        <h3>{t(lang, 'theme')}</h3>
        <GlassTabs
          aria-label={t(lang, 'theme')}
          value={state.theme}
          onValueChange={(v) => onChange({ theme: v })}
          options={themeOptions}
        />

        <h3>{t(lang, 'wallpaper')}</h3>
        <div className="wall-grid">
          {WALLPAPERS.map((w) => (
            <button
              key={w}
              type="button"
              className={`wall-swatch ${state.wallpaper === w ? 'active' : ''}`}
              onClick={() => onChange({ wallpaper: w })}
            >
              <img src={`${BASE}assets/wallpapers/${w}.webp`} alt={w} />
            </button>
          ))}
        </div>

        <h3>{t(lang, 'greetingText')}</h3>
        <GlassInput
          className="text-input"
          maxLength={20}
          value={state.greetingText}
          onValueChange={(v) => onChange({ greetingText: v })}
          placeholder={t(lang, 'greetingDefault')}
          clearLabel={t(lang, 'greetingText')}
        />

        <h3>{t(lang, 'weatherCityLabel')}</h3>
        <GlassInput
          className="text-input"
          value={state.weatherCity}
          onValueChange={(v) => onChange({ weatherCity: v })}
          placeholder={t(lang, 'weatherCityHint')}
          clearLabel={t(lang, 'weatherCityLabel')}
        />

        <h3>{t(lang, 'calendarUrlLabel')}</h3>
        <GlassInput
          className="text-input"
          type="url"
          value={state.calendarUrl}
          onValueChange={(v) => onChange({ calendarUrl: v })}
          placeholder="https://…/calendar.ics"
          clearLabel={t(lang, 'calendarUrlLabel')}
        />
        <p className="hint">{t(lang, 'calendarHint')}</p>

        <h3>{t(lang, 'calendarTextColor')}</h3>
        <div className="color-row">
          <input
            type="color"
            className="color-input"
            value={state.calTextColor || '#ffffff'}
            onChange={(e) => onChange({ calTextColor: e.target.value })}
          />
          <GlassButton size="sm" onClick={() => onChange({ calTextColor: '' })}>
            {lang === 'en' ? 'Reset' : '恢复默认'}
          </GlassButton>
        </div>

        <h3>{t(lang, 'openNewTab')}</h3>
        <div className="switch-list">
          {toggles.map((item) => (
            <Switch
              key={item.key}
              checked={item.value}
              onChange={(v) => onChange({ [item.key]: v })}
              label={item.label}
              labelSide="right"
            />
          ))}
        </div>
      </div>
    </GlassDialogContent>
  );
}
