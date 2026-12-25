import { GlassTabs } from './liquid-glass/glass-tabs';
import { t } from '../i18n.js';
import { groupDisplayName } from '../state.js';

const BASE = import.meta.env.BASE_URL;

function iconBg(name) {
  const hue = [...name].reduce((v, ch) => (v * 31 + ch.codePointAt(0)) % 360, 0);
  return `hsl(${hue} 53% 45%)`;
}

export default function Shortcuts({ state, onChange, lang, onEdit, onMove }) {
  if (!state.shortcuts) return null;
  const links = state.links.filter((l) => l.group === state.group);

  const open = (url) => {
    if (state.newTab) window.open(url, '_blank', 'noopener');
    else window.location.assign(url);
  };

  const options = state.groups.map((g) => ({ value: g.id, label: groupDisplayName(g, lang) }));

  return (
    <section className={`shortcuts ${state.collapsed ? 'collapsed' : ''}`}>
      <div className="shortcut-bar">
        <GlassTabs
          aria-label={t(lang, 'shortcuts')}
          value={state.group}
          onValueChange={(v) => onChange({ group: v })}
          options={options}
        />
        <button
          type="button"
          className="mini-btn"
          onClick={() => onChange({ collapsed: !state.collapsed })}
          title={state.collapsed ? t(lang, 'expand') : t(lang, 'collapse')}
        >
          {state.collapsed ? '▾' : '▴'}
        </button>
      </div>

      {!state.collapsed && (
        <div className="link-drawer">
          {links.map((l) => (
            <div className="shortcut" key={l.id}>
              <a
                className="shortcut-icon-wrap"
                href={l.url}
                target={state.newTab ? '_blank' : undefined}
                rel="noopener"
                onClick={(e) => { if (!state.newTab) e.preventDefault(); open(l.url); }}
                title={`${l.name} · ${l.url}`}
              >
                {l.icon ? (
                  <img src={`${BASE}assets/icons/${l.icon}`} alt="" />
                ) : (
                  <span className="shortcut-fallback" style={{ background: iconBg(l.name) }}>
                    {[...l.name][0].toUpperCase()}
                  </span>
                )}
              </a>
              <span className="shortcut-name">{l.name}</span>
              <button type="button" className="mini-btn edit-btn" onClick={() => onEdit('link', l)}>✎</button>
            </div>
          ))}
          <div className="shortcut">
            <button type="button" className="shortcut-icon-wrap add-tile" onClick={() => onEdit('link', null)}>
              <span className="mark-add">＋</span>
            </button>
            <span className="shortcut-name">{t(lang, 'addLink')}</span>
          </div>
        </div>
      )}
    </section>
  );
}
