import { useEffect, useRef, useState } from 'react';
import { HELLO_PATH } from '../lib/hello.js';

const SVGNS = 'http://www.w3.org/2000/svg';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function greetingPath(d, cls) {
  const p = document.createElementNS(SVGNS, 'path');
  p.setAttribute('d', d);
  p.setAttribute('class', `gz-path ${cls}`);
  return p;
}

/**
 * 开屏 hello 逐笔书写 + 液态玻璃折射舞台。
 * 写完后回调 onDone，由常驻问候胶囊淡入承接；舞台缩小淡出。
 */
export default function GreetingStage({ wallpaper, onDone }) {
  const stageRef = useRef(null);
  const [phase, setPhase] = useState('playing');
  const doneRef = useRef(false);
  const timersRef = useRef([]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      onDone && onDone();
    };

    if (reduced || !HELLO_PATH) {
      finish();
      setPhase('hidden');
      return;
    }

    let cancelled = false;
    const timers = timersRef.current;

    const later = (fn, ms) => {
      const id = setTimeout(() => { if (!cancelled) fn(); }, ms);
      timers.push(id);
    };

    (async () => {
      const svg = document.createElementNS(SVGNS, 'svg');
      svg.setAttribute('class', 'gz-word');
      svg.setAttribute('viewBox', '150 180 700 570');

      const defs = document.createElementNS(SVGNS, 'defs');
      const mask = document.createElementNS(SVGNS, 'mask');
      mask.setAttribute('id', 'gz-glass-mask');
      mask.setAttribute('maskUnits', 'userSpaceOnUse');
      mask.setAttribute('x', '150'); mask.setAttribute('y', '180');
      mask.setAttribute('width', '700'); mask.setAttribute('height', '570');
      mask.append(greetingPath(HELLO_PATH, 'gz-maskpath'));
      defs.append(mask);

      const rim = greetingPath(HELLO_PATH, 'gz-rim');

      const refract = document.createElementNS(SVGNS, 'filter');
      refract.setAttribute('id', 'gz-refract');
      refract.innerHTML =
        '<feGaussianBlur stdDeviation="2.5" result="b"/>' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="7" result="n"/>' +
        '<feDisplacementMap in="b" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
        '<feColorMatrix in="d" type="saturate" values="1.6" result="s"/>' +
        '<feComponentTransfer in="s">' +
        '<feFuncR type="linear" slope="1.16" intercept="0.02"/>' +
        '<feFuncG type="linear" slope="1.16" intercept="0.02"/>' +
        '<feFuncB type="linear" slope="1.16" intercept="0.02"/>' +
        '</feComponentTransfer>';
      defs.append(refract);

      const glassGroup = document.createElementNS(SVGNS, 'g');
      glassGroup.setAttribute('mask', 'url(#gz-glass-mask)');
      const tint = greetingPath(HELLO_PATH, 'gz-tint');

      svg.append(defs, rim, glassGroup, tint);
      stage.append(svg);

      await sleep(30);
      if (cancelled) return;

      // 对齐壁纸副本（cover 规则）作为折射体
      if (wallpaper) {
        const img = new Image();
        const dims = await new Promise((resolve) => {
          img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
          img.onerror = () => resolve(null);
          img.src = wallpaper;
        });
        if (cancelled) return;
        if (dims && dims.w && dims.h) {
          const iw = dims.w, ih = dims.h;
          const vw = innerWidth, vh = innerHeight;
          const k = Math.max(vw / iw, vh / ih);
          const ox = (vw - iw * k) / 2, oy = (vh - ih * k) / 2;
          const r = svg.getBoundingClientRect();
          const s = r.width / 700;
          const align = document.createElementNS(SVGNS, 'g');
          align.setAttribute('transform', `translate(${150 - r.left / s} ${180 - r.top / s}) scale(${1 / s})`);
          const back = document.createElementNS(SVGNS, 'image');
          back.setAttribute('href', wallpaper);
          back.setAttribute('x', ox); back.setAttribute('y', oy);
          back.setAttribute('width', iw * k); back.setAttribute('height', ih * k);
          back.setAttribute('preserveAspectRatio', 'none');
          back.setAttribute('filter', 'url(#gz-refract)');
          align.append(back);
          glassGroup.append(align);
        }
      }

      const layers = [mask.firstChild, rim, tint];
      await sleep(30);
      if (cancelled) return;

      const len = rim.getTotalLength();
      layers.forEach((el) => {
        el.style.transition = 'none';
        el.style.strokeDasharray = len;
        el.style.strokeDashoffset = len;
      });
      svg.getBoundingClientRect();

      stage.classList.add('playing');
      await sleep(150);
      if (cancelled) return;

      const DRAW_MS = 5200;
      requestAnimationFrame(() => {
        layers.forEach((el) => {
          el.style.transition = '';
          el.style.strokeDashoffset = 0;
        });
      });
      await sleep(DRAW_MS);
      if (cancelled) return;

      await sleep(700);
      if (cancelled) return;
      finish();
      setPhase('settled');
      await sleep(650);
      if (cancelled) return;
      setPhase('hidden');
      stage.replaceChildren();
    })();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      stage.replaceChildren();
    };
  }, [wallpaper, onDone]);

  return <div ref={stageRef} className={`greeting-stage phase-${phase}`} aria-hidden="true" />;
}
