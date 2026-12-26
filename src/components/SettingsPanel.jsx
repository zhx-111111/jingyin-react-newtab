import { useRef, useState } from 'react';
import { WALLPAPERS, allEngines, groupDisplayName, CLOCK_FONTS } from '../state.js';
import { saveImage } from '../lib/imageStore.js';
import { Sync } from '../lib/sync.js';
import { t } from '../i18n.js';
import { GlassDialogContent, GlassDialogTitle, GlassDialogClose } from './liquid-glass/glass-dialog';
import { GlassTabs } from './liquid-glass/glass-tabs';
import { GlassInput } from './liquid-glass/glass-input';
import { Switch } from './liquid-glass/controls/Switch';

const BASE = import.meta.env.BASE_URL;

export default function SettingsPanel({
  state, onChange, lang, customUrl, setCustomUrl,
  onEdit, onDelete, onMove, syncInfo, onSyncNow, onSyncPull, onSyncToggle,
}) {
  const fileRef = useRef(null);
  const [filter, setFilter] = useState('');
  const [pullArmed, setPullArmed] = useState(false);

  const themeOptions = [
    { value: 'auto', label: t(lang, 'themeAuto') },
    { value: 'light', label: t(lang, 'themeLight') },
    { value: 'dark', label: t(lang, 'themeDark') },
  ];

  const toggles = [
    { key: 'clock', label: t(lang, 'clock') },
    { key: 'date', label: t(lang, 'date') },
    { key: 'weather', label: t(lang, 'weather') },
    { key: 'shortcuts', label: t(lang, 'shortcuts') },
    { key: 'newTab', label: t(lang, 'openNewTab') },
    { key: 'hour24', label: '24h' },
    { key: 'seconds', label: 'ss' },
  ];

  const engines = allEngines(state);
  const builtinIds = new Set(engines.filter((e) => !state.engines?.some((x) => x.id === e.id)).map((e) => e.id));

  const COLOR_PRESETS = [
    '#5b7a76', '#ffffff', '#8fd3f4', '#9db8f2', '#c9b8f0', '#c77de8',
    '#f4b6c2', '#f2d9b0', '#f0e3a6', '#d9ecc0', '#b7e4a8',
  ];

  const pickFile = () => fileRef.current?.click();

  const onFile = async (ev) => {
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (!file) return;
    if (file.size > 30 * 1024 * 1024) { alert(t(lang, 'imageTooLarge')); return; }
    if (!/^image\/(jpeg|png|webp|avif|gif)$/.test(file.type)) { alert(t(lang, 'unsupportedImage')); return; }
    try {
      const image = new Image();
      const url = URL.createObjectURL(file);
      image.src = url;
      await image.decode();
      await saveImage(file);
      setCustomUrl((old) => { if (old) URL.revokeObjectURL(old); return url; });
      onChange({ wallpaper: 'custom', imageVersion: Date.now() });
    } catch {
      URL.revokeObjectURL(url);
      alert(t(lang, 'unsupportedImage'));
    }
  };

  const q = filter.trim().toLowerCase();
  const filteredLinks = state.links.filter((l) =>
    !q || [l.name, l.url].some((s) => s.toLowerCase().includes(q)));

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
          options={[
            { value: 'zh', label: '中文' },
            { value: 'en', label: 'English' },
          ]}
        />

        <h3>{t(lang, 'theme')}</h3>
        <GlassTabs
          aria-label={t(lang, 'theme')}
          value={state.theme}
          onValueChange={(v) => onChange({ theme: v })}
          options={themeOptions}
        />

        <h3>{t(lang, 'appearanceFont')}</h3>
        <label className="slider-row">
          <span>{t(lang, 'clockFont')}</span>
        </label>
        <div className="font-row">
          {CLOCK_FONTS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`font-option${f.id === 'outline' ? ' outline' : ''}${state.clockFont === f.id ? ' active' : ''}`}
              style={{ fontFamily: f.stack }}
              onClick={() => onChange({ clockFont: f.id })}
              aria-label={f.label}
            >
              12
            </button>
          ))}
        </div>
        <div className="color-row">
          <span>{t(lang, 'textColor')}</span>
          <div className="color-swatches">
            {COLOR_PRESETS.map((c) => (
              <button
                key={c}
                type="button"
                className={`color-dot${state.textColor === c ? ' active' : ''}`}
                style={{ background: c }}
                onClick={() => onChange({ textColor: c })}
                aria-label={c}
              />
            ))}
            <label className={`color-dot custom${state.textColor && !COLOR_PRESETS.includes(state.textColor) ? ' active' : ''}`} title={t(lang, 'customColor')}>
              <input
                type="color"
                value={state.textColor || '#ffffff'}
                onChange={(e) => onChange({ textColor: e.target.value })}
              />
            </label>
          </div>
        </div>
        {state.textColor && (
          <div className="row-actions">
            <button type="button" className="btn-quiet" onClick={() => onChange({ textColor: '' })}>{t(lang, 'resetDefault')}</button>
          </div>
        )}
        <label className="slider-row">
          <span>{t(lang, 'glassTint')}</span>
          <input
            type="range" min="0" max="100"
            value={Math.round((state.glassTint ?? 0.35) * 100)}
            onChange={(e) => onChange({ glassTint: Number(e.target.value) / 100 })}
          />
        </label>
        <label className="slider-row">
          <span>{t(lang, 'glassBlur')}</span>
          <input
            type="range" min="0" max="10" step="0.5"
            value={state.glassBlur ?? 3}
            onChange={(e) => onChange({ glassBlur: Number(e.target.value) })}
          />
        </label>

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
          {customUrl && (
            <button
              type="button"
              className={`wall-swatch ${state.wallpaper === 'custom' ? 'active' : ''}`}
              onClick={() => onChange({ wallpaper: 'custom' })}
            >
              <img src={customUrl} alt={t(lang, 'customWallpaper')} />
            </button>
          )}
          <button
            type="button"
            className={`wall-swatch solid ${state.wallpaper === 'solid' ? 'active' : ''}`}
            style={{ background: state.color }}
            onClick={() => onChange({ wallpaper: 'solid' })}
            aria-label={t(lang, 'solidColor')}
          />
        </div>
        <div className="row-actions">
          <button type="button" className="btn-quiet" onClick={pickFile}>{t(lang, 'uploadImage')}</button>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" hidden onChange={onFile} />
          <label className="color-row">
            <span>{t(lang, 'solidColor')}</span>
            <input
              type="color"
              className="color-input"
              value={state.color}
              onChange={(e) => onChange({ color: e.target.value, wallpaper: 'solid' })}
            />
          </label>
        </div>
        <label className="slider-row">
          <span>{t(lang, 'dim')}</span>
          <input type="range" min="0" max="80" value={state.dim} onChange={(e) => onChange({ dim: Number(e.target.value) })} />
        </label>
        <label className="slider-row">
          <span>{t(lang, 'blur')}</span>
          <input type="range" min="0" max="30" value={state.blur} onChange={(e) => onChange({ blur: Number(e.target.value) })} />
        </label>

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

        <h3>{t(lang, 'engine')}</h3>
        <div className="manage-list">
          {engines.map((e) => (
            <div className="manage-row" key={e.id}>
              <span className="ellipsis">{e.name}</span>
              <span className="row-btns">
                {!builtinIds.has(e.id) && (
                  <>
                    <button type="button" className="mini-btn" onClick={() => onEdit('engine', e)}>✎</button>
                    <button type="button" className="mini-btn danger" onClick={() => onDelete('engine', e)}>✕</button>
                  </>
                )}
              </span>
            </div>
          ))}
        </div>
        <button type="button" className="btn-quiet" onClick={() => onEdit('engine', null)}>＋ {t(lang, 'addEngine')}</button>

        <h3>{t(lang, 'groupsSection')}</h3>
        <div className="manage-list">
          {state.groups.map((g, i) => (
            <div className="manage-row" key={g.id}>
              <span className="ellipsis">{groupDisplayName(g, lang)}</span>
              <span className="row-btns">
                <button type="button" className="mini-btn" disabled={i === 0} onClick={() => onMove('group', g.id, -1)}>↑</button>
                <button type="button" className="mini-btn" disabled={i === state.groups.length - 1} onClick={() => onMove('group', g.id, 1)}>↓</button>
                <button type="button" className="mini-btn" onClick={() => onEdit('group', g)}>✎</button>
                {state.groups.length > 1 && (
                  <button type="button" className="mini-btn danger" onClick={() => onDelete('group', g)}>✕</button>
                )}
              </span>
            </div>
          ))}
        </div>
        <button type="button" className="btn-quiet" onClick={() => onEdit('group', null)}>＋ {t(lang, 'addGroup')}</button>

        <h3>{t(lang, 'allLinks')}</h3>
        <GlassInput
          className="text-input"
          value={filter}
          onValueChange={setFilter}
          placeholder={t(lang, 'searchLinks')}
          clearable={false}
        />
        <div className="manage-list">
          {filteredLinks.map((l) => (
            <div className="manage-row" key={l.id}>
              <span className="ellipsis">{l.name}</span>
              <span className="row-btns">
                <button type="button" className="mini-btn" onClick={() => onEdit('link', l)}>✎</button>
                <button type="button" className="mini-btn danger" onClick={() => onDelete('link', l)}>✕</button>
              </span>
            </div>
          ))}
        </div>
        <button type="button" className="btn-quiet" onClick={() => onEdit('link', null)}>＋ {t(lang, 'addLink')}</button>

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
          <button type="button" className="btn-quiet" onClick={() => onChange({ calTextColor: '' })}>{t(lang, 'resetDefault')}</button>
        </div>

        <h3>{t(lang, 'sync')}</h3>
        <div className="sync-panel">
          <Switch
            checked={Sync.enabled()}
            onChange={onSyncToggle}
            label={t(lang, 'syncEnable')}
            labelSide="right"
          />
          <div className="row-btns">
            <span>{t(lang, 'syncStatus')}：{syncInfo.status || '—'}</span>
            <span>{t(lang, 'syncDevice')}：{syncInfo.device.slice(0, 8)}</span>
          </div>
          <div className="row-actions">
            <button type="button" className="btn-quiet" onClick={onSyncNow}>{t(lang, 'syncNow')}</button>
            <button
              type="button"
              className="btn-quiet"
              onClick={() => {
                if (pullArmed) { onSyncPull(); setPullArmed(false); }
                else { setPullArmed(true); setTimeout(() => setPullArmed(false), 4000); }
              }}
            >
              {pullArmed ? t(lang, 'syncPullConfirm') : t(lang, 'syncPull')}
            </button>
          </div>
        </div>

        <h3>{t(lang, 'openNewTab')}</h3>
        <div className="switch-list">
          {toggles.map((item) => (
            <Switch
              key={item.key}
              checked={state[item.key]}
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
