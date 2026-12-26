import { formatTime, formatDate } from '../lib/time.js';
import { clockFontStack } from '../state.js';

export default function Clock({ now, state, lang }) {
  const time = state.clock ? formatTime(now, { hour24: state.hour24, seconds: state.seconds }) : '';
  const font = state.clockFont || 'rounded';
  const outline = font === 'outline';
  const plain = !!state.textColor;
  const color = state.textColor || undefined;

  return (
    <div className={`clock-block${state.surfaceStyle === 'solid' ? ' is-solid' : ''}`}>
      {state.date && (
        <div className="clock-date" style={color ? { color } : undefined}>
          {formatDate(now, lang)}
        </div>
      )}
      {state.clock && (
        <div
          className={`clock-time${plain ? ' plain' : ''}${outline ? ' outline' : ''}`}
          style={{ fontFamily: clockFontStack(font), ...(color ? { color } : undefined) }}
        >
          {time}
        </div>
      )}
    </div>
  );
}
