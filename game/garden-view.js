(() => {
  const {
    drawTerrace, drawCrop, drawGardener, growthStage, calendar,
    drawGlass, drawBee, drawLadybird, drawAphids, drawButterfly
  } = globalThis.terrace;
  const width = 880;
  const height = 350;
  const planters = Array.from({ length: 8 }, (_, index) => {
    const front = index >= 4;
    const column = index % 4;
    return {
      x: 147 + column * 192 + (front ? 2 : 8),
      y: front ? 249 : 152,
      w: front ? 159 : 150,
      d: front ? 49 : 45,
      label: `${front ? 'B' : 'A'}${column + 1}`
    };
  });
  const grain = value => {
    const fraction = Math.sin(value * 127.1 + 93.7) * 43758.5453;
    return fraction - Math.floor(fraction);
  };

  function polygon(ctx, points, color, line, lineWidth = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    if (color) {
      ctx.fillStyle = color;
      ctx.fill();
    }
    if (line) {
      ctx.strokeStyle = line;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  function ellipse(ctx, color, x, y, rx, ry, rotation = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawRaisedBed(ctx, geometry, bed, selected, hovered, index, phase, time) {
    const { x, y, w, d } = geometry;
    const left = x - w / 2;
    const right = x + w / 2;
    ctx.save();
    ctx.lineJoin = 'round';
    ellipse(ctx, '#4a392b32', x + 9, y + d + 8, w * .55, 11, .02);
    polygon(ctx, [[left - 15, y + d], [right + 15, y + d], [right + 12, y + d + 12], [left - 12, y + d + 12]], '#734631', '#653a2d');
    polygon(ctx, [[left - 12, y + d + 2], [right + 12, y + d + 2], [right + 9, y + d + 8], [left - 9, y + d + 8]], '#a36746');
    const border = [[left, y], [right, y], [right + 15, y + d], [left - 15, y + d]];
    const edge = ctx.createLinearGradient(0, y, 0, y + d);
    edge.addColorStop(0, phase === 'winter' ? '#806e65' : '#b67f52');
    edge.addColorStop(.57, phase === 'winter' ? '#af8c75' : '#dfa973');
    edge.addColorStop(1, phase === 'winter' ? '#cfaf87' : '#edc492');
    polygon(ctx, border, edge, '#7a4c32', 1.6);

    const inside = [[left + 6, y + 5], [right - 6, y + 5], [right + 6, y + d - 5], [left - 6, y + d - 5]];
    const soil = ctx.createLinearGradient(0, y, 0, y + d);
    const tones = [['#6c4938', '#976644'], ['#573c32', '#805943'], ['#423631', '#664a3c']];
    soil.addColorStop(0, tones[bed.moisture][0]);
    soil.addColorStop(1, tones[bed.moisture][1]);
    polygon(ctx, inside, soil, '#6a4836', 1);
    ctx.save();
    ctx.clip();
    for (let row = 1; row <= 3; row++) {
      const lineY = y + row * d / 4;
      ctx.beginPath();
      ctx.moveTo(left, lineY + 3);
      ctx.bezierCurveTo(x - 50, lineY - 2, x + 60, lineY - 2, right, lineY + 2);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#2e231d31';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(left, lineY + 5);
      ctx.quadraticCurveTo(x, lineY - 2, right, lineY + 4);
      ctx.lineWidth = .9;
      ctx.strokeStyle = '#e4ab7e47';
      ctx.stroke();
    }
    for (let dot = 0; dot < 85; dot++) {
      const seed = index * 761 + dot * 5;
      const px = left - 2 + grain(seed) * (w + 4);
      const py = y + 6 + grain(seed + 1) * (d - 11);
      const radius = .32 + grain(seed + 2) * 1.25;
      const color = ['#f6c28944', '#190b0a4b', '#b17c5eaa'][dot % 3];
      ellipse(ctx, color, px, py, radius, radius * .45, .22);
    }
    ctx.restore();

    for (let peg = 0; peg < 8; peg++) {
      const px = left + (peg + .5) * w / 8;
      ellipse(ctx, '#87533c', px, y + d - 2.6, 1.25, .65);
      if (peg % 2 === 0) {
        ctx.strokeStyle = '#b88154';
        ctx.beginPath();
        ctx.moveTo(px + 2, y + d + 2);
        ctx.lineTo(px + 1, y + d + 7);
        ctx.stroke();
      }
    }
    if (selected || hovered) {
      polygon(ctx, border, null, selected ? '#fff1a8' : '#f1d6a1', selected ? 2.5 : 1.65);
    }

    const stage = growthStage(bed);
    if (bed.id) {
      [0, 1, 2].forEach((offset) => {
        const px = x + (offset - 1) * (w * .255);
        const py = y + d * (.66 + (offset % 2) * .11);
        const scale = (index < 4 ? .94 : 1.03) + (offset % 2) * .11;
        ellipse(ctx, '#261b1b44', px, py + 1, 11, 2.6);
        drawCrop(ctx, bed.id, stage, px, py, scale, index * 11 + offset * 7, time);
      });
    } else {
      for (let i = 0; i < 3; i++) ellipse(ctx, '#39291f4d', x + (i - 1) * w * .255, y + d * .7, 8, 2);
    }
    if (bed.covered) {
      drawGlass(ctx, x - w * .21, y + d * .81, w * .228, phase === 'winter');
      drawGlass(ctx, x + w * .23, y + d * .75, w * .23, phase === 'winter');
    }
    if (bed.pests) drawAphids(ctx, x + w * .31, y + d * .60 - (stage >= 2 ? 13 : 2), time);
    if (bed.visited && phase !== 'winter' && !bed.covered) {
      drawBee(ctx, x + w * .35 + Math.sin(time * 2 + index) * 9,
        y - 3 + Math.sin(time * 4 + index) * 4, time + index, 1.10);
    }
    for (let i = 0; i < 3; i += 1) {
      ellipse(ctx, i < bed.fertility ? '#e2bf6a' : '#71503f', left + i * 5 + 2, y + d + 6, 1.35, 1.35);
    }
    ctx.restore();
  }

  function drawAction(ctx, effect, now, gardener) {
    if (!effect) return;
    const age = (now - effect.start) / 1000;
    if (age > 1.15 || age < 0) return;
    const { x, y, d } = planters[effect.index];
    ctx.save();
    if (effect.kind === 'water') {
      const bed = planters[effect.index];
      const aligned = gardener.index === effect.index;
      const rotation = (aligned ? gardener.pouring : Math.max(0, 1 - age / .88)) * .30;
      const startX = (aligned ? gardener.x : bed.x - bed.w / 2 - 35) + 23 + 47 * Math.cos(rotation) - 4 * Math.sin(rotation);
      const startY = (aligned ? gardener.y : bed.y + bed.d + 16) - 37 + 47 * Math.sin(rotation) + 4 * Math.cos(rotation);
      for (let i = 0; i < 29; i++) {
        const progress = age * 2.55 - i * .058;
        if (progress < 0 || progress > 1) continue;
        const targetX = x - 45 + grain(i * 17) * 108;
        const targetY = y + d * (.48 + grain(i * 29) * .35);
        const px = startX + (targetX - startX) * progress;
        const py = startY + (targetY - startY) * progress - Math.sin(progress * Math.PI) * 26;
        ellipse(ctx, i % 2 ? '#c1e7c9' : '#85c8c3', px, py, 2.7, 1.2, progress * 1.35 - .38);
      }
    } else if (effect.kind === 'bee') {
      drawBee(ctx, x - 44 + age * 125, y - 8 - Math.sin(age * 3) * 12, now / 1000, 1.5);
    } else if (effect.kind === 'ladybird') {
      drawLadybird(ctx, x - 28 + age * 50, y + 29 - Math.sin(age * 3.4) * 6);
    } else {
      const color = { harvest: '#f8df79', plant: '#c2e286', compost: '#e4ad66', grow: '#d9ed96', glass: '#f2e4bb' }[effect.kind];
      ctx.globalAlpha = 1 - age / 1.16;
      for (let i = 0; i < 16; i++) {
        const px = x + (grain(i * 13) - .5) * (38 + age * 125);
        const py = y + d * .60 - age * (22 + grain(i * 7) * 78);
        polygon(ctx, [[px, py - 4], [px + 2, py], [px, py + 3], [px - 2, py]], color);
      }
    }
    ctx.restore();
  }

  function createGardenView(canvas) {
    const ctx = canvas.getContext('2d');
    let gardenerX;
    let gardenerY;
    let previousTime;
    function paint(garden, selected, hovered, effects, now) {
      const time = now / 1000;
      const pixelRatio = Math.min(devicePixelRatio || 1, 2);
      const screenWidth = Math.round(canvas.clientWidth * pixelRatio);
      const screenHeight = Math.round(canvas.clientHeight * pixelRatio);
      if (!screenWidth || !screenHeight) return;
      if (canvas.width !== screenWidth || canvas.height !== screenHeight) {
        canvas.width = screenWidth;
        canvas.height = screenHeight;
      }
      ctx.setTransform(screenWidth / width, 0, 0, screenHeight / height, 0, 0);
      const { market: { phase }, weather } = calendar[garden.day - 1];
      drawTerrace(ctx, phase, time, weather);
      const target = planters[selected];
      const targetX = target.x - target.w / 2 - 35;
      const targetY = target.y + target.d + 16;
      const step = Math.min(1, Math.max(.03, (now - (previousTime ?? now)) / 65));
      previousTime = now;
      gardenerX = (gardenerX ?? targetX) + (targetX - (gardenerX ?? targetX)) * step;
      gardenerY = (gardenerY ?? targetY) + (targetY - (gardenerY ?? targetY)) * step;
      const lastWater = effects.findLast(effect => effect.kind === 'water' && effect.index === selected);
      const pouring = lastWater ? Math.max(0, 1 - (now - lastWater.start) / 880) : 0;
      planters.forEach((geometry, index) => {
        if (index === 4 && gardenerY < 242) drawGardener(ctx, gardenerX, gardenerY, time, pouring);
        drawRaisedBed(ctx, geometry, garden.beds[index], index === selected && !garden.outcome, index === hovered, index, phase, time);
      });
      if (gardenerY >= 242) drawGardener(ctx, gardenerX, gardenerY, time, pouring);
      if (phase === 'summer') {
        drawButterfly(ctx, 183 + Math.sin(time * .8) * 16, 100 + Math.sin(time * 2.3) * 11, time, '#ffd986');
        drawButterfly(ctx, 602 + Math.sin(time * .7 + 1) * 31, 216 + Math.sin(time * 2.6) * 8, time + .23, '#f69581');
      }
      const gardener = { index: selected, x: gardenerX, y: gardenerY, pouring };
      for (const effect of effects) drawAction(ctx, effect, now, gardener);
    }
    return paint;
  }

  Object.assign(globalThis.terrace, { planters, createGardenView });
})();
