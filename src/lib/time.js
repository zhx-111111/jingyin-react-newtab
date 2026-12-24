const WEEKDAYS_ZH = ['日', '一', '二', '三', '四', '五', '六'];
const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatTime(now, { hour24 = true, seconds = false } = {}) {
  let h = now.getHours();
  if (!hour24) h = h % 12 || 12;
  const pad = (n) => String(n).padStart(2, '0');
  const base = pad(h) + ':' + pad(now.getMinutes());
  if (seconds) return base + ':' + pad(now.getSeconds());
  return base;
}

export function formatDate(now, lang) {
  const day = now.getDate();
  if (lang === 'en') {
    return WEEKDAYS_EN[now.getDay()] + ', ' + MONTHS_EN[now.getMonth()] + ' ' + day;
  }
  return (now.getMonth() + 1) + '月' + day + '日 星期' + WEEKDAYS_ZH[now.getDay()];
}

// 日程卡片里的时间格式化：全天 / HH:MM / 相对今天
export function formatEventTime(ev, lang) {
  const start = new Date(ev.start);
  const end = ev.end ? new Date(ev.end) : null;
  const pad = (n) => String(n).padStart(2, '0');
  const hm = pad(start.getHours()) + ':' + pad(start.getMinutes());
  const today = new Date();
  const sameDay = start.toDateString() === today.toDateString();
  const dateLabel = lang === 'en'
    ? MONTHS_EN[start.getMonth()] + ' ' + start.getDate()
    : (start.getMonth() + 1) + '月' + start.getDate() + '日';
  if (ev.allDay) return sameDay ? (lang === 'en' ? 'All day' : '全天') : dateLabel;
  if (end) {
    const eh = pad(end.getHours()) + ':' + pad(end.getMinutes());
    return dateLabel + ' · ' + hm + '–' + eh;
  }
  return dateLabel + ' · ' + hm;
}
