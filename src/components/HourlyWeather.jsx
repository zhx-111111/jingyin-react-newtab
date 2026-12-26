import { weatherMeta } from '../lib/weather.js';
import WeatherIcon from './WeatherIcon.jsx';
import { GlassCard } from './liquid-glass/glass-card';
import { t } from '../i18n.js';

const HOURS = 6;

function hourLabel(iso, lang, isNow) {
  const h = (iso || '').slice(11, 13);
  if (isNow) return t(lang, 'weatherNow');
  return lang === 'en' ? `${h}:00` : `${h}${t(lang, 'weatherHourSuffix')}`;
}

export default function HourlyWeather({ cur, state, lang }) {
  if (!state.weather || !cur || !cur.hourly) return null;

  const meta = weatherMeta(cur.weather_code, lang, cur.is_day);
  const { time, temperature_2m, weather_code, is_day } = cur.hourly;

  // 从当前时刻往后取 HOURS 个小时
  let start = 0;
  const now = cur.time || '';
  while (start < time.length && time[start] < now) start += 1;
  const hours = [];
  for (let i = start; i < Math.min(start + HOURS, time.length); i += 1) {
    hours.push({
      iso: time[i],
      temp: Math.round(temperature_2m[i]),
      meta: weatherMeta(weather_code[i], lang, is_day ? is_day[i] : undefined),
      now: i === start,
    });
  }

  const daily = cur.daily || {};
  const high = Array.isArray(daily.temperature_2m_max) ? daily.temperature_2m_max[0] : null;
  const low = Array.isArray(daily.temperature_2m_min) ? daily.temperature_2m_min[0] : null;

  const glassTint = state.glassTint ?? 0.35;
  const glassBlur = state.glassBlur ?? 3;

  return (
    <GlassCard className="hourly-weather" surface="liquid" tint={glassTint} blur={glassBlur}>
      <div className="hw-top">
        <div className="hw-left">
          {state.weatherCity && <div className="hw-city">{state.weatherCity}</div>}
          <div className="hw-main">
            <span className="hw-temp">{Math.round(cur.temperature_2m)}°</span>
            <span className="hw-desc">{meta.desc}</span>
          </div>
        </div>
        <div className="hw-right">
          <WeatherIcon className="hw-current-icon" icon={meta.icon} />
          {high != null && low != null && (
            <div className="hw-hilo">
              <span className="hw-hi">{t(lang, 'weatherHigh')} {Math.round(high)}°</span>
              <span className="hw-lo">{t(lang, 'weatherLow')} {Math.round(low)}°</span>
            </div>
          )}
        </div>
      </div>
      {hours.length > 0 && (
        <div className="hw-hours">
          {hours.map((h, idx) => (
            <div className="hw-hour" key={h.iso}>
              <span className="hw-hour-label">{hourLabel(h.iso, lang, h.now)}</span>
              <WeatherIcon className="hw-hour-icon" icon={h.meta.icon} />
              <span className="hw-hour-temp">{h.temp}°</span>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
