(() => {
  const {
    CROPS, catalog, markets, weather, roundOf, newSeason, growthStage, tend, closeDay, deliver, readyOrder,
    planters, createGardenView, drawHarvest, chime, toggleSound
  } = globalThis.terrace;

  const node = id => document.getElementById(id);
  const conditions = {
    sun: { name: 'SUNNY', icon: '☀', forecast: 'sun' },
    rain: { name: 'COASTAL RAIN', icon: '☂', forecast: 'rain' },
    heat: { name: 'HOT & DRY', icon: '✺', forecast: 'heat' }
  };
  const stages = ['Sown', 'Sprout', 'Leafing', 'Ripe'];
  const soil = ['spent', 'lean', 'good', 'rich'];
  const wetness = ['dry', 'damp', 'wet'];
  const plotButtons = [];
  const cropButtons = [];
  const days = [];
  const toolButtons = [...document.querySelectorAll('[data-tool]')];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const paint = createGardenView(node('scene'));
  let garden = newSeason();
  let selected = 3;
  let hovered = -1;
  let tool = 'water';
  let effects = [];
  let muted = false;

  function buildCalendar() {
    for (const [round, market] of markets.entries()) {
      const group = document.createElement('div');
      group.className = 'calendar-group';
      group.setAttribute('aria-label', market.season);
      for (let offset = 0; offset < 4; offset += 1) {
        const index = round * 4 + offset;
        const day = document.createElement('span');
        day.className = 'calendar-day';
        day.textContent = index + 1;
        day.dataset.weather = weather[index];
        day.title = `Day ${index + 1} · ${market.season} · ${conditions[weather[index]].name.toLowerCase()}`;
        days.push(day);
        group.append(day);
      }
      node('calendar').append(group);
    }
  }

  function buildInventory() {
    CROPS.forEach((crop, index) => {
      const button = document.createElement('button');
      button.className = 'crop-button';
      button.innerHTML = `<span class="crop-name"><canvas width="64" height="64" aria-hidden="true"></canvas><span><b>${crop.name}</b><small>${index + 1} · ${crop.days} days · ${crop.points} pts</small></span></span><span class="seed-count"></span><span class="harvest-count"></span>`;
      const [icon, seeds, harvest] = button.querySelectorAll('canvas, .seed-count, .harvest-count');
      drawHarvest(icon.getContext('2d'), crop.id, 32, 35, 1.63);
      button.addEventListener('click', () => pickTool(crop.id));
      cropButtons.push({ button, crop, seeds, harvest });
      node('crop-list').append(button);
    });
  }

  function buildPlots() {
    planters.forEach((bed, index) => {
      const button = document.createElement('button');
      button.className = 'plot';
      button.innerHTML = '<span class="plot-label"><b></b><span class="stage"></span><span class="moisture" aria-hidden="true"><i></i><i></i></span></span>';
      Object.assign(button.style, {
        width: `${(bed.w + 22) / 880 * 100}%`, height: `${(bed.d + 34) / 350 * 100}%`,
        left: `${bed.x / 880 * 100}%`, top: `${(bed.y + bed.d + 13) / 350 * 100}%`
      });
      button.addEventListener('pointerenter', () => { hovered = index; });
      button.addEventListener('pointerleave', () => { hovered = -1; });
      button.addEventListener('focus', () => {
        selected = index;
        renderPlots();
      });
      button.addEventListener('click', () => useTool(index));
      const [name, stage, first, second] = button.querySelectorAll('b, .stage, .moisture i');
      plotButtons.push({ button, name, stage, drops: [first, second] });
      node('plots').append(button);
    });
  }

  function renderPlots() {
    plotButtons.forEach(({ button, name, stage, drops }, index) => {
      const bed = garden.beds[index];
      const growth = growthStage(bed);
      const crop = catalog[bed.id];
      const description = crop ? `${crop.name}, ${stages[growth].toLowerCase()}` : 'empty bed';
      const conditions = `${wetness[bed.moisture]}, ${soil[bed.fertility]} soil`;
      button.title = `${planters[index].label} · ${description} · ${conditions}`;
      button.setAttribute('aria-label', button.title);
      button.setAttribute('aria-current', String(index === selected));
      button.disabled = Boolean(garden.outcome);
      name.textContent = crop ? crop.short : 'Open bed';
      stage.textContent = crop ? stages[growth] : 'Sow';
      stage.classList.toggle('ripe', growth === 3);
      drops.forEach((drop, index) => { drop.classList.toggle('empty', index >= bed.moisture); });
    });
  }

  function renderInventory() {
    for (const { button, crop, seeds, harvest } of cropButtons) {
      seeds.textContent = garden.seeds[crop.id];
      harvest.textContent = garden.basket[crop.id];
      harvest.classList.toggle('zero', !garden.basket[crop.id]);
      button.setAttribute('aria-pressed', String(tool === crop.id));
      button.setAttribute('aria-label', `${crop.name}, ${seeds.textContent} seeds, ${harvest.textContent} harvested, ${crop.days} days to grow`);
      button.title = `Sow ${crop.name} · ${crop.days} growing days · ${crop.points} points each`;
      button.disabled = Boolean(garden.outcome);
    }
  }

  function renderOrder(round) {
    const order = markets[round];
    const status = garden.orders[round];
    node('order-title').textContent = order.name;
    node('due').textContent = `DUE DAY ${order.deadline}`;
    node('order-needs').replaceChildren(...Object.entries(order.needs).map(([id, quantity]) => {
      const have = status === 'filled' ? quantity : garden.basket[id];
      const badge = document.createElement('span');
      badge.className = `order-item${have >= quantity ? ' done' : ''}`;
      badge.textContent = `${catalog[id].short} ${Math.min(have, quantity)}/${quantity}`;
      return badge;
    }));
    const button = node('deliver');
    button.disabled = !readyOrder(garden);
    button.textContent = status === 'filled' ? '✓ Order delivered' :
      status === 'missed' ? 'Market closed' : `Deliver · +${order.reward} pts`;
    button.title = 'Ready orders are also delivered on their due date (D)';
  }

  function renderHUD() {
    const round = roundOf(garden.day);
    const today = conditions[weather[garden.day - 1]];
    const tomorrow = conditions[weather[garden.day]];
    node('score').textContent = garden.score;
    node('round').innerHTML = `${round + 1}<small>/ 3</small>`;
    node('lives').innerHTML = Array.from({ length: 3 }, (_, index) =>
      `<span aria-hidden="true" class="${index >= garden.lives ? 'lost' : ''}">♥</span>`).join('');
    node('lives').setAttribute('aria-label', `${garden.lives} of 3 lives`);
    node('current-season').textContent = markets[round].season;
    days.forEach((day, index) => {
      day.classList.toggle('past', index + 1 < garden.day);
      day.classList.toggle('current', index + 1 === garden.day);
      if (index + 1 === garden.day) day.setAttribute('aria-current', 'date');
      else day.removeAttribute('aria-current');
    });
    node('weather').innerHTML = `<span class="sun-symbol" aria-hidden="true">${today.icon}</span> DAY ${String(garden.day).padStart(2, '0')} · ${today.name}${tomorrow ? `<span class="forecast">/ Tomorrow · ${tomorrow.forecast}</span>` : ''}`;
    for (const button of toolButtons) {
      button.setAttribute('aria-pressed', String(tool === button.dataset.tool));
      button.disabled = Boolean(garden.outcome);
    }
    node('water-count').textContent = `${garden.water}/4`;
    node('compost-count').textContent = garden.compost;
    node('next').disabled = Boolean(garden.outcome);
    renderPlots();
    renderInventory();
    renderOrder(round);
  }

  function report(text) {
    node('notice').textContent = text;
  }

  function pickTool(next) {
    if (garden.outcome) return;
    tool = next;
    const label = catalog[tool] ? `Sow ${catalog[tool].name}` :
      { water: 'Water · damp soil carries overnight', harvest: 'Harvest · pick a ripe crop', compost: 'Compost · enrich soil for a double harvest' }[tool];
    report(`${label} · click a bed or press Space`);
    renderHUD();
  }

  function useTool(index) {
    if (garden.outcome) return;
    selected = index;
    const result = tend(garden, index, tool);
    if (result.changed) {
      effects.push({ kind: result.kind, index, start: performance.now() });
      chime(result.kind);
    }
    report(result.text);
    renderHUD();
  }

  function sendBasket() {
    if (!deliver(garden)) return;
    chime('bell');
    const order = markets[roundOf(garden.day)];
    report(`Basket delivered to ${order.name.toLowerCase()} · +${order.reward} points`);
    renderHUD();
  }

  function showResult() {
    const fulfilled = garden.orders.filter(status => status === 'filled').length;
    node('result-label').textContent = garden.outcome === 'closed' ? 'GAME OVER' : 'SEASON COMPLETE';
    node('result-title').textContent = fulfilled === 3 ? 'A terrace in bloom' :
      garden.outcome === 'closed' ? 'The season closes' : 'Summer’s last light';
    node('result-detail').textContent = fulfilled === 3
      ? 'You filled every market basket before the lanterns came out.'
      : 'The bay has gone quiet. A fresh season is waiting on the terrace.';
    node('result-stats').innerHTML = `<span>${garden.score} POINTS</span><span>${fulfilled}/3 ORDERS</span><span>${garden.totalPicked} PICKED</span>`;
    node('result').hidden = false;
    node('notice').hidden = true;
    node('restart').focus({ preventScroll: true });
  }

  function nextDay() {
    if (garden.outcome) return;
    const result = closeDay(garden);
    effects = result.grown.map(index => ({ index, kind: 'grow', start: performance.now() }));
    chime(result.missed ? 'miss' : result.delivered || garden.outcome ? 'bell' : 'dawn');
    const flash = node('day-flash');
    flash.classList.remove('play');
    void flash.offsetWidth;
    flash.classList.add('play');
    if (garden.outcome) showResult();
    else if (result.missed) report('Market order missed · one life lost.');
    else if (result.delivered) report('Market basket delivered at dusk · a new round begins.');
    else if (result.wilted.length) report(`${result.wilted.length} bed${result.wilted.length === 1 ? '' : 's'} wilted · water dry crops before dusk.`);
    else report(result.grown.length ? `A fresh morning · ${result.grown.length} bed${result.grown.length === 1 ? '' : 's'} grew overnight.` : 'A fresh morning · the watering can has refilled.');
    renderHUD();
  }

  function restart() {
    garden = newSeason();
    selected = 3;
    hovered = -1;
    tool = 'water';
    effects = [];
    node('result').hidden = true;
    node('notice').hidden = false;
    report('Water a dry bed, or harvest a ripe crop for the market.');
    renderHUD();
    if (document.activeElement.id === 'restart') plotButtons[selected].button.focus({ preventScroll: true });
  }

  function updateMute() {
    const button = node('mute');
    button.textContent = muted ? '♩' : '♫';
    button.classList.toggle('muted', muted);
    button.setAttribute('aria-pressed', String(muted));
    button.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
  }

  function flipSound() {
    muted = toggleSound();
    updateMute();
  }

  const shortcuts = { w: 'water', e: 'harvest', c: 'compost' };
  const directions = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] };

  function keydown(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (event.repeat && !directions[key]) return;
    if (key === 'm') flipSound();
    else if (key === 'r' && garden.outcome) restart();
    else if (garden.outcome) return;
    else if (directions[key]) {
      const [dx, dy] = directions[key];
      const column = (selected % 3 + dx + 3) % 3;
      const row = (Math.floor(selected / 3) + dy + 2) % 2;
      selected = row * 3 + column;
      plotButtons[selected].button.focus({ preventScroll: true });
      renderPlots();
    } else if (shortcuts[key]) pickTool(shortcuts[key]);
    else if (/^[1-4]$/.test(key)) pickTool(CROPS[Number(key) - 1].id);
    else if (key === 'enter' && !event.target.closest?.('button:not(.plot):not(#next)')) nextDay();
    else if (key === ' ' && !event.target.closest?.('button:not(.plot)')) useTool(selected);
    else if (key === 'd') sendBasket();
    else return;
    event.preventDefault();
  }

  function animation(now) {
    effects = effects.filter(effect => now - effect.start < 1250);
    paint(garden, selected, hovered, reduceMotion.matches ? [] : effects, now);
    requestAnimationFrame(animation);
  }

  buildCalendar();
  buildInventory();
  buildPlots();
  for (const button of toolButtons) button.addEventListener('click', () => pickTool(button.dataset.tool));
  node('deliver').addEventListener('click', sendBasket);
  node('next').addEventListener('click', nextDay);
  node('restart').addEventListener('click', restart);
  node('mute').addEventListener('click', flipSound);
  document.addEventListener('keydown', keydown);
  updateMute();
  restart();
  requestAnimationFrame(animation);
})();
