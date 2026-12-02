(() => {
  const ink = '#463129';

  function shape(ctx, fill, path, edge = ink, width = 1) {
    const outline = new Path2D(path);
    ctx.fillStyle = fill;
    ctx.fill(outline);
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = width;
      ctx.stroke(outline);
    }
  }

  function stroke(ctx, color, width, path) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(new Path2D(path));
  }

  function oval(ctx, x, y, rx, ry, fill, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function drawCan(ctx, pouring) {
    ctx.save();
    ctx.translate(23, -37);
    ctx.rotate(pouring * .30);
    stroke(ctx, '#2b4b48', 4.6, 'M-1 4 C-15 -7 -16 26 -2 21');
    stroke(ctx, '#79afa0', 1.7, 'M-2 4 C-13 -6 -15 25 -2 20');
    shape(ctx, '#538b85', 'M20 14 Q29 13 35 5 L42 1 L44 7 Q34 13 29 22 L21 23 Z', '#2c504c');
    shape(ctx, '#c4b26f', 'M37 2 L40 -2 L49 2 L47 8 L42 9 Z', '#3c5245');
    shape(ctx, '#437b76', 'M-2 6 Q9 1 22 5 L25 21 Q24 29 10 30 Q-4 28 -5 23 Z', '#2c504c', 1.3);
    shape(ctx, '#70a394', 'M0 8 Q7 6 12 8 L13 27 Q4 27 -3 23 Z', null);
    oval(ctx, 10, 6, 12, 3.3, '#a0b89e');
    oval(ctx, 10, 6, 8, 1.7, '#2a4b46');
    stroke(ctx, '#b9c5a3', 1.3, 'M-3 22 Q9 28 23 23 M1 11 L0 19');
    ctx.restore();
  }

  function drawGardener(ctx, x, y, time, watering = 0, direction = 1) {
    ctx.save();
    ctx.translate(x, y);
    oval(ctx, 8, 2, 30, 5, '#59402e44', -.07);
    oval(ctx, 5, 0, 17, 3, '#59402e33', -.04);
    ctx.scale(direction, 1);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const sway = Math.sin(time * 2.6) * .7;
    ctx.translate(0, sway);

    shape(ctx, '#50554b', 'M-9 -30 L2 -29 L0 -10 L-6 -3 L-14 -5 Z');
    shape(ctx, '#313638', 'M1 -30 L12 -29 L15 -9 L11 -3 L3 -4 Z');
    shape(ctx, '#774a35', 'M-14 -9 L-5 -8 L-5 -2 Q-4 2 -14 2 L-21 1 Q-22 -4 -14 -5 Z');
    shape(ctx, '#875b40', 'M4 -9 L14 -10 L16 -5 L23 -3 Q25 1 20 2 L6 2 Q3 1 4 -9 Z');
    stroke(ctx, '#c18b66', 1, 'M-19 -1 L-8 0 M9 0 L21 0');
    shape(ctx, '#d0a064', 'M-13 -62 Q-1 -68 11 -61 Q17 -49 15 -27 Q1 -22 -15 -29 L-17 -47 Z');
    shape(ctx, '#c68a54', 'M-15 -53 L-22 -43 L-17 -28 L-10 -30 L-13 -43 L-7 -50 Z');
    shape(ctx, '#416c5c', 'M-11 -61 L-6 -63 L-3 -50 L7 -50 L9 -63 L14 -59 L12 -45 L16 -26 Q-1 -20 -17 -27 L-12 -49 Z', '#364e40', 1.2);
    shape(ctx, '#5f8971', 'M-10 -48 L9 -48 L10 -37 Q4 -34 -7 -36 Z', '#33584c', .8);
    shape(ctx, '#4c7864', 'M-13 -34 Q1 -28 14 -33 L15 -26 Q1 -22 -15 -27 Z', null);
    stroke(ctx, '#a7b18a', 1, 'M-7 -44 L-6 -38 Q1 -36 7 -39 M-10 -31 Q-3 -27 4 -28 M-10 -57 L-8 -51 M11 -57 L10 -52');
    oval(ctx, -8, -50, 1.5, 1.5, '#ebc278');
    oval(ctx, 10, -50, 1.5, 1.5, '#ebc278');
    shape(ctx, '#f0c289', 'M8 -60 Q14 -62 18 -53 L19 -47 L24 -43 L20 -38 L11 -45 L7 -54 Z', '#8b593b');
    shape(ctx, '#b77a52', 'M19 -46 L25 -42 L29 -43 L31 -39 L27 -36 L21 -37 L17 -42 Z', '#6f4836');
    shape(ctx, '#b77a52', 'M-6 -68 L8 -69 L9 -61 Q5 -56 -4 -59 Z', '#6c4936');
    shape(ctx, '#452e29', 'M-10 -84 Q-19 -81 -16 -70 L-18 -64 Q-12 -61 -6 -66 L-2 -76 L8 -84 Z');
    shape(ctx, '#c88b5b', 'M-9 -82 Q0 -88 11 -80 L13 -75 L17 -72 L13 -70 Q13 -63 6 -62 Q-3 -62 -7 -69 L-11 -73 Z', '#704734');
    stroke(ctx, '#683e2d', 1.05, 'M9 -75 L10.3 -74.3 M10 -67 L13 -68');
    oval(ctx, 6, -69, 2.3, 1.2, '#e2a273');
    shape(ctx, '#d9a658', 'M-13 -84 L-11 -93 Q0 -100 10 -93 L14 -84 Z', '#81583d');
    shape(ctx, '#b86d47', 'M-13 -86 Q0 -82 13 -87 L14 -83 Q0 -78 -14 -82 Z', '#8b513b', .8);
    shape(ctx, '#edc777', 'M-21 -82 Q-13 -86 1 -85 Q17 -86 22 -81 Q20 -77 1 -77 Q-18 -77 -21 -81 Z', '#81583d', 1.05);
    stroke(ctx, '#f9da89', 1, 'M-9 -92 Q0 -96 8 -92 M-16 -82 Q0 -80 16 -82');
    stroke(ctx, '#af804a', .65, 'M-7 -92 L-8 -87 M-3 -94 L-3 -87 M2 -94 L3 -87 M7 -93 L9 -88 M-15 -81 L-13 -79 M-11 -81 L-9 -79 M-6 -80 L-4 -78 M0 -80 L1 -78 M6 -80 L7 -78 M12 -81 L13 -79');
    drawCan(ctx, watering);
    shape(ctx, '#c88b5b', 'M22 -43 Q25 -45 29 -43 L30 -40 L27 -38 L23 -39 Z', '#80553e', .75);
    ctx.restore();
  }

  Object.assign(globalThis.terrace, { drawGardener });
})();
