import { useState } from 'react';
import { GlassInput } from './liquid-glass/glass-input';
import { GlassButton } from './liquid-glass/glass-button';
import {
  GlassDropdownMenu,
  GlassDropdownMenuTrigger,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
} from './liquid-glass/glass-dropdown-menu';
import { allEngines } from '../state.js';
import { t } from '../i18n.js';

const BASE = import.meta.env.BASE_URL;

function engineIcon(e, size = 22) {
  return e.icon ? (
    <img src={`${BASE}assets/icons/${e.icon}`} alt="" style={{ width: size, height: size }} />
  ) : (
    <span className="engine-fallback">{[...e.name][0].toUpperCase()}</span>
  );
}

export default function Search({ state, onChange, lang, onEdit }) {
  const [q, setQ] = useState('');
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
      <GlassDropdownMenu>
        <GlassDropdownMenuTrigger asChild className="engine-pick" aria-label={t(lang, 'engine')}>
          <button type="button">{engineIcon(engine)}</button>
        </GlassDropdownMenuTrigger>
        <GlassDropdownMenuContent align="start" className="engine-menu-content">
          {engines.map((e) => {
            const builtin = !state.engines?.some((x) => x.id === e.id);
            return (
              <GlassDropdownMenuItem
                key={e.id}
                onSelect={() => onChange({ engine: e.id })}
                className={e.id === engine.id ? 'active' : ''}
              >
                {engineIcon(e, 20)}
                <span className="flex-1 truncate">{e.name}</span>
                {!builtin && (
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={(ev) => { ev.stopPropagation(); onEdit('engine', e); }}
                  >
                    ✎
                  </button>
                )}
              </GlassDropdownMenuItem>
            );
          })}
          <GlassDropdownMenuItem onSelect={() => onEdit('engine', null)}>
            ＋ {t(lang, 'addEngine')}
          </GlassDropdownMenuItem>
        </GlassDropdownMenuContent>
      </GlassDropdownMenu>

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
    </form>
  );
}
