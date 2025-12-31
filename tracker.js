
function bestGrid(n) {
  let best = { r: n, c: 1, diff: n - 1 };
  const maxR = Math.ceil(Math.sqrt(n));
  for (let r = 1; r <= maxR; r++) {
    const c = Math.ceil(n / r), d = Math.abs(r - c);
    if (r * c >= n && d < best.diff) best = { r, c, diff: d };
  }
  return best;
}

function getState() {
  const name = localStorage.getItem('trackerName') || 'Manish';
  const task = localStorage.getItem('trackerTask') || 'Design';
  const total = parseInt(localStorage.getItem('trackerDays') || '17', 10);
  const startISO = localStorage.getItem('trackerStartDate') || new Date().toISOString();

  const start = new Date(startISO);
  const today = new Date();
  const toMid = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const passed = Math.max(0, Math.floor((toMid(today) - toMid(start)) / 86400000));
  const left = Math.max(0, total - passed);

  return { name, task, total, passed, left };
}

function drawDashboard() {
  const { name, task, total, passed, left } = getState();

  const FRAME_W = 692;
  const FONT_HEAD = '400 56px "Denton", serif', FONT_HEAD_B = '700 56px "Denton", serif';
  const LABEL_H = 24, GAP1 = 96, GAP2 = 60;
  const RATIO = 0.1, BASE_SIZE = 80, BASE_GAP = 8;

  // header baselines
  const y1 = LABEL_H + GAP1 + 56;
  const y2 = y1 + 56 + 8;  // 8px between lines
  // grid start: fixed 60px gap after second line (header to matrix)
  const yGrid = y2 + GAP2;

  // determine tile sizes
  let rows, cols, tileW, tileH, gapX, gapY, radius;
  const count = Math.max(1, total);
  if (count >= 11 && count <= 22) {
    cols = Math.ceil(Math.sqrt(count));
    rows = Math.ceil(count / cols);
    tileW = tileH = BASE_SIZE;
    gapX = gapY = BASE_GAP * (5 / cols);
    radius = BASE_SIZE * 0.15;
  } else {
    const g = bestGrid(count);
    rows = g.r;
    cols = g.c;
    tileW = 432 / (cols + RATIO * (cols - 1));
    gapX = tileW * RATIO;
    tileH = 432 / (rows + RATIO * (rows - 1));
    gapY = tileH * RATIO;
    radius = Math.min(tileW, tileH) * 0.15;
  }

  // compute mesh dims
  const meshW = cols * tileW + (cols - 1) * gapX;
  const meshH = rows * tileH + (rows - 1) * gapY;

  // set canvas
  const canvas = document.getElementById('dashboard');
  const canvasH = yGrid + meshH;
  canvas.width = FRAME_W;
  canvas.height = canvasH;

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, FRAME_W, canvasH);

  // draw header
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#141414';
  const part1 = `Hi ${name}, `;
  const part2 = `${left} ${left === 1 ? 'day' : 'days'}`;
  const part3 = ' left';
  ctx.font = FONT_HEAD;
  const headerWidth =
    ctx.measureText(part1).width +
    ctx.measureText(part2).width +
    ctx.measureText(part3).width;
  let x = (FRAME_W - headerWidth) / 2;
  ctx.font = FONT_HEAD;
  ctx.fillText(part1, x, y1);
  x += ctx.measureText(part1).width;
  ctx.font = FONT_HEAD_B;
  ctx.fillText(part2, x, y1);
  x += ctx.measureText(part2).width;
  ctx.font = FONT_HEAD;
  ctx.fillText(part3, x, y1);

  // subheadline
  ctx.font = FONT_HEAD;
  const subPrefix = 'to complete ';
  const subWidth = ctx.measureText(subPrefix).width + ctx.measureText(task).width;
  const xSub = (FRAME_W - subWidth) / 2;
  ctx.fillText(subPrefix, xSub, y2);
  ctx.font = FONT_HEAD_B;
  ctx.fillText(task, xSub + ctx.measureText(subPrefix).width, y2);

  // draw grid
  for (let i = 0; i < count; i++) {
    const rI = Math.floor(i / cols), cI = i % cols;
    const px = (FRAME_W - meshW) / 2 + cI * (tileW + gapX);
    const py = yGrid + rI * (tileH + gapY);
    ctx.fillStyle = i < passed ? 'lightgreen' : '#E5E7EB';
    ctx.beginPath();
    ctx.moveTo(px + radius, py);
    ctx.lineTo(px + tileW - radius, py);
    ctx.quadraticCurveTo(px + tileW, py, px + tileW, py + radius);
    ctx.lineTo(px + tileW, py + tileH - radius);
    ctx.quadraticCurveTo(px + tileW, py + tileH, px + tileW - radius, py + tileH);
    ctx.lineTo(px + radius, py + tileH);
    ctx.quadraticCurveTo(px, py + tileH, px, py + tileH - radius);
    ctx.lineTo(px, py + radius);
    ctx.quadraticCurveTo(px, py, px + radius, py);
    ctx.closePath();
    ctx.fill();
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    await Promise.all([
      document.fonts.load('400 56px "Denton"'),
      document.fonts.load('700 56px "Denton"')
    ]);
  } catch (e) {
    // If loading fails, fallback will be used.
  }
  drawDashboard();
});
