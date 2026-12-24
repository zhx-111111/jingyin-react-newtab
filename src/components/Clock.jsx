import { formatTime, formatDate } from '../lib/time.js';

export default function Clock({ now, state, lang }) {
  const time = state.clock ? formatTime(now, { hour24: state.hour24, seconds: state.seconds }) : '';
  return (
    <div className="clock-block">
      {state.clock && <div className="clock-time">{time}</div>}
      {state.date && <div className="clock-date">{formatDate(now, lang)}</div>}
    </div>
  );
}
