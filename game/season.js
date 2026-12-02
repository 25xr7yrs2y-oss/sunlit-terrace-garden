(() => {
  const { CROPS } = globalThis.terrace;
  const catalog = Object.fromEntries(CROPS.map(crop => [crop.id, crop]));
  const weather = ['sun', 'sun', 'rain', 'sun', 'heat', 'sun', 'rain', 'heat', 'sun', 'rain', 'heat', 'sun'];

  const markets = [
    { season: 'Spring', name: 'The first market', deadline: 4, reward: 20, needs: { radish: 2, basil: 1 } },
    { season: 'Early Summer', name: 'The bay table', deadline: 8, reward: 32, needs: { tomato: 2, radish: 1 } },
    { season: 'Late Summer', name: 'The lantern feast', deadline: 12, reward: 46, needs: { squash: 2, basil: 2 } }
  ];

  const stock = (radish, tomato, squash, basil) => ({ radish, tomato, squash, basil });
  const plot = (id, growth, moisture, fertility) => ({ id, growth, moisture, fertility, thirst: 0 });
  const roundOf = day => Math.min(markets.length - 1, Math.floor((day - 1) / 4));

  function newSeason() {
    return {
      day: 1, score: 0, lives: 3, water: 4, compost: 3, outcome: null, totalPicked: 0,
      seeds: stock(3, 2, 2, 2), basket: stock(1, 0, 0, 0), orders: ['open', 'open', 'open'],
      beds: [
        plot('radish', 1, 0, 2), plot('squash', 3, 2, 3), plot('basil', 2, 1, 2),
        plot('tomato', 1, 0, 2), plot('radish', 2, 1, 2), plot(null, 0, 1, 3)
      ]
    };
  }

  function growthStage(bed) {
    if (!bed.id) return -1;
    if (bed.growth >= catalog[bed.id].days) return 3;
    return Math.min(2, bed.growth);
  }

  function tend(garden, index, tool) {
    const bed = garden.beds[index];
    if (garden.outcome) return { changed: false, text: 'This season has closed.' };
    const reply = (kind, text) => ({ changed: Boolean(kind), kind, text });
    if (tool === 'water') {
      if (bed.moisture === 2) return reply(null, 'This bed is already soaked.');
      if (garden.water < 1) return reply(null, 'The can is empty. It refills overnight.');
      garden.water -= 1;
      bed.moisture = 2;
      bed.thirst = 0;
      return reply('water', 'Watered · moisture carries into tomorrow.');
    }
    if (tool === 'harvest') {
      if (growthStage(bed) < 3) return reply(null, bed.id ? 'Give this crop a little longer.' : 'This bed is ready to sow.');
      const crop = catalog[bed.id];
      const quantity = bed.fertility === 3 ? 2 : 1;
      const points = crop.points * quantity;
      garden.basket[bed.id] += quantity;
      garden.seeds[bed.id] += 1;
      garden.score += points;
      garden.totalPicked += quantity;
      garden.beds[index] = plot(null, 0, bed.moisture, Math.max(0, bed.fertility - 1));
      return reply('harvest', `Picked ${quantity} × ${crop.short} · +${points} points · seed saved.`);
    }
    if (tool === 'compost') {
      if (bed.fertility === 3) return reply(null, 'The soil is already rich.');
      if (garden.compost < 1) return reply(null, 'The compost bin is empty.');
      garden.compost -= 1;
      bed.fertility = Math.min(3, bed.fertility + 2);
      return reply('compost', 'Soil enriched · rich beds yield twice as much.');
    }
    const crop = catalog[tool];
    if (!crop) return reply(null, 'Choose a tool or seed.');
    if (bed.id) return reply(null, 'Harvest this bed before sowing again.');
    if (garden.seeds[tool] < 1) return reply(null, `Out of ${crop.short} seeds.`);
    garden.seeds[tool] -= 1;
    garden.beds[index] = plot(tool, 0, bed.moisture, bed.fertility);
    return reply('plant', `Sowed ${crop.name} · ${crop.days} growing days.`);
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

  function closeDay(garden) {
    const result = { grown: [], wilted: [], delivered: false, missed: false };
    if (garden.outcome) return result;

    const round = roundOf(garden.day);
    if (garden.day === markets[round].deadline && garden.orders[round] === 'open') {
      result.delivered = deliver(garden);
      if (!result.delivered) {
        garden.orders[round] = 'missed';
        garden.lives -= 1;
        result.missed = true;
      }
    }

    if (!garden.lives || garden.day === weather.length) {
      garden.outcome = garden.lives ? 'complete' : 'closed';
      return result;
    }

    const climate = weather[garden.day - 1];
    garden.beds.forEach((bed, index) => {
      const moisture = climate === 'rain' ? 2 : bed.moisture;
      const before = growthStage(bed);
      if (bed.id && before < 3) {
        const crop = catalog[bed.id];
        if (moisture > 0) {
          bed.thirst = 0;
          if (bed.fertility > 0) bed.growth += 1;
        } else if (++bed.thirst > crop.dryTolerance) {
          garden.beds[index] = plot(null, 0, 0, bed.fertility);
          result.wilted.push(index);
        }
        if (growthStage(bed) > before) result.grown.push(index);
      }
      bed.moisture = Math.max(0, moisture - (climate === 'heat' ? 2 : 1));
    });

    garden.day += 1;
    garden.water = 4;
    if (roundOf(garden.day) !== round) {
      garden.compost += 1;
      for (const id of Object.keys(markets[roundOf(garden.day)].needs)) garden.seeds[id] += 1;
    }
    return result;
  }

  Object.assign(globalThis.terrace, { catalog, weather, markets, roundOf, newSeason, growthStage, tend, readyOrder, deliver, closeDay });
})();
