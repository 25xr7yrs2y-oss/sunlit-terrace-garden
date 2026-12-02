(() => {
'use strict';

const WIDTH = 880;
const HEIGHT = 350;
const terracePaintings = new Map();

const COLORWAYS = {
  sun: {
    sky: ['#a9bfbc', '#f7d9a9', '#ffdea0'], sun: '#fff0b5', mist: '#fed3a4',
    sea: ['#81a6a2', '#658e8e'], ridges: ['#8ba1a0', '#758f87', '#526f65'],
    stone: ['#dba879', '#ad704f', '#e6b88a'], floor: ['#cf9a70', '#bb7e5c', '#895746'],
    masonry: ['#f4c895', '#b97957', '#8e5545'], leaf: ['#293f31', '#45603a', '#717744', '#a1a15a'], petal: ['#a44760', '#ce6273', '#eb9a91']
  },
  rain: {
    sky: ['#738c91', '#a6b5af', '#ded4b0'], sun: '#f3d49e', mist: '#bfc6aa',
    sea: ['#709b95', '#456f77'], ridges: ['#8a9d98', '#718a85', '#43675f'],
    stone: ['#c1a78b', '#846b5e', '#d0b497'], floor: ['#a98e76', '#8c7568', '#695859'],
    masonry: ['#cdaf8c', '#9e7868', '#70554f'], leaf: ['#223b35', '#396052', '#5d7860', '#819772'], petal: ['#7a4660', '#b76179', '#d48d9b']
  },
  heat: {
    sky: ['#c9b495', '#f7c68c', '#f6dc9f'], sun: '#fff4b0', mist: '#ffd695',
    sea: ['#90a298', '#7d9692'], ridges: ['#a7a08b', '#918e73', '#6d785c'],
    stone: ['#e9b47c', '#b77649', '#f5c690'], floor: ['#e0a776', '#c18352', '#975b42'],
    masonry: ['#f7cb8e', '#c4814c', '#a95d43'], leaf: ['#3b4c2d', '#616a37', '#8b8542', '#b6a455'], petal: ['#ac4d53', '#d46964', '#f39b83']
  },
  dusk: {
    sky: ['#857e92', '#d5928a', '#fac69b'], sun: '#ffdc98', mist: '#e9ae99',
    sea: ['#8b8e94', '#626f87'], ridges: ['#9a8e97', '#837986', '#596c69'],
    stone: ['#c59880', '#955f59', '#dfa98c'], floor: ['#ad7968', '#93645f', '#674951'],
    masonry: ['#dbad8d', '#a76962', '#794e58'], leaf: ['#293b35', '#425947', '#6c7550', '#959158'], petal: ['#994c62', '#c57183', '#eb9d99']
  }
};

function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function polygon(ctx, points, fill, stroke, width = 1) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}

function line(ctx, points, color, width = 1) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function oval(ctx, x, y, radiusX, radiusY, color, angle = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, angle, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function gradient(ctx, x1, y1, x2, y2, colors) {
  const fade = ctx.createLinearGradient(x1, y1, x2, y2);
  colors.forEach((color, index) => fade.addColorStop(index / (colors.length - 1), color));
  return fade;
}

function ridge(ctx, coordinates, bottom, color) {
  ctx.beginPath();
  ctx.moveTo(coordinates[0][0], bottom);
  ctx.lineTo(...coordinates[0]);
  for (let index = 1; index < coordinates.length - 1; index++) {
    const [x, y] = coordinates[index];
    const [nextX, nextY] = coordinates[index + 1];
    ctx.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
  }
  ctx.lineTo(...coordinates.at(-1));
  ctx.lineTo(coordinates.at(-1)[0], bottom);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function paintSky(ctx, palette, phase) {
  const random = seeded(38414);
  ctx.fillStyle = gradient(ctx, 0, 0, 0, 86, palette.sky);
  ctx.fillRect(0, 0, WIDTH, 100);
  const centerX = phase === 'dusk' ? 654 : 673;
  const centerY = phase === 'dusk' ? 61 : phase === 'heat' ? 30 : 35;
  const glow = ctx.createRadialGradient(centerX, centerY, 4, centerX, centerY, 71);
  glow.addColorStop(0, `${palette.sun}dd`);
  glow.addColorStop(0.35, `${palette.sun}71`);
  glow.addColorStop(1, `${palette.sun}00`);
  oval(ctx, centerX, centerY, 71, 71, glow);
  oval(ctx, centerX, centerY, 14, 14, `${palette.sun}${phase === 'rain' ? '3f' : 'f2'}`);

  for (const [x, y, length, depth] of [[92, 27, 107, 8], [292, 24, 95, 6], [431, 47, 72, 5], [588, 12, 52, 5], [750, 48, 113, 7]]) {
    const tones = ['#fff2c327', '#fff2ce35', '#fff8d641'];
    for (let index = 0; index < 16; index++) {
      const shift = random() - 0.5;
      oval(ctx, x + shift * length, y + random() * depth, (1 - Math.abs(shift)) * length * (0.45 + random() * 0.4), 0.4 + random() * 1.9, tones[Math.floor(random() * tones.length)]);
    }
  }

  if (phase !== 'rain') {
    for (const [x, y, size] of [[458, 35, 4.8], [470, 30, 3.5], [480, 33, 4.2], [492, 29, 2.9]]) {
      ctx.beginPath();
      ctx.moveTo(x - size, y - 0.8);
      ctx.quadraticCurveTo(x - size / 2, y - 2.5, x, y + 1.1);
      ctx.quadraticCurveTo(x + size / 2, y - 2.7, x + size, y - 1.2);
      ctx.strokeStyle = '#77585f9c';
      ctx.lineWidth = 0.76;
      ctx.stroke();
    }
  }
}

function paintBay(ctx, palette, phase) {
  const random = seeded(22366);
  ctx.fillStyle = gradient(ctx, 0, 76, 0, 141, palette.sea);
  ctx.fillRect(0, 76, WIDTH, 72);
  ridge(ctx, [[262, 82], [324, 75], [353, 66], [385, 68], [410, 62], [426, 64], [451, 77], [492, 82]], 84, `${palette.ridges[0]}9b`);
  ridge(ctx, [[558, 78], [597, 74], [638, 71], [661, 65], [684, 67], [713, 55], [736, 57], [768, 63], [792, 54], [827, 54], [857, 48], [880, 51]], 84, `${palette.ridges[0]}ab`);
  ridge(ctx, [[726, 85], [770, 77], [786, 76], [823, 66], [849, 69], [880, 62]], 89, `${palette.ridges[1]}9f`);
  for (let index = 0; index < 670; index++) {
    const y = 81 + random() * 67;
    const x = random() * WIDTH;
    const size = 0.65 + random() * (y - 56) * 0.23;
    const litCenter = phase === 'dusk' ? 650 : 672;
    const reflected = Math.abs(x - litCenter) < 11 + (y - 78) * 1.25;
    ctx.fillStyle = reflected ? '#ffeabd77' : index % 3 === 0 ? '#e4d4b341' : '#d4d8bb29';
    ctx.fillRect(x, y, size, index % 7 ? 0.6 : 1.2);
  }
  for (const [x, y, scale] of [[517, 101, 0.65], [609, 111, 0.83], [756, 97, 0.5]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    polygon(ctx, [[-8, 0], [10, 0], [6, 2.6], [-5, 2.6]], '#67584c');
    polygon(ctx, [[0, -15], [-1.4, -2], [-8, -2]], '#fbddb1');
    polygon(ctx, [[1.1, -12], [1.7, -2], [7, -2]], '#f1c291');
    line(ctx, [[-14, 4], [11, 4]], '#ffe1b797', 0.8);
    ctx.restore();
  }
}

function cypress(ctx, x, y, height, color) {
  ctx.fillStyle = '#614d3c';
  ctx.fillRect(x - 0.32, y - height * 0.3, 0.64, height * 0.33);
  ctx.beginPath();
  ctx.moveTo(x, y - height);
  ctx.bezierCurveTo(x - height * 0.17, y - height * 0.63, x - height * 0.16, y - height * 0.12, x, y - height * 0.08);
  ctx.bezierCurveTo(x + height * 0.15, y - height * 0.15, x + height * 0.14, y - height * 0.68, x, y - height);
  ctx.fillStyle = color;
  ctx.fill();
}

function villa(ctx, x, y, width, height, wall, roof) {
  ctx.fillStyle = '#4b60587a';
  ctx.fillRect(x + 0.9, y + 1.1, width, height);
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = '#a56b5674';
  ctx.fillRect(x + width * 0.81, y, width * 0.19, height);
  polygon(ctx, [[x - 1.4, y + 0.5], [x + width * 0.38, y - width * 0.34], [x + width + 1.2, y + 0.5]], roof);
  for (let row = 0; row < 2; row++) {
    for (let column = 0; column < 2; column++) {
      ctx.fillStyle = '#685d51c7';
      ctx.fillRect(x + width * (0.24 + column * 0.36), y + height * (0.21 + row * 0.33), Math.max(0.7, width * 0.11), Math.max(0.9, height * 0.13));
    }
  }
}

function paintCoastalVillage(ctx, palette) {
  const random = seeded(55584);
  ridge(ctx, [[0, 60], [38, 40], [69, 42], [106, 33], [145, 50], [175, 52], [215, 64], [239, 68], [268, 79], [310, 88], [355, 94], [390, 96], [414, 96], [436, 101], [455, 101]], 111, palette.ridges[0]);
  ridge(ctx, [[0, 69], [39, 63], [68, 52], [99, 57], [130, 59], [157, 65], [205, 74], [226, 82], [252, 83], [285, 91], [314, 92], [343, 98], [373, 102], [399, 106], [438, 106]], 111, palette.ridges[1]);
  ridge(ctx, [[0, 74], [45, 67], [79, 73], [107, 69], [135, 76], [167, 78], [217, 88], [235, 93], [267, 94], [296, 100], [315, 107], [353, 110], [394, 110]], 123, palette.ridges[2]);
  polygon(ctx, [[0, 58], [41, 47], [65, 62], [101, 65], [147, 80], [97, 73], [45, 72], [25, 83], [0, 87]], '#baae885b');
  polygon(ctx, [[7, 87], [43, 82], [87, 90], [120, 87], [165, 101], [207, 104], [160, 105], [115, 99], [77, 103], [47, 97], [0, 98]], '#b9ad7555');
  for (let index = 0; index < 245; index++) {
    const x = random() * 396;
    const crest = 65 + x * 0.11;
    const y = crest + Math.pow(random(), 0.8) * (122 - crest);
    const length = 0.6 + random() * 7;
    line(ctx, [[x, y], [x + length, y + length * 0.23]], index % 2 ? '#edc1933f' : '#374f4b3c', 0.63);
  }
  for (let index = 0; index < 32; index++) {
    const x = 33 + random() * 305;
    const y = 77 + x * 0.088 + random() * 14;
    cypress(ctx, x, y, 3.8 + random() * 8.2, index % 3 ? `${palette.leaf[0]}b9` : `${palette.leaf[2]}a6`);
  }
  const buildings = [
    [90, 70, 13, 10], [106, 76, 10, 8], [120, 75, 12, 11], [133, 81, 8, 8], [159, 83, 10, 11], [172, 83, 12, 12],
    [191, 86, 10, 6], [209, 89, 11, 12], [228, 93, 8, 10], [240, 91, 10, 12], [252, 97, 12, 10], [276, 100, 10, 8],
    [110, 89, 13, 12], [126, 91, 10, 11], [143, 90, 13, 13], [162, 98, 9, 11], [181, 96, 12, 11], [197, 101, 11, 9],
    [215, 104, 7, 9], [228, 108, 12, 6], [254, 108, 10, 7], [287, 106, 10, 9], [300, 111, 15, 6], [321, 112, 9, 5]
  ];
  const plaster = ['#e0ad7b', '#f7d19c', '#d58f6d', '#efd0aa', '#c89178', '#f5ba8a'];
  const roof = ['#a76d57', '#8a574d', '#bd7959'];
  for (const [index, building] of buildings.entries()) villa(ctx, ...building, plaster[index % plaster.length], roof[index % roof.length]);
  ctx.fillStyle = '#e6b888';
  ctx.fillRect(199, 75, 5.6, 15);
  polygon(ctx, [[198, 75.5], [201.8, 70.5], [205.6, 75.5]], '#9e6550');
  ctx.fillStyle = '#6c6254';
  ctx.fillRect(201.1, 77.8, 1.4, 3.3);
  line(ctx, [[202, 70.8], [202, 68]], '#836654', 0.7);
}

function paintFlagstones(ctx, palette, phase) {
  const random = seeded(54676);
  const floor = gradient(ctx, 420, 147, 422, HEIGHT, palette.floor);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 135, WIDTH, HEIGHT - 135);
  const rows = [149, 163, 182, 205, 235, 273, 319, 373];
  const perspectiveX = (logical, y) => 454 + (logical - 454) * (0.49 + (y - 150) / 225);
  for (let row = 0; row < rows.length - 1; row++) {
    const front = rows[row + 1];
    const back = rows[row];
    const offset = row % 2 * 42;
    for (let index = -7; index < 17; index++) {
      const left = index * 91 + offset;
      const right = left + 91;
      const nearLeft = perspectiveX(left, front);
      const nearRight = perspectiveX(right, front);
      if (nearRight < -90 || nearLeft > 970) continue;
      const points = [[perspectiveX(left, back), back], [perspectiveX(right, back), back], [nearRight, front], [nearLeft, front]];
      const fill = random() > 0.55 ? '#f9d3a426' : random() > 0.62 ? '#f5a57720' : '#663d411c';
      polygon(ctx, points, fill);
      line(ctx, [points[3], points[0], points[1]], '#603d392c', 1.45);
      line(ctx, [[nearLeft + 2, front - 1.2], [nearRight - 1, front - 1.2]], '#ffd2a547', 0.75);
      for (let dot = 0; dot < 6; dot++) {
        const y = back + 1 + random() * (front - back - 2);
        const logical = left + 5 + random() * 81;
        ctx.fillStyle = dot % 3 ? '#5c423134' : '#ffe5bb70';
        ctx.fillRect(perspectiveX(logical, y), y, 0.7 + random() * 2.9, dot % 3 ? 0.65 : 1.2);
      }
    }
  }
  if (phase === 'rain') {
    for (const [x, y, radius] of [[149, 263, 39], [367, 199, 33], [470, 330, 74], [686, 225, 50], [800, 289, 61]]) {
      oval(ctx, x, y, radius, radius * 0.133, '#58697051');
      oval(ctx, x + 5, y + 1.5, radius * 0.75, radius * 0.07, '#c1d3bf30');
      line(ctx, [[x - radius * 0.64, y - 1], [x + radius * 0.39, y - 1]], '#e0d3ac43', 0.85);
    }
  } else {
    polygon(ctx, [[0, 146], [102, 148], [260, 321], [162, 350], [0, 350]], '#44363216');
    polygon(ctx, [[820, 144], [880, 157], [880, 350], [626, 350]], '#f5bc6e1b');
  }
}

function paintBalustrade(ctx, palette) {
  const random = seeded(2365);
  ctx.fillStyle = '#5a4c3e48';
  ctx.fillRect(0, 145, WIDTH, 12);
  ctx.fillStyle = gradient(ctx, 0, 138, 0, 151, [palette.stone[2], palette.stone[0], palette.stone[1]]);
  ctx.fillRect(0, 139, WIDTH, 12);
  ctx.fillStyle = '#6a46338c';
  ctx.fillRect(0, 149, WIDTH, 2.5);
  for (let x = 10; x < WIDTH; x += 26) {
    const shaft = gradient(ctx, x - 6, 0, x + 6, 0, [palette.stone[1], palette.stone[0], palette.stone[2], palette.stone[1]]);
    ctx.beginPath();
    ctx.moveTo(x - 6, 118);
    ctx.lineTo(x + 6, 118);
    ctx.bezierCurveTo(x + 4, 124, x + 0.8, 127, x + 4.5, 131);
    ctx.lineTo(x + 6, 139);
    ctx.lineTo(x - 6, 139);
    ctx.bezierCurveTo(x - 2.2, 134, x - 2.8, 126, x - 4.5, 124);
    ctx.closePath();
    ctx.fillStyle = shaft;
    ctx.fill();
    line(ctx, [[x - 7, 121], [x + 7, 121]], '#fff0bd63');
    line(ctx, [[x - 7, 138], [x + 7, 138]], '#78513e7f');
  }
  ctx.fillStyle = gradient(ctx, 0, 104, 0, 120, [palette.stone[2], palette.stone[0], palette.stone[1]]);
  ctx.fillRect(0, 108, WIDTH, 12);
  ctx.fillStyle = '#ffe6b589';
  ctx.fillRect(0, 107, WIDTH, 2.5);
  ctx.fillStyle = '#61473799';
  ctx.fillRect(0, 117.5, WIDTH, 2.3);
  for (const x of [39, 191, 343, 495, 647, 799]) {
    const column = gradient(ctx, x - 11, 0, x + 12, 0, [palette.stone[1], palette.stone[2], palette.stone[0], palette.stone[1]]);
    ctx.fillStyle = column;
    ctx.fillRect(x - 10, 107, 21, 43);
    ctx.fillRect(x - 13, 143, 27, 8);
    ctx.fillRect(x - 13, 105, 27, 6);
    polygon(ctx, [[x - 14, 104.9], [x - 9, 102], [x + 8, 102], [x + 14, 104.9]], palette.stone[2]);
    line(ctx, [[x - 9, 112], [x - 9, 142]], '#ffe3b86d', 1.2);
    line(ctx, [[x + 10, 111], [x + 10, 142]], '#624c4277', 1.15);
    line(ctx, [[x - 6, 131], [x + 4, 131], [x + 7, 135]], '#8c624e59', 0.74);
  }
  for (let index = 0; index < 380; index++) {
    const x = random() * WIDTH;
    const y = random() < 0.62 ? 108 + random() * 10 : 142 + random() * 7;
    ctx.fillStyle = index % 2 ? '#fbe8b945' : '#6e494242';
    ctx.fillRect(x, y, 0.4 + random() * 3, 0.45 + random() * 0.7);
  }
}

function paintPot(ctx, x, y, width, height, palette) {
  oval(ctx, x + width * 0.18, y + height, width * 0.72, height * 0.16, '#352a2549');
  const clay = gradient(ctx, x - width / 2, y, x + width / 2, y, [palette.masonry[2], palette.masonry[1], '#bb7656', palette.masonry[2]]);
  ctx.beginPath();
  ctx.moveTo(x - width * 0.47, y);
  ctx.bezierCurveTo(x - width * 0.43, y + height * 0.48, x - width * 0.42, y + height * 0.91, x - width * 0.24, y + height);
  ctx.quadraticCurveTo(x, y + height * 1.08, x + width * 0.24, y + height);
  ctx.bezierCurveTo(x + width * 0.4, y + height * 0.91, x + width * 0.44, y + height * 0.44, x + width * 0.47, y);
  ctx.closePath();
  ctx.fillStyle = clay;
  ctx.fill();
  oval(ctx, x, y, width * 0.51, height * 0.14, palette.masonry[0]);
  oval(ctx, x, y - 0.9, width * 0.4, height * 0.087, '#5b4336');
  for (const [offset, color] of [[0.19, '#713f385f'], [0.23, '#f6c3927d'], [0.77, '#703f366b'], [0.82, '#efae8184']]) {
    const size = width * (0.46 - offset * 0.17);
    line(ctx, [[x - size, y + height * offset], [x - size * 0.49, y + height * offset + 2.4], [x + size * 0.49, y + height * offset + 2.4], [x + size, y + height * offset]], color, 1.2);
  }
}

function drawBranch(ctx, coordinates, shadow, highlight, strength) {
  ctx.beginPath();
  ctx.moveTo(...coordinates[0]);
  ctx.bezierCurveTo(...coordinates[1], ...coordinates[2], ...coordinates[3]);
  ctx.strokeStyle = shadow;
  ctx.lineWidth = strength;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.save();
  ctx.translate(-strength * 0.18, -strength * 0.14);
  ctx.beginPath();
  ctx.moveTo(...coordinates[0]);
  ctx.bezierCurveTo(...coordinates[1], ...coordinates[2], ...coordinates[3]);
  ctx.strokeStyle = highlight;
  ctx.lineWidth = strength * 0.27;
  ctx.stroke();
  ctx.restore();
}

function paintOrangeTree(ctx, palette) {
  const random = seeded(25365);
  const root = [45, 260];
  paintPot(ctx, root[0], root[1], 66, 43, palette);
  const shadow = '#534533';
  const highlight = '#c19667';
  drawBranch(ctx, [root, [56, 231], [42, 212], [50, 155]], shadow, highlight, 6.5);
  drawBranch(ctx, [[47, 219], [28, 203], [29, 177], [8, 160]], shadow, highlight, 3.9);
  drawBranch(ctx, [[47, 204], [67, 196], [70, 179], [93, 159]], shadow, highlight, 3.6);
  drawBranch(ctx, [[49, 183], [40, 151], [48, 142], [43, 118]], shadow, highlight, 2.7);
  drawBranch(ctx, [[57, 191], [78, 183], [86, 185], [97, 176]], shadow, highlight, 2.3);
  const boughs = [[10, 161, 22, 23], [26, 146, 30, 23], [45, 130, 35, 28], [66, 145, 30, 26], [88, 159, 24, 23], [65, 172, 31, 29], [38, 180, 29, 24], [13, 182, 22, 15]];
  for (const [index, [centerX, centerY, width, height]] of boughs.entries()) {
    for (let leaf = 0; leaf < 90; leaf++) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random());
      const x = centerX + Math.cos(angle) * width * distance;
      const y = centerY + Math.sin(angle) * height * distance;
      const color = palette.leaf[(Math.floor(random() * 3.2) + (leaf > 69 ? 1 : 0)) % 4];
      leafBlade(ctx, x, y, 2.5 + random() * 6, angle + 0.2, color, leaf > 72);
      if (leaf % 21 === 0 && index % 3 !== 0) {
        const size = 2.4 + random() * 2.8;
        oval(ctx, x, y + 1, size, size * 0.94, '#a75338');
        oval(ctx, x - 0.55, y - 0.12, size * 0.89, size * 0.87, '#e48a47');
        oval(ctx, x - 1.4, y - 1.7, size * 0.38, size * 0.26, '#ffd591');
      }
    }
  }
}

function leafBlade(ctx, x, y, length, angle, color, vein = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(-length * 0.46, 0);
  ctx.quadraticCurveTo(-length * 0.015, -length * 0.55, length * 0.64, 0);
  ctx.quadraticCurveTo(length * 0.01, length * 0.3, -length * 0.46, 0);
  ctx.fillStyle = color;
  ctx.fill();
  if (vein) line(ctx, [[-length * 0.28, 0], [length * 0.34, -length * 0.025]], '#efe2a65c', 0.45);
  ctx.restore();
}

function paintDoorway(ctx, palette) {
  const random = seeded(22683);
  const wall = gradient(ctx, 813, 20, 880, 280, [palette.masonry[2], palette.masonry[0], palette.masonry[1]]);
  ctx.fillStyle = wall;
  ctx.fillRect(818, 0, 62, 272);
  polygon(ctx, [[805, 0], [821, 0], [821, 272], [810, 263]], palette.masonry[1]);
  line(ctx, [[815, 0], [815, 265]], '#ffddab76', 2.4);
  let row = 0;
  for (let y = 7; y < 269; y += 11 + random() * 6) {
    line(ctx, [[817, y], [842, y + 0.7], [880, y - 0.5]], '#86594d58', 1);
    line(ctx, [[820, y + 1.45], [880, y + 0.65]], '#ffdbac52', 0.8);
    const x = 830 + row % 3 * 9 + random() * 6;
    line(ctx, [[x, y], [x, y + 11]], '#81564b64', 0.9);
    row++;
  }
  ctx.beginPath();
  ctx.moveTo(847, 245);
  ctx.lineTo(847, 95);
  ctx.ellipse(884, 95, 37, 40, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(921, 245);
  ctx.closePath();
  ctx.fillStyle = '#4a4d43';
  ctx.fill();
  ctx.strokeStyle = palette.masonry[2];
  ctx.lineWidth = 3.7;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = gradient(ctx, 846, 76, 897, 246, ['#46534a', '#64644d', '#444d43']);
  ctx.fillRect(847, 54, 76, 192);
  for (let x = 851; x < 903; x += 8) {
    line(ctx, [[x, 55], [x + 0.5, 249]], '#322f2d80');
    line(ctx, [[x + 1.3, 55], [x + 1.7, 249]], '#c1a7754c', 0.7);
  }
  line(ctx, [[847, 106], [886, 106]], '#2f3a36', 4);
  line(ctx, [[847, 109], [886, 109]], '#97916a85', 0.9);
  line(ctx, [[847, 192], [886, 192]], '#2f3a36', 4);
  oval(ctx, 872, 152, 2.6, 4.1, '#ab8a5f');
  ctx.restore();
  polygon(ctx, [[830, 242], [880, 242], [880, 263], [823, 263]], palette.masonry[1]);
  polygon(ctx, [[827, 248], [880, 248], [880, 258], [821, 258]], palette.masonry[0]);
  polygon(ctx, [[820, 258], [880, 258], [880, 267], [819, 267]], palette.masonry[1]);
}

function paintLantern(ctx, palette, phase) {
  const x = 817;
  const y = 161;
  const color = '#4f4539';
  if (phase === 'dusk' || phase === 'rain') {
    const glow = ctx.createRadialGradient(x, y + 7, 2, x, y + 7, 36);
    glow.addColorStop(0, '#ffbf6272');
    glow.addColorStop(1, '#ffbf6200');
    oval(ctx, x, y + 7, 36, 36, glow);
  }
  line(ctx, [[821, 142], [813, 142], [809, 146], [811, 150], [817, 150], [817, y - 7]], color, 1.8);
  line(ctx, [[821, 143], [814, 144], [811, 146]], `${palette.masonry[0]}96`, 0.7);
  polygon(ctx, [[x - 6, y], [x, y - 8], [x + 7, y], [x + 4.2, y + 12], [x - 4.2, y + 12]], '#665545', color, 1.2);
  polygon(ctx, [[x - 4, y + 1], [x + 5, y + 1], [x + 2.5, y + 10], [x - 2.5, y + 10]], phase === 'dusk' || phase === 'rain' ? '#ffd889' : '#e0ad73');
  line(ctx, [[x, y + 1], [x + 0.5, y + 10]], color, 0.8);
  line(ctx, [[x - 4.2, y + 12], [x + 5.2, y + 12]], '#2d3328', 1.2);
  oval(ctx, x + 0.6, y + 14, 1.1, 1.8, color);
}

function paintBougainvillea(ctx, palette) {
  const random = seeded(93374);
  const shadow = '#4b4439';
  const highlight = '#a57c65';
  drawBranch(ctx, [[860, 299], [887, 213], [823, 156], [840, -9]], shadow, highlight, 5);
  drawBranch(ctx, [[862, 211], [835, 183], [866, 120], [881, 76]], shadow, highlight, 3.7);
  drawBranch(ctx, [[835, 114], [819, 106], [814, 90], [796, 59]], shadow, highlight, 2.9);
  drawBranch(ctx, [[834, 76], [822, 70], [820, 39], [807, 20]], shadow, highlight, 2.8);
  drawBranch(ctx, [[833, 47], [851, 27], [841, 12], [862, -8]], shadow, highlight, 2.9);
  paintPot(ctx, 860, 299, 52, 39, palette);
  const sprays = [[811, 12, 29, 22], [851, 7, 34, 25], [868, 33, 31, 27], [822, 46, 30, 26], [806, 68, 20, 22], [833, 83, 19, 23], [876, 93, 24, 24], [860, 123, 13, 24], [853, 153, 14, 18], [851, 175, 13, 18], [852, 280, 19, 20], [869, 281, 18, 24]];
  for (const [index, [centerX, centerY, width, height]] of sprays.entries()) {
    for (let leaf = 0; leaf < 62; leaf++) {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random());
      const x = centerX + Math.cos(angle) * width * radius;
      const y = centerY + Math.sin(angle) * height * radius;
      leafBlade(ctx, x, y, 2.7 + random() * 6.1, angle, palette.leaf[Math.floor(random() * 4)], leaf % 4 === 0);
      if (leaf % (index < 8 ? 2 : 5) === 0) {
        const size = 1.2 + random() * 2.65;
        for (let petal = 0; petal < 3; petal++) {
          const lobe = petal * Math.PI * 2 / 3 + angle;
          oval(ctx, x + size * Math.cos(lobe), y + size * Math.sin(lobe), size * 0.9, size * 0.59, palette.petal[(petal + leaf) % 3], lobe);
        }
        oval(ctx, x, y, 0.71, 0.63, '#f7d59a');
      }
    }
  }
}

function paintBreezyHerbs(ctx, palette) {
  const random = seeded(63354);
  for (const [x, y, width, height, reach, color] of [[91, 278, 21, 14, 21, '#d2b5b3'], [13, 303, 25, 18, 26, '#ccb0be'], [797, 305, 29, 19, 36, '#e9c69a']]) {
    paintPot(ctx, x, y, width, height, palette);
    for (let index = 0; index < 24; index++) {
      const length = reach * (0.45 + random() * 0.55);
      const spread = (random() - 0.5) * width * 1.32;
      const start = x + (random() - 0.5) * width * 0.67;
      const tipX = start + spread;
      const tipY = y - length;
      line(ctx, [[start, y], [start + spread * 0.3, y - length * 0.65], [tipX, tipY]], palette.leaf[index % 3], 0.82);
      leafBlade(ctx, start + spread * 0.38, y - length * 0.55, 4 + random() * 2.3, spread > 0 ? -0.82 : -2.08, palette.leaf[(index + 1) % 4]);
      leafBlade(ctx, start + spread * 0.66, y - length * 0.77, 3.4 + random() * 2.4, spread > 0 ? 0.05 : 2.8, palette.leaf[(index + 2) % 4]);
      if (index % 2 === 0) {
        oval(ctx, tipX - 0.58, tipY + 0.9, 1.53, 2.5, color, -0.59);
        oval(ctx, tipX + 0.6, tipY + 1.5, 1.05, 1.8, '#986c88', 0.47);
      }
    }
  }
}

function paintFallenPetals(ctx, palette) {
  const random = seeded(51946);
  for (let index = 0; index < 48; index++) {
    const right = index > 16;
    const depth = random();
    const x = right ? 817 + (random() - 0.48) * (35 + depth * 54) : random() * (66 + depth * 25);
    const y = (right ? 244 : 264) + depth * (right ? 105 : 84);
    const length = 0.9 + 1.9 * depth;
    const tone = right ? palette.petal[index % 3] : palette.leaf[index % 4];
    const angle = random() * Math.PI * 2;
    oval(ctx, x + 0.5, y + 1, length, length * 0.21, '#65453a66', angle);
    oval(ctx, x, y, length, length * 0.34, tone, angle);
  }
  for (const [x, y] of [[19, 316], [80, 276], [67, 316]]) {
    oval(ctx, x + 1.5, y + 2.4, 4.7, 2.03, '#59423167');
    oval(ctx, x, y, 3.6, 3.25, '#ce7347');
    oval(ctx, x - 0.9, y - 1.1, 2.3, 1.75, '#ed9d57');
    oval(ctx, x - 0.97, y - 2.6, 1.1, 0.7, palette.leaf[1]);
  }
}

function addPaperGrain(ctx) {
  const random = seeded(911893);
  for (let index = 0; index < 4750; index++) {
    const x = random() * WIDTH;
    const y = random() * HEIGHT;
    ctx.fillStyle = index % 3 ? '#fff0c313' : '#38293a1b';
    ctx.fillRect(x, y, 0.4 + random() * 1.25, 0.4 + random() * 0.9);
  }
}

function composeTerrace(phase) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * 2;
  canvas.height = HEIGHT * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  const palette = COLORWAYS[phase];
  paintSky(ctx, palette, phase);
  paintBay(ctx, palette, phase);
  paintCoastalVillage(ctx, palette);
  paintFlagstones(ctx, palette, phase);
  paintBalustrade(ctx, palette);
  paintDoorway(ctx, palette);
  paintLantern(ctx, palette, phase);
  paintFallenPetals(ctx, palette);
  paintOrangeTree(ctx, palette);
  paintBougainvillea(ctx, palette);
  paintBreezyHerbs(ctx, palette);
  addPaperGrain(ctx);
  return canvas;
}

function drawTerrace(ctx, phase = 'sun', time = 0) {
  if (!Object.hasOwn(COLORWAYS, phase)) phase = 'sun';
  if (!terracePaintings.has(phase)) terracePaintings.set(phase, composeTerrace(phase));
  ctx.drawImage(terracePaintings.get(phase), 0, 0, WIDTH, HEIGHT);
  if (phase === 'rain') {
    ctx.save();
    for (let index = 1; index <= 41; index++) {
      const x = (index * 173 - time * (19 + index % 3) % WIDTH + WIDTH) % WIDTH;
      const y = (index * 67 + time * (83 + index % 7) % HEIGHT) % HEIGHT;
      const length = 3 + index % 6;
      line(ctx, [[x, y], [x - 1.7, y + length]], index % 4 ? '#dcddd053' : '#f7e2c482', 0.57);
    }
    ctx.restore();
  }
}

(globalThis.terrace ??= {}).drawTerrace = drawTerrace;
})();
