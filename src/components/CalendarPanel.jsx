import { GlassCard } from './liquid-glass/glass-card';
import { formatEventTime } from '../lib/time.js';
import { t } from '../i18n.js';

export default function CalendarPanel({ events, status, lang, textColor, glassTint = 0.35, glassBlur = 3 }) {
  let body;
  if (status === 'loading') {
    body = <div className="cal-empty">{lang === 'en' ? 'Loading…' : '加载中…'}</div>;
  } else if (status === 'error') {
    body = <div className="cal-empty">{t(lang, 'calendarError')}</div>;
  } else if (status === 'empty') {
    body = <div className="cal-empty">{t(lang, 'calendarNotConfigured')}</div>;
  } else if (!events.length) {
    body = <div className="cal-empty">{t(lang, 'calendarEmpty')}</div>;
  } else {
    body = (
      <ul className="cal-list">
        {events.map((ev) => (
          <li className="cal-item" key={ev.uid}>
            <div className="cal-time">{formatEventTime(ev, lang)}</div>
            <div className="cal-summary">{ev.summary || (lang === 'en' ? '(Untitled)' : '未命名')}</div>
            {ev.location && <div className="cal-location">📍 {ev.location}</div>}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <GlassCard className="calendar-panel" surface="liquid" tint={glassTint} blur={glassBlur} style={textColor ? { color: textColor } : undefined}>
      <div className="cal-heading">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
        <span>{t(lang, 'calendarTitle')}</span>
      </div>
      {body}
    </GlassCard>
  );
}
