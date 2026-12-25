import { useState } from 'react';
import { GlassInput } from './liquid-glass/glass-input';
import { GlassButton } from './liquid-glass/glass-button';
import { allEngines } from '../state.js';
import { t } from '../i18n.js';

const BASE = import.meta.env.BASE_URL;

export default function Search({ state, onChange, lang, onEdit }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const engines = allEngines(state);
  const engine = engines.find((e) => e.id === state.engine) || engines[0];

  const submit = (ev) => {
    ev.preventDefault();
    const query = q.trim();
    if (!query) return;
    const url = engine.url.replace('%s', encodeURIComponent(query));
    if (state.newTab) window.open(url, '_blank', 'noopener');
    else window.location.assign(url);
  };

  return (
    <form className="search" role="search" onSubmit={submit}>
      <button
        type="button"
        className="engine-pick"
        aria-label={t(lang, 'engine')}
        onClick={() => setOpen((v) => !v)}
      >
        {engine.icon ? <img src={`${BASE}assets/icons/${engine.icon}`} alt="" /> : <span className="engine-fallback">{[...engine.name][0].toUpperCase()}</span>}
      </button>
      <GlassInput
        className="search-input"
        value={q}
        onValueChange={setQ}
        placeholder={t(lang, 'searchPlaceholder')}
        clearable={false}
        spellCheck="false"
        autoComplete="off"
        aria-label={t(lang, 'searchPlaceholder')}
      />
      <GlassButton size="sm" type="submit" className="search-submit" aria-label={t(lang, 'settings')}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="7.4" />
          <path d="m16 16 5 5" />
        </svg>
      </GlassButton>
      {open && (
        <div className="engine-menu glass">
          {engines.map((e) => {
            const builtin = !state.engines?.some((x) => x.id === e.id);
            return (
              <div key={e.id} className={`engine-row ${e.id === engine.id ? 'active' : ''}`}>
                <button
                  type="button"
                  className="engine-choice"
                  onClick={() => { onChange({ engine: e.id }); setOpen(false); }}
                >
                  {e.icon ? <img src={`${BASE}assets/icons/${e.icon}`} alt="" /> : <span className="engine-fallback">{[...e.name][0].toUpperCase()}</span>}
                  <span>{e.name}</span>
                </button>
                {!builtin && (
                  <button type="button" className="mini-btn" onClick={() => onEdit('engine', e)}>✎</button>
                )}
              </div>
            );
          })}
          <button type="button" className="engine-choice add-engine" onClick={() => onEdit('engine', null)}>
            ＋ {t(lang, 'addEngine')}
          </button>
        </div>
      )}
    </form>
  );
}
