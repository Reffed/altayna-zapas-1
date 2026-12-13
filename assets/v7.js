/* Вариант 7 «День и ночь»: тема по времени на Алтае (UTC+7) + ручной переключатель */
(() => {
  const Q = new URLSearchParams(location.search), html = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || Q.has('shot');
  const altaiNow = () => { const d = new Date(Date.now() + 7 * 3600e3); return [d.getUTCHours(), d.getUTCMinutes()]; };
  const isDay = () => html.classList.contains('day');
  let btn;
  const label = () => { if (btn) btn.innerHTML = isDay() ? '<span class="ic">☾</span><span class="lbl">Ночь</span>' : '<span class="ic">☀</span><span class="lbl">День</span>'; };
  const apply = m => { html.classList.toggle('day', m === 'day'); html.classList.toggle('night', m !== 'day'); try { sessionStorage.setItem('alt7_mode', m); } catch (e) {} label(); };

  function switchTo(m) {
    if (!document.startViewTransition || still) return apply(m);
    const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => apply(m));
    vt.ready.then(() => html.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
      { duration: 900, easing: 'cubic-bezier(.6,0,.3,1)', pseudoElement: '::view-transition-new(root)' }));
  }

  document.addEventListener('DOMContentLoaded', () => {
    const icons = document.querySelector('.header .icons');
    if (icons) {
      btn = document.createElement('button'); btn.className = 'pill mode-btn'; btn.type = 'button';
      btn.setAttribute('aria-label', 'Переключить день и ночь');
      btn.onclick = () => switchTo(isDay() ? 'night' : 'day');
      icons.prepend(btn); label();
    }
    const hero = document.querySelector('.hero');
    if (hero) {
      hero.querySelector('.aurora')?.insertAdjacentHTML('afterend', '<div class="clouds" aria-hidden="true"><i></i><i></i><i></i></div>');
      const [h, m] = altaiNow(), dayThere = h >= 7 && h < 20;
      hero.querySelector('.lead')?.insertAdjacentHTML('afterend',
        `<p class="altai-time">Сейчас на Алтае <b>${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}</b> — ${dayThere ? 'день ☀' : 'ночь ☾'}. Сайт живёт по алтайскому времени.</p>`);
    }
  });
})();
