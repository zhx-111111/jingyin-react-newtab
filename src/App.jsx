import { useEffect, useMemo, useState, useCallback } from 'react';
import { loadState, saveState, uid } from './state.js';
import { geocodeCity, fetchWeather } from './lib/weather.js';
import { fetchCalendarEvents } from './lib/ics.js';
import { loadImage } from './lib/imageStore.js';
import { Sync } from './lib/sync.js';
import { t } from './i18n.js';
import Clock from './components/Clock.jsx';
import Weather from './components/Weather.jsx';
import Search from './components/Search.jsx';
import Shortcuts from './components/Shortcuts.jsx';
import CalendarPanel from './components/CalendarPanel.jsx';
import HourlyWeather from './components/HourlyWeather.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';
import EditorDialog from './components/EditorDialog.jsx';
import { GlassStyles } from './components/liquid-glass/glass-layer';
import { GlassButton } from './components/liquid-glass/glass-button';
import { GlassDialog } from './components/liquid-glass/glass-dialog';

const BASE = import.meta.env.BASE_URL;

export default function App() {
  const [state, setState] = useState(loadState);
  const [now, setNow] = useState(() => new Date());
  const [cur, setCur] = useState(null);
  const [events, setEvents] = useState([]);
  const [calStatus, setCalStatus] = useState('empty');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editor, setEditor] = useState({ open: false, kind: 'link', original: null });
  const [customUrl, setCustomUrl] = useState('');
  const [syncInfo, setSyncInfo] = useState({ status: '', level: '', device: Sync.deviceId });

  const persist = useCallback((next) => {
    setState(next);
    saveState(next);
    Sync.schedule(next);
  }, []);

  const update = useCallback((partial) => {
    setState((prev) => {
      const next = { ...prev, ...partial };
      saveState(next);
      Sync.schedule(next);
      return next;
    });
  }, []);

  // 读取本地已存的自定义壁纸
  useEffect(() => {
    let cancelled = false;
    loadImage().then((file) => {
      if (cancelled || !file) return;
      setCustomUrl((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(file); });
    }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  // 同步初始化
  useEffect(() => {
    Sync.init({
      getState: () => state,
      applyState: (snap) => {
        setState((prev) => {
          const next = { ...prev, ...snap };
          saveState(next);
          return next;
        });
      },
      onStatus: (status, level) => setSyncInfo((s) => ({ ...s, status, level })),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 时钟滴答
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // 跟随系统的明暗偏好（仅 auto 模式下参与判断）
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => setSystemDark(mq.matches);
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  // 当前是否为深色：明确深浅色优先，auto 跟随系统
  const isDark = state.theme === 'dark' || (state.theme === 'auto' && systemDark);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // 壁纸滤镜参数落到根节点
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--dim', `${state.dim}%`);
    root.style.setProperty('--blur', `${state.blur}px`);
  }, [state.dim, state.blur]);

  // 天气
  useEffect(() => {
    let cancelled = false;
    if (!state.weather) { setCur(null); return; }
    async function load() {
      try {
        if (state.weatherLat != null && state.weatherLon != null) {
          const w = await fetchWeather(state.weatherLat, state.weatherLon);
          if (!cancelled) setCur(w);
        } else if (state.weatherCity.trim()) {
          const hit = await geocodeCity(state.weatherCity.trim(), state.lang);
          if (hit) {
            update({ weatherLat: hit.lat, weatherLon: hit.lon, weatherCity: hit.name });
            const w = await fetchWeather(hit.lat, hit.lon);
            if (!cancelled) setCur(w);
          } else if (!cancelled) setCur(null);
        } else if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            async (pos) => {
              const w = await fetchWeather(pos.coords.latitude, pos.coords.longitude);
              if (!cancelled) setCur(w);
            },
            () => {},
            { timeout: 8000, maximumAge: 600000 }
          );
        }
      } catch { if (!cancelled) setCur(null); }
    }
    load();
    const timer = setInterval(load, 20 * 60 * 1000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [state.weather, state.weatherCity, state.lang, update]);

  // 日历 ICS
  useEffect(() => {
    const url = state.calendarUrl.trim();
    if (!url) { setEvents([]); setCalStatus('empty'); return; }
    let cancelled = false;
    setCalStatus('loading');
    async function load() {
      try {
        const evs = await fetchCalendarEvents(url, 8);
        if (!cancelled) { setEvents(evs); setCalStatus('ready'); }
      } catch { if (!cancelled) setCalStatus('error'); }
    }
    load();
    const timer = setInterval(load, 15 * 60 * 1000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [state.calendarUrl]);

  const openEditor = useCallback((kind, original = null) => {
    setEditor({ open: true, kind, original });
  }, []);

  const closeEditor = useCallback(() => setEditor((e) => ({ ...e, open: false, original: null })), []);

  const saveEditor = useCallback((item) => {
    const kind = editor.kind;
    setState((prev) => {
      const next = { ...prev };
      if (kind === 'engine') {
        const engines = [...(next.engines || [])];
        const id = item.id || uid();
        const idx = engines.findIndex((e) => e.id === id);
        if (idx >= 0) engines[idx] = { ...engines[idx], name: item.name, url: item.url };
        else engines.push({ id, name: item.name, url: item.url });
        next.engines = engines;
        if (!next.engine) next.engine = id;
      } else if (kind === 'group') {
        const groups = [...next.groups];
        const id = item.id || uid();
        const idx = groups.findIndex((g) => g.id === id);
        if (idx >= 0) groups[idx] = { ...groups[idx], name: item.name };
        else groups.push({ id, name: item.name });
        next.groups = groups;
        if (!next.group) next.group = id;
      } else {
        const links = [...next.links];
        const id = item.id || uid();
        const idx = links.findIndex((l) => l.id === id);
        const link = { id, name: item.name, url: item.url, group: item.group, icon: item.icon };
        if (idx >= 0) links[idx] = { ...links[idx], ...link };
        else links.push(link);
        next.links = links;
      }
      saveState(next);
      Sync.schedule(next);
      return next;
    });
    closeEditor();
  }, [editor.kind, closeEditor]);

  const removeEditor = useCallback(() => {
    const kind = editor.kind;
    const original = editor.original;
    if (!original) return;
    setState((prev) => {
      const next = { ...prev };
      if (kind === 'engine') {
        next.engines = (next.engines || []).filter((e) => e.id !== original.id);
        if (next.engine === original.id) next.engine = 'baidu';
      } else if (kind === 'group') {
        const fallback = next.groups.find((g) => g.id !== original.id);
        next.groups = next.groups.filter((g) => g.id !== original.id);
        next.links = next.links.map((l) => (l.group === original.id ? { ...l, group: fallback?.id } : l));
        if (next.group === original.id) next.group = fallback?.id;
      } else {
        next.links = next.links.filter((l) => l.id !== original.id);
      }
      saveState(next);
      Sync.schedule(next);
      return next;
    });
    closeEditor();
  }, [editor.kind, editor.original, closeEditor]);

  const deleteItem = useCallback((kind, item) => {
    if (!item) return;
    setState((prev) => {
      const next = { ...prev };
      if (kind === 'engine') {
        next.engines = (next.engines || []).filter((e) => e.id !== item.id);
        if (next.engine === item.id) next.engine = 'baidu';
      } else if (kind === 'group') {
        const fallback = next.groups.find((g) => g.id !== item.id);
        next.groups = next.groups.filter((g) => g.id !== item.id);
        next.links = next.links.map((l) => (l.group === item.id ? { ...l, group: fallback?.id } : l));
        if (next.group === item.id) next.group = fallback?.id;
      } else {
        next.links = next.links.filter((l) => l.id !== item.id);
      }
      saveState(next);
      Sync.schedule(next);
      return next;
    });
  }, []);

  const moveItem = useCallback((kind, id, dir) => {
    setState((prev) => {
      const listKey = kind === 'group' ? 'groups' : kind === 'engine' ? 'engines' : 'links';
      const list = [...(prev[listKey] || [])];
      const from = list.findIndex((x) => x.id === id);
      const to = from + dir;
      if (from < 0 || to < 0 || to >= list.length) return prev;
      const [it] = list.splice(from, 1);
      list.splice(to, 0, it);
      const next = { ...prev, [listKey]: list };
      saveState(next);
      Sync.schedule(next);
      return next;
    });
  }, []);

  const reorderLink = useCallback((sourceId, targetId) => {
    setState((prev) => {
      const links = [...prev.links];
      const from = links.findIndex((l) => l.id === sourceId);
      const to = links.findIndex((l) => l.id === targetId);
      if (from < 0 || to < 0 || from === to) return prev;
      const [it] = links.splice(from, 1);
      links.splice(to, 0, it);
      const next = { ...prev, links };
      saveState(next);
      Sync.schedule(next);
      return next;
    });
  }, []);

  const greeting = state.greetingText.trim() || t(state.lang, 'greetingDefault');

  // 壁纸来源：内置 / 自定义上传 / 纯色
  const wallpaperSrc = useMemo(() => {
    if (state.wallpaper === 'custom') return customUrl;
    if (state.wallpaper === 'solid') return '';
    return `${BASE}assets/wallpapers/${state.wallpaper}.webp`;
  }, [state.wallpaper, customUrl]);

  const wallpaperStyle = state.wallpaper === 'solid'
    ? { backgroundColor: state.color }
    : undefined;

  return (
    <div className="app">
      <GlassStyles />
      <div className="wallpaper" aria-hidden="true" style={wallpaperStyle}>
        {wallpaperSrc && <img src={wallpaperSrc} alt="" />}
      </div>
      <div className="shade" aria-hidden="true" />

      <header className="header">
        <GlassButton
          size="sm"
          className="header-btn"
          onClick={() => update({ theme: isDark ? 'light' : 'dark' })}
          aria-label={t(state.lang, 'theme')}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {isDark ? (
              <path d="M20.9 13a9 9 0 0 1-10-10 9 9 0 1 0 10 10Z" />
            ) : (
              <>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5 5l1.6 1.6M17.4 17.4 19 19M5 19l1.6-1.6M17.4 6.6 19 5" />
              </>
            )}
          </svg>
        </GlassButton>
        <GlassButton
          size="sm"
          className="header-btn"
          onClick={() => setSettingsOpen(true)}
          aria-label={t(state.lang, 'settings')}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="3.45" />
            <path d="m9.9 2 4.2.6 2.1 1.3 2.2-.5 2.1 3.6-1.5 1.7v3.5l1.5 1.8-2.1 3.6-2.2-.5-2.2 1.3-.6 2.1H9.9l-.6-2.1-2.2-1.3-2.2.5-2.1-3.6 1.5-1.8v-3.5L2.8 8.5l2.1-3.6 2.2.5 2.2-1.3Z" />
          </svg>
        </GlassButton>
      </header>

      <main className="main">
        {state.calendar && (
          <CalendarPanel events={events} status={calStatus} lang={state.lang} textColor={state.calTextColor} glassTint={state.glassTint ?? 0.35} glassBlur={state.glassBlur ?? 3} />
        )}
        <HourlyWeather cur={cur} state={state} lang={state.lang} />
        <div className="center">
          <Clock now={now} state={state} lang={state.lang} />
          <Weather cur={cur} state={state} lang={state.lang} />
          <Search state={state} onChange={update} lang={state.lang} onEdit={openEditor} />
          <Shortcuts
            state={state}
            onChange={update}
            lang={state.lang}
            onEdit={openEditor}
            onMove={moveItem}
            onDelete={deleteItem}
            onReorder={reorderLink}
          />
          <div className="greeting glass show">{greeting}</div>
        </div>
      </main>

      <GlassDialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <SettingsPanel
          state={state}
          onChange={update}
          lang={state.lang}
          customUrl={customUrl}
          setCustomUrl={setCustomUrl}
          onEdit={openEditor}
          onDelete={deleteItem}
          onMove={moveItem}
          syncInfo={syncInfo}
          onSyncNow={() => Sync.syncNow().then(() => setSyncInfo({ status: Sync.status(), level: Sync.level(), device: Sync.deviceId }))}
          onSyncPull={() => Sync.pullNow().then(() => setSyncInfo({ status: Sync.status(), level: Sync.level(), device: Sync.deviceId }))}
          onSyncToggle={(v) => Sync.toggle(v).then(() => setSyncInfo({ status: Sync.status(), level: Sync.level(), device: Sync.deviceId }))}
        />
      </GlassDialog>

      <EditorDialog
        open={editor.open}
        kind={editor.kind}
        original={editor.original}
        groups={state.groups}
        lang={state.lang}
        onSave={saveEditor}
        onClose={closeEditor}
      />
    </div>
  );
}
