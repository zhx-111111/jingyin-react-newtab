import { GlassTabs } from './liquid-glass/glass-tabs';
import { GlassButton } from './liquid-glass/glass-button';
import { t } from '../i18n.js';

const BASE = import.meta.env.BASE_URL;

export default function Shortcuts({ state, onChange, lang }) {
  if (!state.shortcuts) return null;
  const links = state.links.filter((l) => l.group === state.group);

  const open = (url) => {
    if (state.newTab) window.open(url, '_blank', 'noopener');
    else window.location.assign(url);
  };

  const options = state.groups.map((g) => ({ value: g.id, label: t(lang, g.nameKey) }));

  return (
    <section className="shortcuts">
      <GlassTabs
        aria-label={t(lang, 'shortcuts')}
        value={state.group}
        onValueChange={(v) => onChange({ group: v })}
        options={options}
      />
      <div className="link-drawer">
        {links.map((l) => (
          <div className="shortcut" key={l.id}>
            <GlassButton
              asChild
              size="md"
              className="shortcut-icon"
              aria-label={l.name}
            >
              <a
                href={l.url}
                target={state.newTab ? '_blank' : undefined}
                rel="noopener"
                onClick={(e) => { if (!state.newTab) e.preventDefault(); open(l.url); }}
              >
                <img src={`${BASE}assets/icons/${l.icon}`} alt="" />
              </a>
            </GlassButton>
            <span className="shortcut-name">{l.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
