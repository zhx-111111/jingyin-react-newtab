import { useRef, useState, useEffect, useCallback } from 'react';
import { GlassTabs } from './liquid-glass/glass-tabs';
import { GlassCard } from './liquid-glass/glass-card';
import { t } from '../i18n.js';
import { groupDisplayName } from '../state.js';

const BASE = import.meta.env.BASE_URL;
const LONG_PRESS_MS = 500;
const MOVE_EPS = 6;
const MENU_W = 120;
const MENU_H = 88;

function iconBg(name) {
  const hue = [...name].reduce((v, ch) => (v * 31 + ch.codePointAt(0)) % 360, 0);
  return `hsl(${hue} 53% 45%)`;
}

export default function Shortcuts({ state, onChange, lang, onEdit, onDelete, onReorder }) {
  const dragId = useRef(null);
  const pressTimer = useRef(null);
  const pressStart = useRef(null);
  const suppressClick = useRef(false);
  const [menu, setMenu] = useState(null); // { link, x, y }

  if (!state.shortcuts) return null;
  const links = state.links.filter((l) => l.group === state.group);
  const glassTint = state.glassTint ?? 0.35;
  const glassBlur = state.glassBlur ?? 3;

  const open = (url) => {
    if (state.newTab) window.open(url, '_blank', 'noopener');
    else window.location.assign(url);
  };

  const closeMenu = useCallback(() => setMenu(null), []);

  useEffect(() => {
    if (!menu) return;
    const onDoc = (e) => {
      if (!e.target.closest || !e.target.closest('.shortcut-menu')) closeMenu();
    };
    const onKey = (e) => { if (e.key === 'Escape') closeMenu(); };
    document.addEventListener('pointerdown', onDoc, true);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDoc, true);
      document.removeEventListener('keydown', onKey);
    };
  }, [menu, closeMenu]);

  const placeMenu = (el, link) => {
    const r = el.getBoundingClientRect();
    let x = r.left + r.width / 2 - MENU_W / 2;
    x = Math.max(8, Math.min(x, window.innerWidth - MENU_W - 8));
    const above = r.top - MENU_H - 10;
    const y = above >= 8 ? above : Math.min(r.bottom + 10, window.innerHeight - MENU_H - 8);
    setMenu({ link, x, y });
  };

  const startPress = (e, link) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const el = e.currentTarget;
    pressStart.current = { x: e.clientX, y: e.clientY };
    suppressClick.current = false;
    pressTimer.current = setTimeout(() => {
      suppressClick.current = true;
      placeMenu(el, link);
    }, LONG_PRESS_MS);
  };

  const movePress = (e) => {
    if (!pressStart.current) return;
    const dx = Math.abs(e.clientX - pressStart.current.x);
    const dy = Math.abs(e.clientY - pressStart.current.y);
    if (dx > MOVE_EPS || dy > MOVE_EPS) {
      clearTimeout(pressTimer.current);
      pressStart.current = null;
    }
  };

  const endPress = () => {
    clearTimeout(pressTimer.current);
    pressStart.current = null;
  };

  const onClickCapture = (e) => {
    if (suppressClick.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClick.current = false;
    }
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
            <div
              className="shortcut"
              key={l.id}
              draggable
              onPointerDown={(e) => startPress(e, l)}
              onPointerMove={movePress}
              onPointerUp={endPress}
              onPointerLeave={endPress}
              onClickCapture={onClickCapture}
              onContextMenu={(e) => { e.preventDefault(); placeMenu(e.currentTarget, l); }}
              onDragStart={(e) => {
                dragId.current = l.id;
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', l.url);
              }}
              onDragEnd={() => { dragId.current = null; e.currentTarget.classList.remove('drop-target'); }}
              onDragOver={(e) => {
                if (!dragId.current || dragId.current === l.id) return;
                e.preventDefault();
                e.currentTarget.classList.add('drop-target');
              }}
              onDragLeave={(e) => e.currentTarget.classList.remove('drop-target')}
              onDrop={(e) => {
                e.preventDefault();
                if (dragId.current) onReorder?.(dragId.current, l.id);
                dragId.current = null;
                e.currentTarget.classList.remove('drop-target');
              }}
            >
              <GlassCard className="shortcut-icon-wrap" surface="liquid" tint={glassTint} blur={glassBlur}>
                <a
                  className="shortcut-link"
                  href={l.url}
                  target={state.newTab ? '_blank' : undefined}
                  rel="noopener"
                  onClick={(ev) => { if (!state.newTab) { ev.preventDefault(); open(l.url); } }}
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
              </GlassCard>
              <span className="shortcut-name">{l.name}</span>
            </div>
          ))}
          <div className="shortcut">
            <GlassCard className="shortcut-icon-wrap add-tile" surface="liquid" tint={glassTint} blur={glassBlur}>
              <button type="button" className="shortcut-link" onClick={() => onEdit('link', null)}>
                <span className="mark-add">＋</span>
              </button>
            </GlassCard>
            <span className="shortcut-name">{t(lang, 'addLink')}</span>
          </div>
        </div>
      )}

      {menu && (
        <div className="shortcut-menu" role="menu" style={{ left: menu.x, top: menu.y }}>
          <button type="button" role="menuitem" onClick={() => { onEdit('link', menu.link); closeMenu(); }}>
            {t(lang, 'edit')}
          </button>
          <button type="button" role="menuitem" className="danger" onClick={() => { onDelete('link', menu.link); closeMenu(); }}>
            {t(lang, 'delete')}
          </button>
        </div>
      )}
    </section>
  );
}
