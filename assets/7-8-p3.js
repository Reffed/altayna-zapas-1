window.ALT_MODE = 'both';
/* п.3 «Сайт.docx» — дневная пасхалка: клик по дневному небу (событие alt:daysky из fx.js 7.8).
   window.ALT_MODE: 'bird' — вдалеке пролетает птица-кратка из логотипа; 'glare' — солнечный блик;
   'both' — блик, а каждый третий клик — птица. Никаких подсказок посетителю. */
(() => {
  const MODE = window.ALT_MODE || 'bird';
  const BIRD = 'M189 6 Q196 4.5 202.3 13 Q208.6 4.5 215.6 6';   // та же кратка, что в логотипе
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let clicks = 0, birds = 0;

  function bird(x, y) {
    if (birds >= 2) return; birds++;
    const W = innerWidth, fromRight = x < W / 2;            // летит с дальней от клика стороны через место клика
    const el = document.createElement('div'); el.className = 'p3-bird'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<svg viewBox="185 0 35 18" xmlns="http://www.w3.org/2000/svg"><path d="${BIRD}"/></svg>`;
    el.style.setProperty('--fl', (1.9 + Math.random() * .6).toFixed(2) + 's');
    document.body.appendChild(el);
    const x0 = fromRight ? W + 60 : -60, x1 = fromRight ? -60 : W + 60;
    const yy = Math.max(70, y + (Math.random() - .5) * 60), N = 24, frames = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, s = 1 - .35 * t;                       // чуть уменьшается — улетает вдаль
      frames.push({ transform: `translate(${x0 + (x1 - x0) * t}px, ${yy - 70 * t + Math.sin(t * Math.PI * 3) * 10}px) scale(${s})`,
                    opacity: t < .06 ? t / .06 : t > .92 ? (1 - t) / .08 : 1 });
    }
    el.animate(frames, { duration: still ? 2600 : 6200 + Math.random() * 1200, easing: 'linear' }).onfinish = () => { el.remove(); birds--; };
  }

  function glare(x, y) {
    const g = document.createElement('div'); g.className = 'p3-glare'; g.setAttribute('aria-hidden', 'true');
    g.style.left = x + 'px'; g.style.top = y + 'px';
    g.innerHTML = '<i class="core"></i><i class="rays"></i>';
    document.body.appendChild(g);
    g.animate([{ transform: 'translate(-50%,-50%) scale(.35)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .25 },
      { transform: 'translate(-50%,-50%) scale(1.15)', opacity: 0 }], { duration: 1300, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => g.remove();
    // «зайчики» объектива — на линии от блика через центр экрана
    const cx = innerWidth / 2, cy = innerHeight / 2;
    [[.55, 46, 'rgba(255,214,140,.22)'], [1.25, 78, 'rgba(170,230,210,.14)'], [1.7, 26, 'rgba(210,190,255,.2)']].forEach(([k, d, c], i) => {
      const o = document.createElement('div'); o.className = 'p3-ghost'; o.setAttribute('aria-hidden', 'true');
      o.style.cssText = `left:${x + (cx - x) * k}px;top:${y + (cy - y) * k}px;width:${d}px;height:${d}px;--c:${c}`;
      document.body.appendChild(o);
      o.animate([{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 0 }], { duration: 1200, delay: 60 * i, easing: 'ease-out', fill: 'backwards' }).onfinish = () => o.remove();
    });
  }

  document.addEventListener('alt:daysky', e => {
    const { x, y } = e.detail; clicks++;
    if (MODE === 'bird') bird(x, y);
    else if (MODE === 'glare') glare(x, y);
    else if (clicks % 3 === 0) bird(x, y); else glare(x, y);
  });
})();
