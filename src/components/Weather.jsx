import { weatherMeta } from '../lib/weather.js';
import WeatherIcon from './WeatherIcon.jsx';

export default function Weather({ cur, state, lang }) {
  if (!state.weather || !cur) return null;
  const meta = weatherMeta(cur.weather_code, lang, cur.is_day);
  return (
    <div className="weather">
      <WeatherIcon className="weather-icon" icon={meta.icon} />
      <span className="weather-temp">{Math.round(cur.temperature_2m)}°</span>
      <span className="weather-desc">{meta.desc}</span>
      {state.weatherCity && <span className="weather-city">· {state.weatherCity}</span>}
    </div>
  );
}
