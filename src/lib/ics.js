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

const WD = { MO: 0, TU: 1, WE: 2, TH: 3, FR: 4, SA: 5, SU: 6 };

function parseRRule(rule) {
  const out = {};
  rule.split(';').forEach((pair) => {
    const [k, v] = pair.split('=');
    if (!k) return;
    out[k.toUpperCase()] = v;
  });
  return out;
}

// 计算某月第 n 个星期几（n 为正表示从月初，负表示从月末）；返回 Date（本地零点）。
function nthWeekday(year, month, n, weekday) {
  if (n > 0) {
    const first = new Date(year, month - 1, 1);
    const offset = (weekday - first.getDay() + 7) % 7 + (n - 1) * 7;
    return new Date(year, month - 1, 1 + offset);
  }
  const last = new Date(year, month, 0); // 该月最后一天
  const back = (last.getDay() - weekday + 7) % 7;
  const day = last.getDate() - back + (n + 1) * 7;
  return new Date(year, month - 1, day);
}

// 展开重复规则；当前仅支持 FREQ=YEARLY（含 BYMONTH / BYDAY 第几个星期几 / COUNT / UNTIL）。
function expandOccurrences(start, rrule, now) {
  const base = start.date;
  if (!rrule) return [base];
  const rule = parseRRule(rrule);
  if (rule.FREQ !== 'YEARLY') return [base];

  const count = rule.COUNT ? Number(rule.COUNT) : null;
  const until = rule.UNTIL ? parseIcsDate(rule.UNTIL)?.date : null;
  const byMonth = rule.BYMONTH ? rule.BYMONTH.split(',').map(Number) : null;
  const byDay = rule.BYDAY ? rule.BYDAY.split(',') : null;

  const startYear = base.getFullYear();
  let maxYear = until ? until.getFullYear() : startYear + 1;
  if (count) maxYear = startYear + count - 1;

  const occ = [];
  let emitted = 0;
  for (let y = startYear; y <= maxYear; y++) {
    const month = byMonth ? byMonth[0] : base.getMonth() + 1;
    let dayDate;
    if (byDay && byDay.length) {
      const [, nStr, wdStr] = byDay[0].match(/^(-?\d+)([A-Z]{2})$/) || [];
      const n = Number(nStr);
      const wd = WD[wdStr];
      if (wd == null) { dayDate = base; }
      else dayDate = nthWeekday(y, month, n, wd);
    } else {
      dayDate = new Date(y, month - 1, base.getDate());
    }
    // 保留原始时分
    const d = new Date(dayDate);
    d.setHours(base.getHours(), base.getMinutes(), base.getSeconds(), 0);
    if (until && d > until) break;
    if (d.getTime() >= now - 3600_000) {
      occ.push(d);
      emitted += 1;
      if (count && emitted >= count) break;
    } else if (count && y === startYear) {
      // COUNT 从首次出现起算；跳过过去的首次出现时仍计入额度
      emitted += 1;
    }
  }
  return occ.length ? occ : [base];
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
  const out = [];
  for (const { props } of events) {
    const status = (props.STATUS || '').toUpperCase();
    if (status === 'CANCELLED') continue;
    const start = parseIcsDate(props.DTSTART);
    const end = parseIcsDate(props.DTEND);
    if (!start) continue;
    const summary = (props.SUMMARY || '').replace(/\\,/g, ',').trim();
    const location = (props.LOCATION || '').replace(/\\,/g, ',').trim();
    const description = (props.DESCRIPTION || '').trim();
    const baseUid = props.UID || props.SUMMARY;
    const durationMs = end ? end.date.getTime() - start.date.getTime() : 0;

    const occurrences = expandOccurrences(start, props.RRULE, now);
    for (const d of occurrences) {
      let endDate = null;
      if (end) endDate = new Date(d.getTime() + durationMs);
      else if (start.allDay) endDate = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
      out.push({
        uid: baseUid + '@' + d.toISOString(),
        summary,
        location,
        description,
        start: d.toISOString(),
        end: endDate ? endDate.toISOString() : null,
        allDay: start.allDay,
      });
    }
  }

  return out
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
