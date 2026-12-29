const KEY = 'jingyin-react-state-v1';

export const WALLPAPERS = ['dusk', 'lake', 'mist', 'stars', 'valley', 'teal'];

export const ENGINES = [
  { id: 'google', name: 'Google', icon: 'google-icon.svg', url: 'https://www.google.com/search?q=%s' },
  { id: 'bing', name: 'Bing', icon: 'bing.svg', url: 'https://www.bing.com/search?q=%s' },
  { id: 'baidu', name: '百度', icon: 'baidu.svg', url: 'https://www.baidu.com/s?wd=%s' },
  { id: 'duck', name: 'DuckDuckGo', icon: 'duckduckgo.svg', url: 'https://duckduckgo.com/?q=%s' },
];

// 时钟可选字体族：与设置面板字体预览一一对应。
export const CLOCK_FONTS = [
  { id: 'rounded', label: 'Rounded', stack: 'ui-rounded, "SF Pro Rounded", "Jingyin Rounded", -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif' },
  { id: 'serif', label: 'Serif', stack: 'ui-serif, Georgia, "Times New Roman", "Songti SC", "SimSun", serif' },
  { id: 'sans', label: 'Sans', stack: 'system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif' },
  { id: 'outline', label: 'Outline', stack: 'ui-rounded, "SF Pro Rounded", -apple-system, "PingFang SC", sans-serif' },
];

export function clockFontStack(id) {
  return (CLOCK_FONTS.find((f) => f.id === id) || CLOCK_FONTS[0]).stack;
}

// 域名 → 内置图标（与旧版保持一致）。
export const BRAND_ICONS = {
  'github.com': 'github-icon',
  'youtube.com': 'youtube-icon',
  'chatgpt.com': 'openai-icon',
  'openai.com': 'openai-icon',
  'mail.google.com': 'google-gmail-2020',
  'outlook.com': 'outlook',
  'outlook.live.com': 'outlook',
  'bilibili.com': 'bilibili',
  'zhihu.com': 'zhihu',
  'notion.so': 'notion',
  'notion.com': 'notion',
  'figma.com': 'figma',
  'drive.google.com': 'google-drive',
  'slack.com': 'slack-icon',
  'cloudflare.com': 'cloudflare',
  'ethereal.de5.net': 'random-picker',
  'tiana-thscsinka5et.pages.dev': 'tiana-calendar',
  'developer.mozilla.org': 'mdnwebdocs',
  'wikipedia.org': 'wikipedia',
  'coursera.org': 'coursera',
  'stackoverflow.com': 'stackoverflow-icon',
  'spotify.com': 'spotify-icon',
  'netflix.com': 'netflix-icon',
  'reddit.com': 'reddit-icon',
  'google.com': 'google-icon',
  'bing.com': 'bing',
  'baidu.com': 'baidu',
  'duckduckgo.com': 'duckduckgo',
};

export const DEFAULT_STATE = {
  lang: 'zh',
  theme: 'auto',
  clock: true,
  date: true,
  hour24: true,
  seconds: false,
  weather: true,
  calendar: true,
  shortcuts: true,
  collapsed: false,
  newTab: false,
  greetingText: '',
  weatherCity: '',
  wallpaper: 'dusk',
  color: '#465b80',
  dim: 8,
  blur: 0,
  clockSize: 2,
  clockFont: 'rounded',
  textColor: '',
  surfaceStyle: 'glass',
  glassTint: 0.35,
  glassBlur: 3,
  engine: 'baidu',
  engines: [],
  group: 'daily',
  calendarUrl: '',
  calTextColor: '',
  weatherLat: null,
  weatherLon: null,
  imageVersion: 0,
  groups: [
    { id: 'daily', nameKey: 'group_daily' },
    { id: 'work', nameKey: 'group_work' },
    { id: 'study', nameKey: 'group_study' },
    { id: 'fun', nameKey: 'group_fun' },
  ],
  links: [
    { id: 'd1', group: 'daily', name: 'GitHub', url: 'https://github.com', icon: 'github-icon.svg' },
    { id: 'd2', group: 'daily', name: 'YouTube', url: 'https://www.youtube.com', icon: 'youtube-icon.svg' },
    { id: 'd3', group: 'daily', name: 'ChatGPT', url: 'https://chatgpt.com', icon: 'openai-icon.svg' },
    { id: 'd4', group: 'daily', name: '哔哩哔哩', url: 'https://www.bilibili.com', icon: 'bilibili.svg' },
    { id: 'd5', group: 'daily', name: '知乎', url: 'https://www.zhihu.com', icon: 'zhihu.svg' },
    { id: 'd6', group: 'daily', name: 'Gmail', url: 'https://mail.google.com', icon: 'google-gmail-2020.svg' },
    { id: 'd7', group: 'daily', name: 'Notion', url: 'https://www.notion.so', icon: 'notion.svg' },
    { id: 'd8', group: 'daily', name: 'Outlook', url: 'https://outlook.live.com/', icon: 'outlook.svg' },
    { id: 'd9', group: 'daily', name: '抽学号', url: 'https://ethereal.de5.net/', icon: 'random-picker.svg' },
    { id: 'd10', group: 'daily', name: 'Cloudflare', url: 'https://www.cloudflare.com/', icon: 'cloudflare.svg' },
    { id: 'd11', group: 'daily', name: '我的日历', url: 'https://tiana-thscsinka5et.pages.dev/', icon: 'tiana-calendar.svg' },
    { id: 'w1', group: 'work', name: 'Gmail', url: 'https://mail.google.com', icon: 'google-gmail-2020.svg' },
    { id: 'w2', group: 'work', name: 'Notion', url: 'https://www.notion.so', icon: 'notion.svg' },
    { id: 'w3', group: 'work', name: 'Figma', url: 'https://www.figma.com', icon: 'figma.svg' },
    { id: 'w4', group: 'work', name: 'Drive', url: 'https://drive.google.com', icon: 'google-drive.svg' },
    { id: 'w5', group: 'work', name: 'Slack', url: 'https://slack.com', icon: 'slack-icon.svg' },
    { id: 'w6', group: 'work', name: 'Cloudflare', url: 'https://www.cloudflare.com/', icon: 'cloudflare.svg' },
    { id: 's1', group: 'study', name: 'Wikipedia', url: 'https://www.wikipedia.org', icon: 'wikipedia.svg' },
    { id: 's2', group: 'study', name: 'MDN', url: 'https://developer.mozilla.org', icon: 'mdnwebdocs.svg' },
    { id: 's3', group: 'study', name: 'Coursera', url: 'https://www.coursera.org', icon: 'coursera.svg' },
    { id: 's4', group: 'study', name: 'Stack Overflow', url: 'https://stackoverflow.com', icon: 'stackoverflow-icon.svg' },
    { id: 'f1', group: 'fun', name: '哔哩哔哩', url: 'https://www.bilibili.com', icon: 'bilibili.svg' },
    { id: 'f2', group: 'fun', name: 'YouTube', url: 'https://www.youtube.com', icon: 'youtube-icon.svg' },
    { id: 'f3', group: 'fun', name: 'Spotify', url: 'https://open.spotify.com', icon: 'spotify-icon.svg' },
    { id: 'f4', group: 'fun', name: 'Netflix', url: 'https://www.netflix.com', icon: 'netflix-icon.svg' },
    { id: 'f5', group: 'fun', name: 'Reddit', url: 'https://www.reddit.com', icon: 'reddit-icon.svg' },
  ],
};

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const saved = JSON.parse(raw);
    return { ...DEFAULT_STATE, ...saved };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage 不可用时静默 */
  }
}

export function allEngines(state) {
  return [...ENGINES, ...(state.engines || [])];
}

export function groupDisplayName(group, lang) {
  if (group.name) return group.name;
  const dict = {
    group_daily: { zh: '常用', en: 'Daily' },
    group_work: { zh: '工作', en: 'Work' },
    group_study: { zh: '学习', en: 'Study' },
    group_fun: { zh: '娱乐', en: 'Fun' },
  };
  const entry = dict[group.nameKey];
  return entry ? entry[lang] || entry.zh : group.nameKey || '';
}

// 把用户输入规范为 http(s) 网址；非法返回 null。
export function webAddress(input) {
  if (!input || /[\r\n\t\\]/.test(input)) return null;
  const absolute = /^https?:\/\//i.test(input);
  if (!absolute && /^[a-z][\w+.-]*:/i.test(input) && !/^[\w.-]+:\d+(?:[/?#]|$)/.test(input)) return null;
  try {
    const url = new URL(absolute ? input : 'https://' + input);
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password) return null;
    return url;
  } catch {
    return null;
  }
}

export function iconForUrl(url) {
  let host = '';
  try { host = new URL(url).hostname; } catch { return null; }
  const brand = Object.keys(BRAND_ICONS).find((d) => host === d || host.endsWith('.' + d));
  return brand ? BRAND_ICONS[brand] + '.svg' : null;
}

export function uid() {
  return (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + Math.random().toString(16).slice(2);
}
