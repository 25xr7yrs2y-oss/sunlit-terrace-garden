(() => {
  function fillEllipse(ctx, x, y, rx, ry, color, rotation = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawGlass(ctx, x, bottom, radius, winter) {
    const rise = radius * .75;
    const pane = new Path2D();
    pane.moveTo(x - radius, bottom);
    pane.bezierCurveTo(x - radius, bottom - rise * 1.25, x + radius, bottom - rise * 1.25, x + radius, bottom);
    pane.quadraticCurveTo(x, bottom + 5, x - radius, bottom);
    const light = ctx.createLinearGradient(x - radius, bottom - rise, x + radius, bottom + 4);
    light.addColorStop(0, winter ? '#c8dbcd88' : '#eaf4d780');
    light.addColorStop(.38, '#f9eaba12');
    light.addColorStop(.72, winter ? '#f8c45b40' : '#acccaa19');
    light.addColorStop(1, winter ? '#f7b95292' : '#e7cf927a');
    ctx.fillStyle = light;
    ctx.fill(pane);
    ctx.strokeStyle = winter ? '#fae1a0b5' : '#f8efceb0';
    ctx.lineWidth = 1.3;
    ctx.stroke(pane);
    ctx.beginPath();
    ctx.moveTo(x - radius * .68, bottom - rise * .55);
    ctx.quadraticCurveTo(x - radius * .39, bottom - rise * .90, x + radius * .13, bottom - rise * .88);
    ctx.moveTo(x - radius * .64, bottom - rise * .44);
    ctx.quadraticCurveTo(x - radius * .44, bottom - rise * .65, x - radius * .20, bottom - rise * .73);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#fff9dc9c';
    ctx.stroke();
    fillEllipse(ctx, x, bottom + 1, radius, 2.0, '#ded1a36e');
    fillEllipse(ctx, x, bottom - rise * .98, 4.5, 2.6, winter ? '#ecd195' : '#c2c5a0');
    fillEllipse(ctx, x + 1, bottom - rise * 1.01, 2.2, 1.1, '#fff4c3');
  }

  function flightTrail(ctx, x, y, time, color) {
    ctx.beginPath();
    ctx.moveTo(x - 16, y + 7);
    ctx.bezierCurveTo(x - 24, y - 8, x - 12, y + Math.sin(time) * 4, x - 6, y + 3);
    ctx.strokeStyle = color;
    ctx.lineWidth = .9;
    ctx.setLineDash([1.4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawBee(ctx, x, y, time, scale = 1) {
    flightTrail(ctx, x, y, time, '#fff0b9b9');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const wings = .8 + Math.abs(Math.sin(time * 27)) * 3;
    fillEllipse(ctx, -2.6, -2.5, 4.5, wings, '#fff5dbe6', -.55);
    fillEllipse(ctx, 1.4, -2.8, 4.3, wings, '#fff8e5c7', .48);
    fillEllipse(ctx, -1, 1.2, 5.4, 3.3, '#f1af39', -.15);
    ctx.strokeStyle = '#4a3322';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-3.5, -1.3);
    ctx.quadraticCurveTo(-1.9, 1.1, -3.4, 3.6);
    ctx.moveTo(-.4, -1.4);
    ctx.quadraticCurveTo(1.0, .9, -.5, 3.5);
    ctx.stroke();
    fillEllipse(ctx, 4, .3, 1.9, 2.2, '#473127');
    ctx.restore();
  }

  function drawLadybird(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-.32);
    fillEllipse(ctx, 0, 1, 6, 3, '#2a252655');
    fillEllipse(ctx, 0, 0, 5.5, 4.15, '#d94a3a');
    fillEllipse(ctx, 4.6, -.3, 2.1, 2.7, '#35282a');
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(4, -.2);
    ctx.strokeStyle = '#4a2522';
    ctx.lineWidth = .8;
    ctx.stroke();
    for (const [dx, dy] of [[-2, -2], [.9, 1.8], [-3.2, 1.6]]) {
      fillEllipse(ctx, dx, dy, 1.0, .85, '#3f2728');
    }
    ctx.restore();
  }

  function drawAphids(ctx, x, y, time) {
    for (let i = 0; i < 5; i += 1) {
      const xx = x + Math.sin(i * 37.1) * 9 + Math.sin(time * 1.9 + i) * 1.5;
      const yy = y + Math.cos(i * 5.7) * 6;
      fillEllipse(ctx, xx, yy, 1.9, 1.4, '#b8bc69', -.7);
      fillEllipse(ctx, xx + 1.1, yy - .9, .9, .8, '#4b5839');
    }
  }

  function drawButterfly(ctx, x, y, time, tint) {
    const flap = .24 + .76 * Math.abs(Math.sin(time * 12));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(.15 * Math.sin(time * 4));
    fillEllipse(ctx, -3.5 * flap, -1, 4.5 * flap, 4.8, tint, -.48);
    fillEllipse(ctx, 3.5 * flap, -1, 4.5 * flap, 4.8, tint, .48);
    fillEllipse(ctx, -2.6 * flap, 2, 2.7 * flap, 3.0, '#ecc37b', -.4);
    fillEllipse(ctx, 2.6 * flap, 2, 2.7 * flap, 3.0, '#ecc37b', .4);
    fillEllipse(ctx, 0, 0, .85, 2.6, '#613e30');
    ctx.restore();
  }

  Object.assign(globalThis.terrace, { drawGlass, drawBee, drawLadybird, drawAphids, drawButterfly });
})();
