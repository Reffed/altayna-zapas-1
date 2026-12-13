/* Основной сайт №7: каталог и карточка товара (подключается после app.js, заменяет pages.catalog / pages.product / card).
   Тексты о средствах собраны из составов линеек с лендинга altayna.shop; цены условные (демо). */

// ---------- тексты о средствах ----------
const TYPE_INFO = {
  penka: { step: 1, stepName: 'Очищение', what: 'Пенка для умывания',
    desc: l => `Мягкая пенка бережно очищает кожу и не стягивает её. С экстрактами: ${l}. Первый шаг ухода — утром и вечером.`,
    use: 'Утром и вечером: 1–2 нажатия на влажные ладони, распределите по лицу лёгкими массирующими движениями, смойте тёплой водой.' },
  syv: { step: 2, stepName: 'Сыворотка', what: 'Сыворотка для лица',
    desc: l => `Концентрированный уход: экстракты (${l}) в лёгкой текстуре. Наносится до крема и усиливает его действие.`,
    use: 'На очищенную кожу лица и шеи 2–3 нажатия, утром и вечером, перед кремом. Дайте впитаться 1–2 минуты.' },
  krem: { step: 3, stepName: 'Крем', what: 'Крем для лица',
    desc: l => `Крем завершает ритуал ухода и сохраняет ощущение комфорта на весь день. С экстрактами: ${l}.`,
    use: 'Утром и вечером на очищенную кожу лица, после сыворотки, лёгкими похлопывающими движениями.' },
  eye: { step: 4, stepName: 'Вокруг глаз', what: 'Крем для кожи вокруг глаз',
    desc: l => `Нежный крем для тонкой кожи вокруг глаз из линейки с лифтинг-эффектом. С экстрактами: ${l}.`,
    use: 'Небольшое количество вбейте подушечками безымянных пальцев по контуру глаза, утром и вечером.' },
};
const BODY_INFO = {
  'ruki-light': ['Лёгкий, быстро впитывается и не оставляет плёнки — удобно днём, в дороге и на работе.', 'Наносите по необходимости в течение дня.'],
  'ruki-uvl': ['Ежедневное увлажнение: возвращает рукам мягкость после воды и мыла.', 'Наносите после каждого мытья рук и перед выходом на улицу.'],
  'ruki-pit': ['Насыщенный крем для сухих и обветренных рук — особенно зимой и после работы в саду.', 'Плотным слоем на ночь, днём — по необходимости.'],
  'nogi-uvl': ['Ежедневный уход: увлажняет и освежает кожу стоп.', 'Утром или вечером на чистую сухую кожу стоп, мягко помассируйте.'],
  'nogi-vos': ['Для огрубевшей кожи пяток и стоп: смягчает и помогает коже восстановиться.', 'Вечером на чистую кожу стоп, особенно на пятки. Можно надеть хлопковые носки.'],
  'nogi-pit': ['Насыщенный крем на ночь для очень сухой кожи стоп.', 'Перед сном плотным слоем, помассируйте до впитывания.'],
};
const kindOf = p => p.id.split('-')[0] === 'eye' ? 'eye' : p.id.split('-')[0];
function infoOf(p) {
  const l = lineOf(p.line), names = l.ingr.map(i => i[0].toLowerCase()).join(', ');
  if (p.line === 'body') { const [d, u] = BODY_INFO[p.id]; return { desc: d + ' Масла ши, кокоса и виноградной косточки + экстракты алтайских растений.', use: u, step: null }; }
  const t = TYPE_INFO[kindOf(p)];
  return { desc: t.desc(names), use: t.use, step: t.step, stepName: t.stepName };
}

// ---------- значок «добавлено» ----------
function addFx(btn, id) {
  addToCart(id);
  if (!btn) return;
  btn.classList.add('done'); btn.textContent = '✓';
  clearTimeout(btn._t); btn._t = setTimeout(() => { btn.classList.remove('done'); btn.textContent = '+'; }, 1400);
  const c = $('#cartCount'); if (c) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
}

// карточка товара в сетке/карусели
card = function (p) {
  const l = lineOf(p.line);
  return `<article class="card c7" style="--c:${l.color};--tint:${l.tint}">
    ${p.hit ? '<span class="tag">Хит</span>' : ''}
    <a class="pic" href="product.html?id=${p.id}"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy"></a>
    <div class="body"><span class="line-name">${l.short}</span>
      <a class="title" href="product.html?id=${p.id}">${esc(p.name)}</a><span class="vol">${p.vol}</span>
      <div class="row"><span class="price">${rub(p.price)}</span><button class="add" aria-label="В корзину: ${esc(p.name)}" onclick="addFx(this,'${p.id}')">+</button></div>
    </div></article>`;
};

// ---------- каталог ----------
pages.catalog = function () {
  let line = LINES.some(l => l.id === qs.get('line')) ? qs.get('line') : 'all', type = 'all', sort = 'pop';
  const g = $('#grid'), f1 = $('#f1'), f2 = $('#f2');
  const SORTS = { pop: 'Сначала хиты', cheap: 'Сначала дешевле', exp: 'Сначала дороже' };
  f1.className = 'line-tiles';
  const drawTiles = () => {
    f1.innerHTML = [{ id: 'all', short: 'Все средства', name: 'Четыре линейки', color: '#1C2650' }, ...LINES].map(l => `
      <button class="lt ${l.id === line ? 'on' : ''}" data-l="${l.id}" style="--c:${l.color}">
        ${l.photo ? `<img src="${l.photo}" alt="" loading="lazy">` : '<span class="lt-all">✦</span>'}
        <span class="lt-t"><b>${l.short}</b><small>${l.id === 'all' ? PRODUCTS.length + ' средств' : PRODUCTS.filter(p => p.line === l.id).length + ' · ' + esc(l.name)}</small></span>
      </button>`).join('');
  };
  const list = () => {
    const r = PRODUCTS.filter(p => (line === 'all' || p.line === line) && (type === 'all' || p.type === type));
    if (sort === 'cheap') r.sort((a, b) => a.price - b.price);
    if (sort === 'exp') r.sort((a, b) => b.price - a.price);
    if (sort === 'pop') r.sort((a, b) => (b.hit ? 1 : 0) - (a.hit ? 1 : 0));
    return r;
  };
  const draw = () => {
    drawTiles();
    const types = [['all', 'Всё'], ...Object.entries(TYPES)].filter(([k]) => k === 'all' || PRODUCTS.some(p => p.type === k && (line === 'all' || p.line === line)));
    if (!types.some(([k]) => k === type)) type = 'all';
    const r = list();
    f2.innerHTML = `<div class="chips-row">${types.map(([k, t]) => `<button class="chip ${k === type ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}</div>
      <div class="cat-tools"><span class="cnt">${r.length} ${r.length % 10 === 1 && r.length !== 11 ? 'средство' : (r.length % 10 >= 2 && r.length % 10 <= 4 && (r.length < 12 || r.length > 14)) ? 'средства' : 'средств'}</span>
      <label class="sort"><span>Порядок</span><select id="sortSel">${Object.entries(SORTS).map(([k, t]) => `<option value="${k}" ${k === sort ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>`;
    $('#sortSel').onchange = e => { sort = e.target.value; draw(); };
    $('#lineAbout').innerHTML = line === 'all' ? 'Четыре линейки ухода с экстрактами алтайских ягод, трав и хвойных. Выберите линейку под свою кожу — или смотрите всё сразу.' : esc(lineOf(line).about);
    // «все линейки» без фильтров — по линейкам, каждая листается вбок
    if (line === 'all' && type === 'all' && sort === 'pop') {
      g.className = 'shelves';
      g.innerHTML = LINES.map(l => `<section class="shelf" style="--c:${l.color};--tint:${l.tint}">
        <div class="shelf-h"><div><span class="dot"></span><h2>${l.short}</h2><p>${esc(l.name)} · ${l.ingr.map(i => i[0]).join(', ')}</p></div>
          <div class="shelf-a"><button class="link-all" data-l="${l.id}">Вся линейка →</button><div class="car-btns" id="sb-${l.id}"></div></div></div>
        <div class="track" id="st-${l.id}"><button class="shelf-cover link-all" data-l="${l.id}"><img src="${l.photo}" alt="" loading="lazy"><span><b>${l.short}</b>${esc(l.about)}<i>Смотреть линейку →</i></span></button>${PRODUCTS.filter(p => p.line === l.id).sort((a, b) => (infoOf(a).step || 9) - (infoOf(b).step || 9)).map(card).join('')}</div>
      </section>`).join('');
      LINES.forEach(l => carouselBtns('#st-' + l.id, '#sb-' + l.id));
    } else {
      g.className = 'grid g7';
      g.innerHTML = r.map(card).join('') || '<p>Ничего не нашлось — попробуйте другой фильтр.</p>';
    }
    history.replaceState(null, '', line === 'all' ? 'catalog.html' : 'catalog.html?line=' + line);
  };
  f1.onclick = e => { const b = e.target.closest('[data-l]'); if (b) { line = b.dataset.l; draw(); } };
  f2.onclick = e => { const b = e.target.closest('[data-t]'); if (b) { type = b.dataset.t; draw(); } };
  g.onclick = e => { const b = e.target.closest('.link-all'); if (b) { line = b.dataset.l; draw(); scrollTo({ top: f1.offsetTop - 90, behavior: 'smooth' }); } };
  draw();
};

// ---------- карточка товара ----------
pages.product = function () {
  const p = byId(qs.get('id')) || PRODUCTS[1], l = lineOf(p.line), u = user(), pct = levelOf(u?.spent || 0).pct, inf = infoOf(p);
  document.title = p.name + ' · ' + l.short + ' — Алтайна';
  $('#crumb').textContent = p.name;
  let q = 1;
  const box = $('#product');
  box.classList.add('p7');
  box.style.setProperty('--c', l.color); box.style.setProperty('--tint', l.tint);
  // ритуал линейки: средства по шагам
  const ritual = PRODUCTS.filter(x => x.line === p.line).map(x => [x, infoOf(x)]).filter(([, i]) => i.step).sort((a, b) => a[1].step - b[1].step);
  const ritualSum = ritual.reduce((s, [x]) => s + x.price, 0);
  box.innerHTML = `
    <div class="gallery reveal">
      <div class="g-main"><img id="gMain" src="${p.img}" alt="${esc(p.name)}">${p.hit ? '<span class="tag">Хит</span>' : ''}</div>
      <div class="g-thumbs"><button class="on" data-src="${p.img}"><img src="${p.img}" alt=""></button><button data-src="${l.photo}"><img src="${l.photo}" alt="Линейка ${esc(l.short)}"></button></div>
    </div>
    <div class="p-info reveal d1">
      <a class="eyebrow p-line" href="catalog.html?line=${l.id}" style="color:${l.color}">${l.short} · ${l.name}</a>
      <h1>${esc(p.name)}</h1>
      <div class="p-meta"><span>${p.vol}</span>${inf.step ? `<span>Шаг ${inf.step} · ${inf.stepName}</span>` : ''}<span>Сделано на Алтае</span></div>
      <p class="p-lead">${inf.desc}</p>
      <div class="p-buy" id="pBuy">
        <div><p class="price p-price">${rub(p.price)}</p><p class="p-bonus">+ ${Math.floor(p.price * pct / 100)} бонусов ${u ? 'на ваш счёт' : 'после регистрации'}</p></div>
        <div class="p-act"><div class="qty"><button id="mi" aria-label="Меньше">−</button><span id="q">1</span><button id="pl" aria-label="Больше">+</button></div>
        <button class="btn" id="buy">В корзину</button></div>
      </div>
      <ul class="p-trust">
        <li><b>Дешевле маркетплейсов</b>без наценки Ozon и Маркета</li>
        <li><b>Доставка по России</b>бесплатно от ${rub(FREE_SHIP)}</li>
        <li><b>Бонусы ${LEVELS[0].pct}–${LEVELS[LEVELS.length - 1].pct}%</b>с каждой покупки</li>
      </ul>
      <div class="p-tabs" role="tablist">
        <button class="on" data-tab="t1">Состав</button><button data-tab="t2">Как применять</button><button data-tab="t3">О линейке</button>
      </div>
      <div class="p-tab" id="t1"><div class="ingr">${l.ingr.map(([n, t]) => `<div><b>${n}</b>${t}</div>`).join('')}</div></div>
      <div class="p-tab" id="t2" hidden><p>${inf.use}</p><p class="p-note">Перед первым применением проверьте средство на небольшом участке кожи.</p></div>
      <div class="p-tab" id="t3" hidden><p>${esc(l.about)}</p><a class="btn small blue" href="catalog.html?line=${l.id}">Все средства линейки «${l.short}»</a></div>
    </div>`;
  // ритуал под карточкой
  if (ritual.length > 1) {
    box.insertAdjacentHTML('afterend', `<section class="ritual reveal" style="--c:${l.color}">
      <div class="r-h"><div><div class="eyebrow">Ритуал «${l.short}»</div><h2>Полный уход за ${ritual.length} шага</h2></div>
        <div class="r-sum"><span>${rub(ritualSum)}</span><button class="btn" id="ritualAdd">Добавить весь ритуал</button></div></div>
      <ol class="r-steps">${ritual.map(([x, i]) => `<li class="${x.id === p.id ? 'cur' : ''}"><a href="product.html?id=${x.id}"><img src="${x.img}" alt="" loading="lazy"></a>
        <div><small>Шаг ${i.step} · ${i.stepName}</small><a href="product.html?id=${x.id}">${esc(x.name)}</a><span>${rub(x.price)}</span></div></li>`).join('')}</ol>
    </section>`);
    $('#ritualAdd').onclick = () => { ritual.forEach(([x]) => cart.add(x.id, 1)); toast(`Ритуал «${l.short}» в корзине: ${ritual.length} средства`); };
  }
  // липкая кнопка на телефоне
  document.body.insertAdjacentHTML('beforeend', `<div class="sticky-buy" id="stickyBuy"><div><b>${esc(p.name)}</b><span>${rub(p.price)} · ${p.vol}</span></div><button class="btn" id="buy2">В корзину</button></div>`);
  const sb = $('#stickyBuy');
  new IntersectionObserver(e => sb.classList.toggle('show', !e[0].isIntersecting && e[0].boundingClientRect.top < 0)).observe($('#pBuy'));
  box.querySelector('.g-thumbs').onclick = e => { const b = e.target.closest('button'); if (!b) return;
    box.querySelectorAll('.g-thumbs button').forEach(x => x.classList.toggle('on', x === b)); $('#gMain').src = b.dataset.src; };
  box.querySelector('.p-tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return;
    box.querySelectorAll('.p-tabs button').forEach(x => x.classList.toggle('on', x === b));
    box.querySelectorAll('.p-tab').forEach(t => t.hidden = t.id !== b.dataset.tab); };
  $('#mi').onclick = () => { q = Math.max(1, q - 1); $('#q').textContent = q; };
  $('#pl').onclick = () => { q++; $('#q').textContent = q; };
  $('#buy').onclick = () => addToCart(p.id, q);
  $('#buy2').onclick = () => addToCart(p.id, q);
  $('#relTrack').innerHTML = PRODUCTS.filter(x => x.line !== p.line && x.hit).concat(PRODUCTS.filter(x => x.line === p.line && x.id !== p.id && !infoOf(x).step)).slice(0, 8).map(card).join('');
  if (!$('#relTrack').innerHTML) $('#relTrack').closest('.wrap').querySelector('.head-row').remove();
  carouselBtns('#relTrack', '#relBtns');
};
