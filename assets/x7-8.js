/* 7.8 «Правки» — рабочая версия под документ «Сайт.docx».
   п.1 Интро (версия В): на чёрном рисуется белый логотип → фон светлеет и становится туманом →
   птичка-кратка над «Й» срывается и летит на зрителя, увеличиваясь, а туман рассеивается → панорама.
   Один раз за визит (sessionStorage), только главная; ?intro — показать снова. ~4,5 с; клик/прокрутка/клавиша — быстрее */
(() => {
  const html = document.documentElement;
  if (!html.classList.contains('intro')) return;

  // логотип «Алтайна», перерисован в вектор по картинке с лендинга (viewBox 319×132, линии 5.4)
  const LETTERS = [
    'M2 130 L30 2.5 L58 130', 'M10.5 96.5 L23 86.5 L30 96 L37 87.5 L51 100.5',   // А с горами
    'M59.5 90 L72 22.5 L91 130',                                                // Л
    'M95 5 H131', 'M112.6 5 V130',                                              // Т
    'M137 130 L151.5 2.5 L166 130', 'M143 99 L161 86',                          // А
    'M191.6 23.5 V130', 'M211.6 23.5 V130', 'M192 125 L211 111',                // И
    'M241.6 2.5 V130', 'M261.1 2.5 V130', 'M241.6 23 H261.1',                   // Н
    'M287 130 L301.5 2.5 L316 130', 'M292 99 L310 86',                          // А
  ];
  const BIRD = 'M189 6 Q196 4.5 202.3 13 Q208.6 4.5 215.6 6';   // кратка-птичка над «Й»
  const BB = [185, 0, 35, 18];                                    // рамка птички в координатах логотипа
  const FOG = [ // картинка, где лежит, куда уходит, размытие, «дыхание»
    [0, '-60vw', '-40vh', '-80vw', '-30vh', 8, 11], [1, '-10vw', '-60vh', '20vw', '-80vh', 6, 9],
    [2, '-40vw', '-20vh', '90vw', '10vh', 10, 13], [0, '-70vw', '-10vh', '-100vw', '40vh', 5, 8],
    [1, '-30vw', '-50vh', '-20vw', '90vh', 7, 12], [2, '-50vw', '-35vh', '70vw', '-50vh', 12, 10],
    [0, '-20vw', '-30vh', '80vw', '70vh', 9, 14],
  ];
  let done = false, flying = false, timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const SVGNS = 'viewBox="0 0 319 132" xmlns="http://www.w3.org/2000/svg"';

  function build() {
    const f = document.createElement('div'); f.className = 'x78'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = '<div class="x78-mist"></div><div class="x78-dark"></div>' + FOG.map(([im, x, y, dx, dy, bl, t]) =>
      `<b class="x78-f" style="--x:${x};--y:${y};--o:${(.5 + Math.random() * .3).toFixed(2)};--dx:${dx};--dy:${dy};--bl:${bl}px;--t:${t}s"><i style="background-image:url(img/fog${im}.webp)"></i></b>`).join('') +
      `<svg class="x78-logo" ${SVGNS}>` +
      LETTERS.map((d, i) => `<path d="${d}" pathLength="1" style="transition-delay:${(i * .06).toFixed(2)}s"/>`).join('') +
      `<path class="bird" d="${BIRD}"/></svg>` +
      `<div class="x78-bird"><svg viewBox="${BB.join(' ')}" xmlns="http://www.w3.org/2000/svg"><path d="${BIRD}"/></svg></div>` +
      '<button class="x78-skip" type="button">Пропустить ›</button>';
    document.body.appendChild(f);
    html.classList.add('x78-ready');
    return f;
  }

  // птичка летит на зрителя: плавно растёт до размера экрана и уходит вверх «над головой»
  function fly(f, ms) {
    if (flying) return; flying = true;
    const logo = f.querySelector('.x78-logo').getBoundingClientRect(), el = f.querySelector('.x78-bird');
    const k = logo.width / 319, W = el.getBoundingClientRect().width || innerWidth;
    const s0 = BB[2] * k / W;
    const dx = logo.left + (BB[0] + BB[2] / 2) * k - innerWidth / 2;
    const dy = logo.top + (BB[1] + BB[3] / 2) * k - innerHeight / 2;
    const ty = -innerHeight * .32, N = 28, frames = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, s = Math.pow(s0, 1 - Math.pow(t, 1.25)), m = Math.pow(t, .8);   // ровное «наплывание» (рост в одинаковое число раз за равное время)
      frames.push({ transform: `translate(${dx * (1 - m)}px, ${dy + (ty - dy) * m}px) scale(${s})`,
                    opacity: t < .55 ? 1 : Math.max(0, (.9 - t) / .35) });
    }
    el.style.opacity = 1;
    el.animate(frames, { duration: ms, easing: 'cubic-bezier(.35,0,.75,1)', fill: 'forwards' });
    f.classList.add('fly');
  }

  function finish(f, fast) {
    if (done) return; done = true; timers.forEach(clearTimeout);
    try { sessionStorage.setItem('alt78_intro', '1'); } catch (e) {}
    f.classList.add('s1', 's1b', 's2');
    fly(f, fast ? 1200 : 2200);
    setTimeout(() => f.classList.add('go'), fast ? 100 : 450);              // туман расходится вслед за птицей
    setTimeout(() => html.classList.remove('intro'), fast ? 250 : 800);     // первый экран проявляется
    setTimeout(() => f.remove(), fast ? 2800 : 3800);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const f = build();
    requestAnimationFrame(() => requestAnimationFrame(() => f.classList.add('s1')));   // линии логотипа рисуются
    at(1250, () => f.classList.add('s1b'));   // появляется птичка над «Й»
    at(1700, () => f.classList.add('s2'));    // чёрный фон светлеет → туман
    at(2700, () => finish(f));                // птичка летит на нас, туман рассеивается (всего ~5 с)
    const skip = () => finish(f, true);
    f.addEventListener('click', skip);
    addEventListener('keydown', skip, { once: true });
    addEventListener('wheel', skip, { once: true, passive: true });
    addEventListener('touchmove', skip, { once: true, passive: true });
  });
})();
