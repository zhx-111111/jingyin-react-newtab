import { t } from '../i18n.js';

const BASE = import.meta.env.BASE_URL;

export default function Shortcuts({ state, onChange, lang }) {
  if (!state.shortcuts) return null;
  const links = state.links.filter((l) => l.group === state.group);

  const open = (url) => {
    if (state.newTab) window.open(url, '_blank', 'noopener');
    else window.location.assign(url);
  };

  return (
    <section className="shortcuts">
      <div className="segments glass" role="tablist">
        {state.groups.map((g) => (
          <button
            key={g.id}
            role="tab"
            aria-selected={g.id === state.group}
            className={g.id === state.group ? 'active' : ''}
            onClick={() => onChange({ group: g.id })}
          >
            {t(lang, g.nameKey)}
          </button>
        ))}
      </div>
      <div className="link-drawer">
        {links.map((l) => (
          <a
            className="shortcut"
            key={l.id}
            href={l.url}
            target={state.newTab ? '_blank' : undefined}
            rel="noopener"
            onClick={(e) => { if (!state.newTab) e.preventDefault(); open(l.url); }}
          >
            <span className="shortcut-icon glass">
              <img src={`${BASE}assets/icons/${l.icon}`} alt="" />
            </span>
            <span className="shortcut-name">{l.name}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
