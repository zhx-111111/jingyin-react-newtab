// WMO weather code -> { icon: svg 键名, desc: { zh, en } }
const CODES = {
  0:  { icon: 'sun',            desc: { zh: '晴', en: 'Clear' } },
  1:  { icon: 'sun-cloud',      desc: { zh: '大部晴', en: 'Mainly clear' } },
  2:  { icon: 'partly-cloudy', desc: { zh: '多云', en: 'Partly cloudy' } },
  3:  { icon: 'cloud',          desc: { zh: '阴', en: 'Overcast' } },
  45: { icon: 'fog',            desc: { zh: '雾', en: 'Fog' } },
  48: { icon: 'fog',            desc: { zh: '雾凇', en: 'Rime fog' } },
  51: { icon: 'drizzle',        desc: { zh: '小毛毛雨', en: 'Light drizzle' } },
  53: { icon: 'drizzle',        desc: { zh: '毛毛雨', en: 'Drizzle' } },
  55: { icon: 'drizzle',        desc: { zh: '强毛毛雨', en: 'Dense drizzle' } },
  56: { icon: 'drizzle',        desc: { zh: '冻毛毛雨', en: 'Freezing drizzle' } },
  57: { icon: 'drizzle',        desc: { zh: '强冻毛毛雨', en: 'Freezing dense drizzle' } },
  61: { icon: 'rain',           desc: { zh: '小雨', en: 'Light rain' } },
  63: { icon: 'rain',           desc: { zh: '中雨', en: 'Rain' } },
  65: { icon: 'rain',           desc: { zh: '大雨', en: 'Heavy rain' } },
  66: { icon: 'rain',           desc: { zh: '冻雨', en: 'Freezing rain' } },
  67: { icon: 'rain',           desc: { zh: '强冻雨', en: 'Heavy freezing rain' } },
  80: { icon: 'drizzle',        desc: { zh: '阵雨', en: 'Rain showers' } },
  81: { icon: 'rain',           desc: { zh: '强阵雨', en: 'Heavy showers' } },
  82: { icon: 'storm',           desc: { zh: '暴雨', en: 'Violent showers' } },
  71: { icon: 'snow',          desc: { zh: '小雪', en: 'Light snow' } },
  73: { icon: 'snow',          desc: { zh: '中雪', en: 'Snowfall' } },
  75: { icon: 'snow',          desc: { zh: '大雪', en: 'Heavy snow' } },
  77: { icon: 'snow',          desc: { zh: '雪粒', en: 'Snow grains' } },
  85: { icon: 'snow',          desc: { zh: '阵雪', en: 'Snow showers' } },
  86: { icon: 'snow',          desc: { zh: '强阵雪', en: 'Heavy snow showers' } },
  95: { icon: 'storm',          desc: { zh: '雷暴', en: 'Thunderstorm' } },
  96: { icon: 'storm',          desc: { zh: '雷暴伴雹', en: 'Thunderstorm with hail' } },
  99: { icon: 'storm',          desc: { zh: '强雷暴伴雹', en: 'Heavy thunderstorm with hail' } },
};

export function weatherMeta(code, lang, isDay) {
  const entry = CODES[code] || { icon: 'cloud', desc: { zh: '', en: '' } };
  let icon = entry.icon;
  // 夜间把晴 / 少云 / 多云换成月亮变体；降水、阴、雾等云系图标保持不变。
  const night = isDay === 0 || isDay === false;
  if (night) {
    if (icon === 'sun') icon = 'moon';
    else if (icon === 'sun-cloud' || icon === 'partly-cloudy') icon = 'moon-cloud';
  }
  return { icon, desc: entry.desc[lang] || entry.desc.zh };
}

export async function geocodeCity(name, lang) {
  const url =
    'https://geocoding-api.open-meteo.com/v1/search?name=' +
    encodeURIComponent(name) + '&count=1&format=json&language=' + (lang === 'en' ? 'en' : 'zh');
  const res = await fetch(url);
  if (!res.ok) throw new Error('geocode failed');
  const data = await res.json();
  const hit = data.results && data.results[0];
  if (!hit) return null;
  return { name: hit.name, lat: hit.latitude, lon: hit.longitude };
}

export async function fetchWeather(lat, lon) {
  const url =
    'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
    '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day' +
    '&hourly=temperature_2m,weather_code,is_day' +
    '&daily=temperature_2m_max,temperature_2m_min' +
    '&forecast_days=2&timezone=auto';
  const res = await fetch(url);
  if (!res.ok) throw new Error('weather failed');
  const data = await res.json();
  // 把当前天气连同逐小时、当日高低温一起带出，供逐小时预报卡片使用。
  return {
    ...data.current,
    hourly: data.hourly,
    daily: data.daily,
  };
}
