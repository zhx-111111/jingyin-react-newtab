// 内联 SVG 天气图标（currentColor，描边风格），替代 emoji。
const CLOUD =
  'M7 18.5h10.5a3.5 3.5 0 0 0 .6-6.96A5 5 0 0 0 8.4 10.4 3.3 3.3 0 0 0 7 18.5Z';

const RAYS =
  'M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5 5l1.6 1.6M17.4 17.4 19 19M5 19l1.6-1.6M17.4 6.6 19 5';

const PATHS = {
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d={RAYS} />
    </>
  ),
  'sun-cloud': (
    <>
      <circle cx="8" cy="7.5" r="2.6" />
      <path d="M8 2.8v1.4M3.6 7.5H2.2M4.9 4.4 3.9 3.4M11.1 4.4l1-1" />
      <path d="M9.5 19h8a3.2 3.2 0 0 0 .55-6.36A4.6 4.6 0 0 0 10.6 11.4 3 3 0 0 0 9.5 19Z" />
    </>
  ),
  'partly-cloudy': (
    <>
      <circle cx="15.5" cy="7" r="2.4" />
      <path d="M15.5 2.6v1.3M19.2 7h-1.3M12.6 4.2l.9.9" />
      <path d="M7 18.5h10.5a3.5 3.5 0 0 0 .6-6.96A5 5 0 0 0 8.4 10.4 3.3 3.3 0 0 0 7 18.5Z" />
    </>
  ),
  moon: (
    <>
      <path d="M20 14.6A8 8 0 1 1 9.4 4.2 6.4 6.4 0 0 0 20 14.6Z" />
      <path d="M17.3 5.2l.55 1.35 1.35.55-1.35.55-.55 1.35-.55-1.35-1.35-.55 1.35-.55Z" />
      <circle cx="18.7" cy="3.5" r="0.7" fill="currentColor" stroke="none" />
    </>
  ),
  'moon-cloud': (
    <>
      <path d="M15.6 8.4A4.2 4.2 0 1 1 9.8 4.8 3.4 3.4 0 0 0 15.6 8.4Z" />
      <path d="M17.6 4.6l.4 1 1 .4-1 .4-.4 1-.4-1-1-.4 1-.4Z" />
      <path d="M8.5 19h8a3.2 3.2 0 0 0 .55-6.36A4.6 4.6 0 0 0 9.6 11.4 3 3 0 0 0 8.5 19Z" />
    </>
  ),
  cloud: <path d={CLOUD} />,
  fog: (
    <>
      <path d="M7 15.5h10.5a3.5 3.5 0 0 0 .6-6.96A5 5 0 0 0 8.4 7.4 3.3 3.3 0 0 0 7 15.5Z" />
      <path d="M5 18.5h14M7 21.5h10" />
    </>
  ),
  drizzle: (
    <>
      <path d={CLOUD} />
      <path d="M9.5 19.5l-1 2.4M13.5 19.5l-1 2.4" />
    </>
  ),
  rain: (
    <>
      <path d={CLOUD} />
      <path d="M8.5 19.5l-1 2.6M12.5 19.5l-1 2.6M16.5 19.5l-1 2.6" />
    </>
  ),
  snow: (
    <>
      <path d={CLOUD} />
      <g fill="currentColor" stroke="none">
        <circle cx="9" cy="21" r="1" />
        <circle cx="13" cy="21.5" r="1" />
        <circle cx="17" cy="21" r="1" />
      </g>
    </>
  ),
  storm: (
    <>
      <path d={CLOUD} />
      <path d="M13.5 15.5 10.5 20h3l-2.5 4.5" />
    </>
  ),
};

export default function WeatherIcon({ icon, className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PATHS[icon] || PATHS.cloud}
    </svg>
  );
}
