(() => {
'use strict';

const CROPS = [
  { id: 'radish', name: 'Ruby Radish', short: 'Radish', days: 2, points: 6, color: '#c74f63', dryTolerance: 1 },
  { id: 'tomato', name: 'Gold Tomato', short: 'Tomato', days: 3, points: 10, color: '#e59a2d', dryTolerance: 1 },
  { id: 'squash', name: 'Sun Squash', short: 'Squash', days: 4, points: 16, color: '#d9813d', dryTolerance: 2 },
  { id: 'basil', name: 'Velvet Basil', short: 'Basil', days: 2, points: 7, color: '#96618c', dryTolerance: 1 },
];

const LEAF = {
  radish: ['#274c34', '#589744', '#b6c660', '#d9cb79'],
  tomato: ['#24493b', '#4a853f', '#93aa48', '#c5c875'],
  squash: ['#25493c', '#448960', '#9ab76e', '#d6cb8a'],
  basil: ['#472e50', '#82436d', '#bd7492', '#e6a1a1'],
};

function outline(ctx, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function oval(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function leaf(ctx, x, y, angle, length, breadth, colors, lobed = false) {
  const [dark, green, light, vein] = colors;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const wash = ctx.createLinearGradient(2, breadth, length * .72, -breadth);
  wash.addColorStop(0, dark);
  wash.addColorStop(.41, green);
  wash.addColorStop(.9, light);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  if (lobed) {
    ctx.bezierCurveTo(length * .12, -breadth * .32, length * .10, -breadth * .95, length * .29, -breadth * .82);
    ctx.quadraticCurveTo(length * .22, -breadth * .44, length * .43, -breadth * .68);
    ctx.quadraticCurveTo(length * .58, -breadth * 1.24, length * .71, -breadth * .74);
    ctx.quadraticCurveTo(length * .67, -breadth * .51, length, -breadth * .21);
    ctx.quadraticCurveTo(length * .90, breadth * .50, length * .69, breadth * .63);
    ctx.quadraticCurveTo(length * .53, breadth * .27, length * .50, breadth * .63);
    ctx.quadraticCurveTo(length * .35, breadth * 1.02, length * .26, breadth * .54);
    ctx.quadraticCurveTo(length * .13, breadth * .42, 0, 0);
  } else {
    ctx.bezierCurveTo(length * .22, -breadth * .93, length * .58, -breadth * 1.14, length, -breadth * .23);
    ctx.bezierCurveTo(length * .70, breadth * .25, length * .40, breadth * 1.04, 0, 0);
  }
  ctx.closePath();
  ctx.fillStyle = wash;
  ctx.fill();
  outline(ctx, dark, .65);

  ctx.beginPath();
  ctx.moveTo(.65, 0);
  ctx.quadraticCurveTo(length * .47, -breadth * .22, length * .93, -breadth * .22);
  for (const fraction of [.27, .48, .67]) {
    ctx.moveTo(length * fraction, -breadth * .14);
    ctx.quadraticCurveTo(length * (fraction + .12), -breadth * .28, length * (fraction + .15), -breadth * .57);
    ctx.moveTo(length * fraction, -breadth * .14);
    ctx.quadraticCurveTo(length * (fraction + .12), breadth * .1, length * (fraction + .09), breadth * .42);
  }
  ctx.globalAlpha = .63;
  outline(ctx, vein, .55);
  ctx.beginPath();
  for (const fraction of [.35, .46, .57, .68, .79]) {
    ctx.moveTo(length * fraction, -breadth * .49);
    ctx.lineTo(length * (fraction + .035), -breadth * .56);
  }
  ctx.globalAlpha = .46;
  outline(ctx, light, .45);
  ctx.restore();
}

function stalk(ctx, height, bend, color, shine) {
  ctx.beginPath();
  ctx.moveTo(-.75, 1);
  ctx.bezierCurveTo(-1, -height * .34, bend * .22, -height * .65, bend, -height);
  outline(ctx, color, 2.2);
  ctx.beginPath();
  ctx.moveTo(-.10, -2);
  ctx.quadraticCurveTo(bend * .10, -height * .53, bend + .35, -height + .3);
  outline(ctx, shine, .65);
}

function fruit(ctx, x, y, radius, colors, shape = 1) {
  const orb = ctx.createRadialGradient(x - radius * .34, y - radius * .43, radius * .06, x, y, radius * 1.05);
  orb.addColorStop(0, colors[0]);
  orb.addColorStop(.52, colors[1]);
  orb.addColorStop(1, colors[2]);
  oval(ctx, x, y, radius, radius * shape, orb);
  outline(ctx, colors[2], .65);
  ctx.beginPath();
  ctx.moveTo(x - radius * .5, y - radius * .40);
  ctx.quadraticCurveTo(x - radius * .42, y - radius * .58, x - radius * .21, y - radius * .61);
  outline(ctx, colors[0], 1);
}

function radishRoot(ctx, x, y, size, cut = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  const wash = ctx.createLinearGradient(-6, -4, 6, 9);
  wash.addColorStop(0, '#fda5a4');
  wash.addColorStop(.3, '#e65b73');
  wash.addColorStop(.75, '#a4355a');
  wash.addColorStop(1, '#efd1ba');
  ctx.beginPath();
  ctx.moveTo(-2, -6);
  ctx.bezierCurveTo(6, -8, 9, -3, 7, 2);
  ctx.bezierCurveTo(5, 6, 0, 8, 0, 10);
  ctx.bezierCurveTo(-2, 6, -8, 5, -8, -1);
  ctx.quadraticCurveTo(-8, -6, -2, -6);
  ctx.fillStyle = wash;
  ctx.fill();
  outline(ctx, '#87334c', .65);
  ctx.beginPath();
  ctx.moveTo(-5.5, -1.9);
  ctx.quadraticCurveTo(-4, -4.8, -1.1, -4.4);
  outline(ctx, '#ffc1ad', .9);
  if (cut) {
    ctx.beginPath();
    ctx.moveTo(0, 8.2);
    ctx.quadraticCurveTo(.3, 11.5, -2.5, 12.6);
    outline(ctx, '#e4ac9b', .9);
  }
  ctx.restore();
}

function tomatoFruit(ctx, x, y, radius) {
  fruit(ctx, x, y, radius, ['#fff0a4', '#edaf3f', '#bb5427'], .91);
  leaf(ctx, x, y - radius * .72, -2.94, radius * .73, radius * .24, LEAF.tomato);
  leaf(ctx, x, y - radius * .73, -.33, radius * .83, radius * .24, LEAF.tomato);
  ctx.beginPath();
  ctx.moveTo(x, y - radius * .74);
  ctx.lineTo(x + radius * .08, y - radius * 1.17);
  outline(ctx, '#55703b', .85);
}

function squashFruit(ctx, x, y, radius) {
  const orange = ['#ffd47a', '#eb8d35', '#ab4424'];
  for (const rib of [-.64, -.34, .66, .36, 0]) {
    fruit(ctx, x + radius * rib, y - radius * Math.abs(rib) * .1, radius * .53, orange, 1.38 - Math.abs(rib) * .3);
  }
  ctx.beginPath();
  ctx.moveTo(x - radius * .17, y - radius * .60);
  ctx.lineTo(x - radius * .09, y - radius * .97);
  ctx.lineTo(x + radius * .29, y - radius * 1.05);
  outline(ctx, '#4b6836', radius * .26);
  outline(ctx, '#8d9c56', radius * .09);
}

function bloom(ctx, x, y, radius, petal, edge, pollen) {
  for (let index = 0; index < 5; index++) {
    const angle = index * Math.PI * .4 - Math.PI / 2;
    const px = x + Math.cos(angle) * radius * .55;
    const py = y + Math.sin(angle) * radius * .55;
    oval(ctx, px, py, radius * .53, radius * .48, edge);
    oval(ctx, px - .17, py - .23, radius * .43, radius * .36, petal);
  }
  oval(ctx, x, y, radius * .34, radius * .31, pollen);
}

function sprout(ctx, id, sway) {
  const colors = LEAF[id];
  const height = id === 'tomato' ? 20 : 15;
  const spread = id === 'squash' ? 15 : 11;
  stalk(ctx, height, sway, colors[0], colors[3]);
  leaf(ctx, sway * .6, -height + 3, -2.7, spread, spread * .45, colors);
  leaf(ctx, sway * .7, -height + 2, -.41, spread + 1, spread * .46, colors);
  leaf(ctx, sway, -height + 2, -1.59, spread * .72, spread * .32, colors);
}

function radishPlant(ctx, stage, sway) {
  const size = stage === 2 ? .82 : 1;
  if (stage > 1) radishRoot(ctx, 0, -1, stage === 3 ? 1.10 : .49);
  ctx.scale(size, size);
  stalk(ctx, 29, sway + 2, '#3d623d', '#a8bc5d');
  leaf(ctx, -1, -4, -2.49, 23, 8.5, LEAF.radish, true);
  leaf(ctx, 0, -11, -.78, 24, 7.6, LEAF.radish, true);
  leaf(ctx, sway + .2, -11, -1.92, 29, 7, LEAF.radish, true);
  leaf(ctx, sway + 1.5, -22, -1.20, 18, 5.8, LEAF.radish);
  leaf(ctx, .5, -2, -.35, 13, 5.6, LEAF.radish);
}

function tomatoPlant(ctx, stage, sway) {
  const size = stage === 2 ? .80 : 1;
  ctx.scale(size, size);
  stalk(ctx, 45, sway - 2, '#335f3e', '#96a655');
  for (const [y, side, spread] of [[-13, -1, 18], [-20, 1, 18], [-29, -1, 14], [-36, 1, 13]]) {
    ctx.beginPath();
    ctx.moveTo(0, y + 3);
    ctx.quadraticCurveTo(side * 5, y + 1, side * spread, y - 6);
    outline(ctx, '#466f3c', 1.2);
    for (const position of [.29, .56, .81]) {
      const stemX = side * spread * position;
      const stemY = y + 3 - 9 * position;
      leaf(ctx, stemX, stemY, side === 1 ? -1.2 : -2.1, 9 - position * 3, 3.2, LEAF.tomato, true);
      leaf(ctx, stemX, stemY, side === 1 ? .42 : 2.5, 10 - position * 4, 3.0, LEAF.tomato, true);
    }
  }
  leaf(ctx, sway - 2, -42, -1.35, 10, 3.6, LEAF.tomato, true);
  if (stage === 3) {
    tomatoFruit(ctx, -7, -24, 5.9);
    tomatoFruit(ctx, 7, -15, 7.4);
    tomatoFruit(ctx, -4, -10, 6.2);
  } else {
    bloom(ctx, 8, -23, 3.3, '#fff0a2', '#cb983a', '#d17b33');
    bloom(ctx, -6, -18, 2.8, '#ffdc78', '#cb983a', '#ac6429');
  }
}

function squashPlant(ctx, stage, sway) {
  const size = stage === 2 ? .79 : 1;
  ctx.scale(size, size);
  stalk(ctx, 27, sway - 4, '#416744', '#a6b875');
  leaf(ctx, -1, -5, -2.68, 26, 9.6, LEAF.squash, true);
  leaf(ctx, 1, -6, -.44, 27, 10.4, LEAF.squash, true);
  leaf(ctx, -4, -10, -1.97, 29, 10.9, LEAF.squash, true);
  leaf(ctx, sway, -9, -1.21, 31, 11.3, LEAF.squash, true);
  if (stage === 3) {
    squashFruit(ctx, 2, -7, 11.3);
  } else {
    bloom(ctx, 6, -10, 5.2, '#ffd477', '#db8d41', '#b66c29');
  }
}

function basilPlant(ctx, stage, sway) {
  const size = stage === 2 ? .79 : 1;
  ctx.scale(size, size);
  stalk(ctx, 39, sway + 1, '#673659', '#cf888f');
  for (const [height, length, angle] of [[8, 23, .47], [19, 20, .73], [29, 15, .91], [37, 12, 1.17]]) {
    leaf(ctx, sway * height / 42, -height, -Math.PI + angle, length, length * .30, LEAF.basil);
    leaf(ctx, sway * height / 42, -height + 1, -angle, length - 2, length * .27, LEAF.basil);
  }
  if (stage === 3) {
    for (const [x, y, r] of [[0, -48, 1.8], [-2, -44, 1.9], [3, -42, 1.8], [-1, -40, 1.5]]) {
      bloom(ctx, sway + x + 1, y, r, '#f2b1be', '#aa6f9a', '#ffe1ba');
    }
  }
}

const PLANTS = { radish: radishPlant, tomato: tomatoPlant, squash: squashPlant, basil: basilPlant };

function drawCrop(ctx, id, stage, x, y, scale = 1, variation = 0, time = 0) {
  if (!PLANTS[id]) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.scale(variation % 2 ? -1 : 1, 1);
  const sway = Math.sin(time * 1.5 + variation * 2.17) * 1.7;
  oval(ctx, 0, 1.5, stage === 0 ? 6.5 : 11.4, 2.7, '#3824195e');
  if (stage <= 0) {
    oval(ctx, -3.5, 0, 1.25, .78, '#edbc78');
    oval(ctx, 0, -1.1, 1.45, .95, '#f5cf90');
    oval(ctx, 3.2, .25, 1.16, .81, '#d6975c');
  } else if (stage === 1) {
    sprout(ctx, id, sway);
  } else {
    PLANTS[id](ctx, Math.min(stage, 3), sway);
  }
  ctx.restore();
}

function drawHarvest(ctx, id, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (id === 'radish') {
    ctx.rotate(.36);
    radishRoot(ctx, 0, 2, .85, true);
    leaf(ctx, 0, -2, -2.12, 10, 3.4, LEAF.radish, true);
    leaf(ctx, 0, -2, -1.03, 11, 3.4, LEAF.radish, true);
  } else if (id === 'tomato') {
    tomatoFruit(ctx, 0, .6, 8.7);
  } else if (id === 'squash') {
    squashFruit(ctx, 0, 2, 8.8);
  } else if (id === 'basil') {
    ctx.rotate(-.28);
    stalk(ctx, 12, -2, '#673659', '#cf888f');
    leaf(ctx, 0, 8, -2.12, 17, 4.8, LEAF.basil);
    leaf(ctx, 0, 7, -.84, 18, 4.9, LEAF.basil);
    leaf(ctx, -1, 1, -1.68, 11, 4.0, LEAF.basil);
    ctx.beginPath();
    ctx.moveTo(-2.7, 5.7);
    ctx.quadraticCurveTo(-.8, 7.3, 2.8, 7.2);
    outline(ctx, '#e4b274', 1.5);
  }
  ctx.restore();
}

Object.assign(globalThis.terrace ??= {}, { CROPS, drawCrop, drawHarvest });
})();
