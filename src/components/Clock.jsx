import { formatTime, formatDate } from '../lib/time.js';
import { clockFontStack } from '../state.js';
import { GlassCard } from './liquid-glass/glass-card';

// 关闭玻璃卡片边缘描边/轮廓线，避免时钟外围出现矩形细线框
const RIM_OFF = {
  borderAlpha: 0,
  outlineAlpha: 0,
  dark: { borderAlpha: 0, outlineAlpha: 0 },
};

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
        <GlassCard
          className="clock-card"
          surface="liquid"
          tint={glassTint}
          blur={glassBlur}
          optics={RIM_OFF}
        >
          <div
            className={`clock-time${plain ? ' plain' : ''}${outline ? ' outline' : ''}`}
            style={{ fontFamily: clockFontStack(font), ...(color ? { color } : undefined) }}
          >
            {time}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
