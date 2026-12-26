import { formatTime, formatDate } from '../lib/time.js';
import { clockFontStack } from '../state.js';

export default function Clock({ now, state, lang }) {
  const time = state.clock ? formatTime(now, { hour24: state.hour24, seconds: state.seconds }) : '';
  const font = state.clockFont || 'rounded';
  const outline = font === 'outline';
  const plain = !!state.textColor;
  const color = state.textColor || undefined;
  const glassTint = state.glassTint ?? 0.35;
  const glassBlur = state.glassBlur ?? 3;

  return (
    <div className="clock-block">
      {state.date && (
        <div className="clock-date" style={color ? { color } : undefined}>
          {formatDate(now, lang)}
        </div>
      )}
      {state.clock && (
        <div
          className={`clock-time${plain ? ' plain' : ''}${outline ? ' outline' : ''}`}
          style={{
            fontFamily: clockFontStack(font),
            '--clock-tint': glassTint,
            '--clock-blur': glassBlur,
            ...(color ? { color } : undefined),
          }}
        >
          {time}
        </div>
      )}
    </div>
  );
}
