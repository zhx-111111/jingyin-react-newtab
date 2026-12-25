import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadState, saveState } from './state.js';
import { geocodeCity, fetchWeather } from './lib/weather.js';
import { fetchCalendarEvents } from './lib/ics.js';
import { t } from './i18n.js';
import Clock from './components/Clock.jsx';
import Weather from './components/Weather.jsx';
import Search from './components/Search.jsx';
import Shortcuts from './components/Shortcuts.jsx';
import CalendarPanel from './components/CalendarPanel.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';
import GreetingStage from './components/GreetingStage.jsx';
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
  const [greetingShown, setGreetingShown] = useState(false);

  const handleGreetingDone = useCallback(() => setGreetingShown(true), []);

  const update = (partial) => {
    setState((prev) => {
      const next = { ...prev, ...partial };
      saveState(next);
      return next;
    });
  };

  // 时钟滴答
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // 主题
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const dark =
        state.theme === 'dark' ||
        (state.theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      root.classList.toggle('dark', dark);
    };
    apply();
    if (state.theme === 'auto') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [state.theme]);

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
  }, [state.weather, state.weatherCity, state.lang]);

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

  const greeting = state.greetingText.trim() || t(state.lang, 'greetingDefault');
  const wallpaper = useMemo(() => `${BASE}assets/wallpapers/${state.wallpaper}.webp`, [state.wallpaper]);

  return (
    <div className="app">
      <GlassStyles />
      <div className="wallpaper" aria-hidden="true"><img src={wallpaper} alt="" /></div>
      <div className="shade" aria-hidden="true" />

      <header className="header">
        <GlassButton
          size="sm"
          className="header-btn"
          onClick={() => update({ theme: state.theme === 'dark' ? 'light' : 'dark' })}
          aria-label="theme"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.9 13a9 9 0 0 1-10-10 9 9 0 1 0 10 10Z" />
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

      <GreetingStage wallpaper={wallpaper} onDone={handleGreetingDone} />

      <main className="main">
        <CalendarPanel events={events} status={calStatus} lang={state.lang} textColor={state.calTextColor} />
        <div className="center">
          <Clock now={now} state={state} lang={state.lang} />
          <Weather cur={cur} state={state} lang={state.lang} />
          <Search state={state} onChange={update} lang={state.lang} />
          <Shortcuts state={state} onChange={update} lang={state.lang} />
          <div className={`greeting glass ${greetingShown ? 'show' : ''}`}>{greeting}</div>
        </div>
      </main>

      <GlassDialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <SettingsPanel state={state} onChange={update} lang={state.lang} />
      </GlassDialog>
    </div>
  );
}
