(() => {
  const { CROPS } = globalThis.terrace;
  const catalog = Object.fromEntries(CROPS.map(crop => [crop.id, crop]));
  const families = {
    radish: 'root', tomato: 'nightshade', squash: 'vine', basil: 'herb',
    calendula: 'daisy', lavender: 'herb', cosmos: 'daisy', hellebore: 'winter flower'
  };
  const hardy = new Set(['radish', 'lavender', 'hellebore']);
  const climates = ['rain', 'sun', 'rain', 'sun', 'sun', 'heat', 'sun', 'heat',
    'gold', 'gold', 'rain', 'gold', 'frost', 'snow', 'frost', 'snow'];
  const markets = [
    { phase: 'spring', season: 'Spring', name: 'Rain Garden Posy', deadline: 4, reward: 28,
      needs: { calendula: 1, lavender: 1, radish: 1 } },
    { phase: 'summer', season: 'Summer', name: 'Bay Picnic Basket', deadline: 8, reward: 36,
      needs: { tomato: 1, basil: 1, cosmos: 1 } },
    { phase: 'autumn', season: 'Autumn', name: 'The Golden Market', deadline: 12, reward: 48,
      needs: { squash: 2, calendula: 1, cosmos: 1 } },
    { phase: 'winter', season: 'Winter', name: 'Lantern Night Bouquet', deadline: 16, reward: 60,
      needs: { hellebore: 2, lavender: 1, basil: 1 } }
  ];
  const calendar = climates.map((weather, index) => ({
    weather, day: index + 1, market: markets[Math.floor(index / 4)]
  }));

  const newBed = (id, growth, moisture, fertility) => ({
    id, growth, moisture, fertility, thirst: 0, frost: 0, pests: false, visited: false,
    lastFamily: null, covered: false, resting: 0
  });
  const roundOf = day => Math.min(markets.length - 1, Math.floor((day - 1) / 4));
  const goal = id => catalog[id].days * 2;

  function newSeason() {
    const seeds = Object.fromEntries(CROPS.map(crop => [crop.id, 2]));
    const basket = Object.fromEntries(CROPS.map(crop => [crop.id, 0]));
    basket.radish = 1;
    return {
      day: 1, score: 0, lives: 3, water: 5, compost: 4, bees: 2, ladybirds: 2, outcome: null, totalPicked: 0,
      seeds, basket, orders: markets.map(() => 'open'),
      beds: [
        newBed('radish', 1, 0, 2), newBed('calendula', 3, 1, 2),
        newBed('lavender', 6, 1, 3), newBed('squash', 4, 2, 3),
        newBed('tomato', 2, 0, 2), newBed('basil', 4, 1, 2),
        newBed('cosmos', 0, 1, 2), newBed(null, 0, 1, 3)
      ]
    };
  }

  function growthStage(bed) {
    if (!bed.id) return -1;
    if (bed.growth >= goal(bed.id)) return 3;
    if (bed.growth === goal(bed.id) - 1) return 2.5;
    return Math.min(2, bed.growth);
  }

  function leaveFallow(bed) {
    if (bed.id) bed.lastFamily = families[bed.id];
    Object.assign(bed, { id: null, growth: 0, thirst: 0, frost: 0, pests: false, visited: false, resting: 0 });
  }

  function tend(garden, index, tool) {
    const bed = garden.beds[index];
    const phase = markets[roundOf(garden.day)].phase;
    const reply = (kind, text) => ({ changed: Boolean(kind), kind, text });
    if (garden.outcome) return reply(null, 'This garden year has closed.');
    if (!bed) return reply(null, 'Choose a garden bed.');

    switch (tool) {
      case 'water':
        if (bed.moisture === 2) return reply(null, 'This bed is already soaked.');
        if (!garden.water) return reply(null, 'The can is empty. It refills overnight.');
        garden.water -= 1;
        bed.moisture = 2;
        bed.thirst = 0;
        return reply('water', 'Watered · moisture holds overnight in mild weather.');
      case 'harvest': {
        if (growthStage(bed) < 3) return reply(null, bed.id ? 'Give this crop a little longer.' : 'This bed is ready to sow.');
        if (bed.pests) return reply(null, 'Aphids on the crop · invite a ladybird before picking.');
        const crop = catalog[bed.id];
        const quantity = 1 + Number(bed.fertility === 3) + Number(bed.visited);
        const points = crop.points * quantity;
        garden.basket[bed.id] += quantity;
        garden.seeds[bed.id] += 1;
        garden.score += points;
        garden.totalPicked += quantity;
        bed.fertility = Math.max(0, bed.fertility - 1);
        leaveFallow(bed);
        return reply('harvest', `Picked ${quantity} × ${crop.short} · +${points} points · seed saved.`);
      }
      case 'compost':
        if (bed.fertility === 3) return reply(null, 'The soil is already rich.');
        if (!garden.compost) return reply(null, 'The compost bin is empty.');
        garden.compost -= 1;
        bed.fertility = Math.min(3, bed.fertility + 2);
        return reply('compost', 'Soil enriched · rich soil adds one item to each harvest.');
      case 'bee':
        if (phase === 'winter') return reply(null, 'Bees shelter in winter. Let them rest until spring.');
        if (bed.covered) return reply(null, 'Lift the glass so the bee can reach the plant.');
        if (growthStage(bed) < 2.5) return reply(null, 'Bees visit buds and open flowers.');
        if (bed.visited) return reply(null, 'This crop already has a pollination bonus.');
        if (!garden.bees) return reply(null, 'Today’s bees have returned to their hive.');
        garden.bees -= 1;
        bed.visited = true;
        bed.growth = Math.min(goal(bed.id), bed.growth + 1);
        return reply('bee', 'Bee visit · one extra item at harvest.');
      case 'ladybird':
        if (!bed.pests) return reply(null, 'No aphids on this bed.');
        if (!garden.ladybirds) return reply(null, 'Today’s ladybirds are busy.');
        garden.ladybirds -= 1;
        bed.pests = false;
        return reply('ladybird', 'Ladybird released · aphids cleared.');
      case 'glass':
        if (!bed.covered && garden.beds.filter(plot => plot.covered).length >= 3) {
          return reply(null, 'All three glass covers are in use. Lift one to move it.');
        }
        bed.covered = !bed.covered;
        if (bed.covered) bed.frost = 0;
        return reply('glass', bed.covered ? 'Glass on · holds moisture and keeps tender plants warm.' : 'Glass lifted · the bed is open to rain and bees.');
    }

    const crop = catalog[tool];
    if (!crop) return reply(null, 'Choose a tool or a seed.');
    if (bed.id) return reply(null, 'Harvest this bed before sowing again.');
    if (!garden.seeds[tool]) return reply(null, `Out of ${crop.short} seeds.`);
    garden.seeds[tool] -= 1;
    const previous = bed.lastFamily;
    const rotated = previous && previous !== families[tool];
    const vulnerable = phase === 'summer' || phase === 'autumn';
    if (rotated) bed.fertility = Math.min(3, bed.fertility + 1);
    Object.assign(bed, { id: tool, growth: 0, resting: 0, pests: Boolean(vulnerable && previous === families[tool] && !bed.covered) });
    if (bed.pests) return reply('plant', `Sowed ${crop.short} · aphids returned to the repeated family.`);
    return reply('plant', `Sowed ${crop.name}${rotated ? ' · rotated family, soil enriched' : ` · ${crop.days} good nights to grow`}.`);
  }

  function readyOrder(garden) {
    const round = roundOf(garden.day);
    return !garden.outcome && garden.orders[round] === 'open' &&
      Object.entries(markets[round].needs).every(([id, quantity]) => garden.basket[id] >= quantity);
  }

  function deliver(garden) {
    if (!readyOrder(garden)) return false;
    const round = roundOf(garden.day);
    const order = markets[round];
    for (const [id, quantity] of Object.entries(order.needs)) garden.basket[id] -= quantity;
    garden.orders[round] = 'filled';
    garden.score += order.reward;
    garden.compost += 1;
    return true;
  }

  function growBed(bed, phase, climate) {
    const wet = climate === 'rain' && !bed.covered ? 2 : bed.moisture;
    const evaporation = bed.covered ? 0 : climate === 'heat' ? 2 : 1;
    bed.moisture = Math.max(0, wet - evaporation);
    if (!bed.id) {
      if (phase === 'winter' && !bed.covered) {
        bed.resting += 1;
        bed.fertility = Math.min(3, bed.fertility + 1);
        if (bed.resting >= 2) bed.lastFamily = null;
      }
      return false;
    }
    if (phase === 'winter' && !bed.covered && !hardy.has(bed.id)) {
      if (++bed.frost < 3) return false;
      leaveFallow(bed);
      return true;
    }
    if (growthStage(bed) === 3 || bed.pests) return false;
    const crop = catalog[bed.id];
    if (!wet) {
      if (++bed.thirst <= crop.dryTolerance) return false;
      leaveFallow(bed);
      return true;
    }
    bed.thirst = 0;
    if (bed.fertility) {
      const gain = wet === 2 || bed.fertility >= 2 ? 2 : 1;
      bed.growth = Math.min(goal(bed.id), bed.growth + gain);
    }
    return false;
  }

  function closeDay(garden) {
    const result = { grown: [], wilted: [], infested: [], delivered: false, missed: false };
    if (garden.outcome) return result;

    const round = roundOf(garden.day);
    const market = markets[round];
    if (garden.day === market.deadline && garden.orders[round] === 'open') {
      result.delivered = deliver(garden);
      if (!result.delivered) {
        garden.orders[round] = 'missed';
        garden.lives -= 1;
        result.missed = true;
      }
    }
    if (!garden.lives || garden.day === calendar.length) {
      garden.outcome = garden.lives ? 'complete' : 'closed';
      return result;
    }

    const { weather } = calendar[garden.day - 1];
    garden.beds.forEach((bed, index) => {
      const before = growthStage(bed);
      if (growBed(bed, market.phase, weather)) result.wilted.push(index);
      if (growthStage(bed) > before) result.grown.push(index);
      const aphidDay = garden.day === 6 || garden.day === 10;
      const susceptible = aphidDay && bed.id && !bed.covered && !bed.pests && !bed.visited;
      if (susceptible && index % 4 === (garden.day === 6 ? 0 : 2)) {
        bed.pests = true;
        result.infested.push(index);
      }
    });

    garden.day += 1;
    Object.assign(garden, { water: 5, bees: 2, ladybirds: 2 });
    const nextRound = roundOf(garden.day);
    if (nextRound !== round) {
      garden.compost += 1;
      for (const id of Object.keys(markets[nextRound].needs)) garden.seeds[id] += 1;
    }
    return result;
  }

  Object.assign(globalThis.terrace, { catalog, families, calendar, markets, roundOf, newSeason, growthStage, tend, readyOrder, deliver, closeDay });
})();
