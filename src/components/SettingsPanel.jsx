import { WALLPAPERS } from '../state.js';
import { t } from '../i18n.js';

const BASE = import.meta.env.BASE_URL;

function Switch({ checked, onChange, label }) {
  return (
    <label className="row switch-row">
      <span>{label}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export default function SettingsPanel({ state, onChange, lang, onClose }) {
  return (
    <div className="settings-backdrop" onClick={onClose}>
      <div className="settings-panel glass" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-heading">
          <h2>{t(lang, 'settings')}</h2>
          <button className="close" onClick={onClose} aria-label="✕">✕</button>
        </div>

        <div className="settings-body">
          <h3>{t(lang, 'language')}</h3>
          <div className="segments">
            <button className={state.lang === 'zh' ? 'active' : ''} onClick={() => onChange({ lang: 'zh' })}>中文</button>
            <button className={state.lang === 'en' ? 'active' : ''} onClick={() => onChange({ lang: 'en' })}>English</button>
          </div>

          <h3>{t(lang, 'theme')}</h3>
          <div className="segments">
            <button className={state.theme === 'auto' ? 'active' : ''} onClick={() => onChange({ theme: 'auto' })}>{t(lang, 'themeAuto')}</button>
            <button className={state.theme === 'light' ? 'active' : ''} onClick={() => onChange({ theme: 'light' })}>{t(lang, 'themeLight')}</button>
            <button className={state.theme === 'dark' ? 'active' : ''} onClick={() => onChange({ theme: 'dark' })}>{t(lang, 'themeDark')}</button>
          </div>

          <h3>{t(lang, 'wallpaper')}</h3>
          <div className="wall-grid">
            {WALLPAPERS.map((w) => (
              <button
                key={w}
                className={`wall-swatch ${state.wallpaper === w ? 'active' : ''}`}
                onClick={() => onChange({ wallpaper: w })}
              >
                <img src={`${BASE}assets/wallpapers/${w}.webp`} alt={w} />
              </button>
            ))}
          </div>

          <h3>{t(lang, 'greetingText')}</h3>
          <input
            className="text-input"
            type="text"
            maxLength="20"
            value={state.greetingText}
            placeholder={t(lang, 'greetingDefault')}
            onChange={(e) => onChange({ greetingText: e.target.value })}
          />

          <h3>{t(lang, 'weatherCityLabel')}</h3>
          <input
            className="text-input"
            type="text"
            value={state.weatherCity}
            placeholder={t(lang, 'weatherCityHint')}
            onChange={(e) => onChange({ weatherCity: e.target.value })}
          />

          <h3>{t(lang, 'calendarUrlLabel')}</h3>
          <input
            className="text-input"
            type="url"
            value={state.calendarUrl}
            placeholder="https://…/calendar.ics"
            onChange={(e) => onChange({ calendarUrl: e.target.value })}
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
            <button className="text-btn" onClick={() => onChange({ calTextColor: '' })}>
              {lang === 'en' ? 'Reset' : '恢复默认'}
            </button>
          </div>

          <h3>{t(lang, 'openNewTab')}</h3>
          <div className="switch-list">
            <Switch checked={state.clock} onChange={(v) => onChange({ clock: v })} label={t(lang, 'clock')} />
            <Switch checked={state.date} onChange={(v) => onChange({ date: v })} label={t(lang, 'date')} />
            <Switch checked={state.weather} onChange={(v) => onChange({ weather: v })} label={t(lang, 'weather')} />
            <Switch checked={state.shortcuts} onChange={(v) => onChange({ shortcuts: v })} label={t(lang, 'shortcuts')} />
            <Switch checked={state.newTab} onChange={(v) => onChange({ newTab: v })} label={t(lang, 'openNewTab')} />
            <Switch checked={state.hour24} onChange={(v) => onChange({ hour24: v })} label="24h" />
            <Switch checked={state.seconds} onChange={(v) => onChange({ seconds: v })} label="ss" />
          </div>
        </div>
      </div>
    </div>
  );
}
