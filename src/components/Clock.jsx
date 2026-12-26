import { formatTime, formatDate } from '../lib/time.js';
import { GlassCard } from './liquid-glass/glass-card';

// 字号四档：时钟数字 / 日期胶囊
const SIZE_STEPS = [
  { time: 'clamp(44px, 6vw, 68px)', date: '14px' },
  { time: 'clamp(64px, 9vw, 108px)', date: '17px' },
  { time: 'clamp(78px, 11vw, 128px)', date: '19px' },
  { time: 'clamp(92px, 13vw, 150px)', date: '21px' },
];

export default function Clock({ now, state, lang }) {
  const time = state.clock ? formatTime(now, { hour24: state.hour24, seconds: state.seconds }) : '';
  const stepIdx = Math.min(Math.max(state.clockSize || 2, 1), 4) - 1;
  const step = SIZE_STEPS[stepIdx];
  const solid = state.surfaceStyle === 'solid';
  const plain = !!state.textColor;
  const color = state.textColor || undefined;

  return (
    <div className={`clock-block${solid ? ' is-solid' : ''}`}>
      {state.date && (
        <GlassCard className="clock-date-pill" tint={0.25} style={{ ...(color ? { color } : undefined), '--clock-date-size': step.date }}>
          <span className="clock-date">{formatDate(now, lang)}</span>
        </GlassCard>
      )}
      {state.clock && (
        <GlassCard className={`clock-card${solid ? ' solid' : ''}`} tint={0.25} style={color ? { color } : undefined}>
          <div className={`clock-time${plain ? ' plain' : ''}`} style={{ '--clock-time-size': step.time }}>{time}</div>
        </GlassCard>
      )}
    </div>
  );
}
