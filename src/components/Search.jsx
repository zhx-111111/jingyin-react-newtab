import { useState } from 'react';
import { GlassInput } from './liquid-glass/glass-input';
import { GlassButton } from './liquid-glass/glass-button';
import { ENGINES } from '../state.js';
import { t } from '../i18n.js';

const BASE = import.meta.env.BASE_URL;

export default function Search({ state, onChange, lang }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const engine = ENGINES.find((e) => e.id === state.engine) || ENGINES[2];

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
        <img src={`${BASE}assets/icons/${engine.icon}`} alt="" />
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
          {ENGINES.map((e) => (
            <button
              type="button"
              key={e.id}
              className={e.id === engine.id ? 'active' : ''}
              onClick={() => {
                onChange({ engine: e.id });
                setOpen(false);
              }}
            >
              <img src={`${BASE}assets/icons/${e.icon}`} alt="" />
              <span>{e.name}</span>
            </button>
          ))}
        </div>
      )}
    </form>
  );
}
