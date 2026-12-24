// 轻量 ICS/.ics 解析：提取 VEVENT 的 SUMMARY / DTSTART / DTEND / LOCATION / STATUS。
// v1 不展开 RRULE 重复事件；仅返回非取消、尚未结束的近期日程。

function parseIcsDate(value) {
  if (!value) return null;
  const v = value.replace(/^;/, '');
  const isDate = /^\d{8}$/.test(v);
  if (isDate) {
    const y = +v.slice(0, 4), m = +v.slice(4, 6) - 1, d = +v.slice(6, 8);
    return { date: new Date(y, m, d), allDay: true };
  }
  const y = +v.slice(0, 4), m = +v.slice(4, 6) - 1, d = +v.slice(6, 8);
  const hh = +(v.slice(9, 11) || 0), mm = +(v.slice(11, 13) || 0), ss = +(v.slice(13, 15) || 0);
  const utc = v.endsWith('Z');
  const date = utc
    ? new Date(Date.UTC(y, m, d, hh, mm, ss))
    : new Date(y, m, d, hh, mm, ss);
  return { date, allDay: false };
}

function getProp(line) {
  const sep = line.indexOf(':');
  if (sep < 0) return null;
  const keyPart = line.slice(0, sep);
  const value = line.slice(sep + 1);
  const key = keyPart.split(';')[0].toUpperCase();
  const params = {};
  keyPart.split(';').slice(1).forEach((p) => {
    const [k, val] = p.split('=');
    params[k] = val;
  });
  return { key, value, params };
}

function unfold(lines) {
  const out = [];
  for (const line of lines) {
    if (/^[ \t]/.test(line) && out.length) {
      out[out.length - 1] += line.trim();
    } else {
      out.push(line);
    }
  }
  return out;
}

export function parseIcs(text) {
  const lines = unfold(text.split(/\r\n|\r|\n/));
  const events = [];
  let inEvent = false;
  let ev = null;

  for (const line of lines) {
    const p = getProp(line);
    if (!p) continue;
    if (p.key === 'BEGIN' && p.value === 'VEVENT') {
      inEvent = true; ev = { props: {} }; continue;
    }
    if (p.key === 'END' && p.value === 'VEVENT') {
      inEvent = false;
      if (ev) events.push(ev);
      ev = null; continue;
    }
    if (inEvent && ev) {
      ev.props[p.key] = p.value;
    }
  }

  const now = Date.now();
  return events
    .map(({ props }) => {
      const status = (props.STATUS || '').toUpperCase();
      if (status === 'CANCELLED') return null;
      const start = parseIcsDate(props.DTSTART);
      const end = parseIcsDate(props.DTEND);
      if (!start) return null;
      const startDate = start.date;
      let endDate = end ? end.date : null;
      if (start.allDay && !endDate) {
        endDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + 1);
      }
      return {
        uid: props.UID || props.SUMMARY + startDate.toISOString(),
        summary: (props.SUMMARY || '').replace(/\\,/g, ',').trim(),
        location: (props.LOCATION || '').replace(/\\,/g, ',').trim(),
        description: (props.DESCRIPTION || '').trim(),
        start: startDate.toISOString(),
        end: endDate ? endDate.toISOString() : null,
        allDay: start.allDay,
      };
    })
    .filter(Boolean)
    .filter((ev) => (ev.end ? new Date(ev.end).getTime() : new Date(ev.start).getTime()) >= now - 3600_000)
    .sort((a, b) => new Date(a.start) - new Date(b.start));
}

export async function fetchCalendarEvents(url, limit = 8) {
  if (!url || !url.trim()) return [];
  const res = await fetch(url.trim(), { cache: 'no-store' });
  if (!res.ok) throw new Error('calendar fetch failed: ' + res.status);
  const text = await res.text();
  return parseIcs(text).slice(0, limit);
}
