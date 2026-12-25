const KEY = 'jingyin-react-state-v1';

export const WALLPAPERS = ['dusk', 'lake', 'mist', 'stars', 'valley', 'teal'];

export const ENGINES = [
  { id: 'google', name: 'Google', icon: 'google-icon.svg', url: 'https://www.google.com/search?q=%s' },
  { id: 'bing', name: 'Bing', icon: 'bing.svg', url: 'https://www.bing.com/search?q=%s' },
  { id: 'baidu', name: '百度', icon: 'baidu.svg', url: 'https://www.baidu.com/s?wd=%s' },
  { id: 'duck', name: 'DuckDuckGo', icon: 'duckduckgo.svg', url: 'https://duckduckgo.com/?q=%s' },
];

export const DEFAULT_STATE = {
  lang: 'zh',
  theme: 'auto',
  clock: true,
  date: true,
  hour24: true,
  seconds: false,
  weather: true,
  shortcuts: true,
  newTab: false,
  greetingText: '',
  weatherCity: '',
  wallpaper: 'dusk',
  dim: 8,
  engine: 'baidu',
  group: 'daily',
  calendarUrl: '',
  calTextColor: '',
  weatherLat: null,
  weatherLon: null,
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
    { id: 'w1', group: 'work', name: 'Gmail', url: 'https://mail.google.com', icon: 'google-gmail-2020.svg' },
    { id: 'w2', group: 'work', name: 'Notion', url: 'https://www.notion.so', icon: 'notion.svg' },
    { id: 'w3', group: 'work', name: 'Figma', url: 'https://www.figma.com', icon: 'figma.svg' },
    { id: 'w4', group: 'work', name: 'Drive', url: 'https://drive.google.com', icon: 'google-drive.svg' },
    { id: 'w5', group: 'work', name: 'Slack', url: 'https://slack.com', icon: 'slack-icon.svg' },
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
