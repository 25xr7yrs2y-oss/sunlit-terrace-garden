(() => {
  const {
    CROPS, catalog, families, markets, calendar, roundOf, newSeason, growthStage, tend, closeDay, deliver, readyOrder,
    planters, createGardenView, drawHarvest, chime, toggleSound
  } = globalThis.terrace;

  const node = id => document.getElementById(id);
  const conditions = {
    sun: { name: 'SUNNY', icon: '☀', forecast: 'sun' },
    rain: { name: 'COASTAL SHOWERS', icon: '☂', forecast: 'rain' },
    heat: { name: 'HOT & DRY', icon: '✺', forecast: 'heat' },
    gold: { name: 'GOLDEN LIGHT', icon: '☀', forecast: 'clear' },
    frost: { name: 'CLEAR & FROSTY', icon: '☾', forecast: 'frost' },
    snow: { name: 'SOFT SNOW', icon: '❄', forecast: 'snow' }
  };
  const stages = { 0: 'Sown', 1: 'Seedling', 2: 'Shoots', 2.5: 'Bud', 3: 'Ripe' };
  const flowers = new Set(['calendula', 'lavender', 'cosmos', 'hellebore']);
  const phaseTips = {
    spring: 'Rain refills uncovered soil',
    summer: 'Bees add an item at harvest',
    autumn: 'Rotate crops to enrich soil',
    winter: 'Glass shelters plants · fallow soil recovers'
  };
  const soil = ['spent', 'lean', 'good', 'rich'];
  const wetness = ['dry', 'damp', 'wet'];
  const plotButtons = [];
  const cropButtons = [];
  const days = [];
  const toolButtons = [...document.querySelectorAll('[data-tool]')];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const paint = createGardenView(node('scene'));
  let garden = newSeason();
  let selected = 4;
  let hovered = -1;
  let tool = 'water';
  let effects = [];
  let muted = false;

  function buildCalendar() {
    for (const [round, market] of markets.entries()) {
      const group = document.createElement('div');
      group.className = 'calendar-group';
      group.setAttribute('aria-label', market.season);
      group.dataset.phase = market.phase;
      for (let offset = 0; offset < 4; offset += 1) {
        const index = round * 4 + offset;
        const day = document.createElement('span');
        day.className = 'calendar-day';
        day.textContent = index + 1;
        day.dataset.weather = calendar[index].weather;
        day.title = `Day ${index + 1} · ${market.season} · ${conditions[calendar[index].weather].name.toLowerCase()}`;
        days.push(day);
        group.append(day);
      }
      const label = document.createElement('small');
      label.textContent = market.season;
      group.prepend(label);
      node('calendar').append(group);
    }
  }

  function buildInventory() {
    CROPS.forEach((crop, index) => {
      const button = document.createElement('button');
      button.className = 'crop-button';
      button.innerHTML = `<span class="crop-name"><span class="seed-key" aria-hidden="true">${index + 1}</span><canvas width="64" height="64" aria-hidden="true"></canvas><b>${crop.name}</b></span><span class="seed-count"></span><span class="harvest-count"></span>`;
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
      button.innerHTML = '<span class="plot-label"><b></b><span class="stage"></span><span class="moisture" aria-hidden="true"><i></i><i></i></span><span class="bed-sign" aria-hidden="true" hidden></span></span>';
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
      const [name, stage, first, second, sign] = button.querySelectorAll('b, .stage, .moisture i, .bed-sign');
      plotButtons.push({ button, name, stage, drops: [first, second], sign });
      node('plots').append(button);
    });
  }

  function renderPlots() {
    plotButtons.forEach(({ button, name, stage, drops, sign }, index) => {
      const bed = garden.beds[index];
      const growth = growthStage(bed);
      const crop = catalog[bed.id];
      const stageName = growth === 3 && flowers.has(bed.id) ? 'Bloom' : stages[growth];
      const previous = bed.lastFamily ? `, after ${bed.lastFamily}` : '';
      const description = crop ? `${crop.name}, ${stageName.toLowerCase()}` : `empty bed${previous}`;
      const conditions = `${wetness[bed.moisture]}, ${soil[bed.fertility]} soil`;
      const care = bed.pests ? 'Aphids' : bed.covered ? 'Under glass' : bed.visited ? 'Pollinated' : bed.resting ? 'Soil resting' : '';
      button.title = `${planters[index].label} · ${description} · ${conditions}${care ? ` · ${care}` : ''}`;
      button.setAttribute('aria-label', button.title);
      button.setAttribute('aria-current', String(index === selected));
      button.disabled = Boolean(garden.outcome);
      name.textContent = crop ? crop.short : 'Open bed';
      stage.textContent = crop ? stageName : bed.resting ? 'Resting' : 'Sow';
      stage.classList.toggle('ripe', growth === 3);
      sign.hidden = !care || (!crop && !bed.covered);
      sign.textContent = bed.pests ? '!' : bed.covered ? '⌂' : '✦';
      sign.dataset.care = bed.pests ? 'aphids' : bed.covered ? 'glass' : 'bee';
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
      button.title = `Sow ${crop.name} · ${families[crop.id]} · ${crop.days} good nights · ${crop.points} points each`;
      button.disabled = Boolean(garden.outcome);
    }
  }

  function renderOrder(round) {
    const order = markets[round];
    const status = garden.orders[round];
    node('order-title').textContent = order.name;
    node('due').textContent = `DUE DAY ${order.deadline}`;
    node('order-progress').replaceChildren(...markets.map((market, index) => {
      const marker = document.createElement('span');
      const status = garden.orders[index];
      marker.className = 'ledger-mark';
      marker.dataset.status = status;
      marker.classList.toggle('current', index === round);
      marker.textContent = `${market.season.slice(0, 3)}${status === 'filled' ? ' ✓' : status === 'missed' ? ' ×' : ''}`;
      marker.title = `${market.season} · ${market.name} · ${status}`;
      return marker;
    }));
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
    const market = markets[round];
    const today = conditions[calendar[garden.day - 1].weather];
    const tomorrow = conditions[calendar[garden.day]?.weather];
    const scene = node('garden');
    scene.dataset.phase = market.phase;
    node('game').dataset.phase = market.phase;
    node('score').textContent = garden.score;
    node('round').innerHTML = `${round + 1}<small>/ 4</small>`;
    node('lives').innerHTML = Array.from({ length: 3 }, (_, index) =>
      `<span aria-hidden="true" class="${index >= garden.lives ? 'lost' : ''}">♥</span>`).join('');
    node('lives').setAttribute('aria-label', `${garden.lives} of 3 lives`);
    node('current-season').textContent = market.season;
    days.forEach((day, index) => {
      day.classList.toggle('past', index + 1 < garden.day);
      day.classList.toggle('current', index + 1 === garden.day);
      if (index + 1 === garden.day) day.setAttribute('aria-current', 'date');
      else day.removeAttribute('aria-current');
    });
    node('weather').innerHTML = `<div><span class="sun-symbol" aria-hidden="true">${today.icon}</span> DAY ${String(garden.day).padStart(2, '0')} · ${today.name}</div><small>${phaseTips[market.phase]}${tomorrow ? ` · tomorrow ${tomorrow.forecast}` : ''}</small>`;
    for (const button of toolButtons) {
      button.setAttribute('aria-pressed', String(tool === button.dataset.tool));
      button.disabled = Boolean(garden.outcome);
    }
    node('water-count').textContent = `${garden.water}/5`;
    node('compost-count').textContent = garden.compost;
    node('bee-count').textContent = market.phase === 'winter' ? '–' : garden.bees;
    node('ladybird-count').textContent = garden.ladybirds;
    node('glass-count').textContent = `${garden.beds.filter(bed => bed.covered).length}/3`;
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
      {
        water: 'Water · damp soil carries overnight',
        harvest: 'Harvest · pick a ripe crop or an open bloom',
        compost: 'Compost · rich soil adds one item',
        bee: 'Invite a bee · pollinate a bud or a bloom',
        ladybird: 'Invite a ladybird · clears aphids',
        glass: 'Glass cover · shelter a bed or lift its cover'
      }[tool];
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
    node('result-label').textContent = garden.outcome === 'closed' ? 'GAME OVER' : 'YEAR COMPLETE';
    node('result-title').textContent = fulfilled === 4 ? 'A year in bloom' :
      garden.outcome === 'closed' ? 'The garden year closes' : 'The lanterns are lit';
    node('result-detail').textContent = fulfilled === 4
      ? 'You filled every order in the market ledger.'
      : 'A fresh garden year is waiting on the terrace.';
    node('result-stats').innerHTML = `<span>${garden.score} POINTS</span><span>${fulfilled}/4 ORDERS</span><span>${garden.totalPicked} PICKED</span>`;
    node('order').hidden = true;
    node('result').hidden = false;
    report(fulfilled === 4 ? 'All four markets supplied · the terrace rests under lantern light.' : 'The terrace rests · start again with a fresh seed basket.');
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
    else if (result.infested.length) report('Aphids arrived · use a ladybird on a marked bed.');
    else if (result.wilted.length) report(`${result.wilted.length} bed${result.wilted.length === 1 ? '' : 's'} wilted · water dry crops before dusk.`);
    else report(result.grown.length ? `A fresh morning · ${result.grown.length} bed${result.grown.length === 1 ? '' : 's'} grew overnight.` : 'A fresh morning · the watering can has refilled.');
    renderHUD();
  }

  function restart() {
    garden = newSeason();
    selected = 4;
    hovered = -1;
    tool = 'water';
    effects = [];
    node('result').hidden = true;
    node('order').hidden = false;
    report('Spring showers are here · pick Lavender or invite a bee to the Calendula buds.');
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

  const shortcuts = { w: 'water', e: 'harvest', c: 'compost', b: 'bee', p: 'ladybird', g: 'glass' };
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
      const column = (selected % 4 + dx + 4) % 4;
      const row = (Math.floor(selected / 4) + dy + 2) % 2;
      selected = row * 4 + column;
      plotButtons[selected].button.focus({ preventScroll: true });
      renderPlots();
    } else if (shortcuts[key]) pickTool(shortcuts[key]);
    else if (/^[1-8]$/.test(key)) pickTool(CROPS[Number(key) - 1].id);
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
