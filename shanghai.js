// The original print uses a 1100 × 640 drawing area, with the shoreline at y = 444.
const scene = document.querySelector('.skyline');
const canvas = scene.querySelector('canvas');
const ctx = canvas.getContext('2d');
const ferry = new Image();
ferry.src = 'assets/ferry.webp';
const gulls = [[286,136,1.02,-.42], [232,173,.65,-.12], [310,167,.6,-.25],
  [243,129,.48,-.35], [334,111,.8,.2], [356,90,.44,-.26], [266,187,.41,.12]];
const { sin, cos, PI, min, max } = Math;
const ripples = [];
let time = 0;

function flock() {
  ctx.fillStyle = '#191d20';
  for (const [start, y, scale, bank] of gulls) {
    const x = 140 + (start - 140 + time * (13 + scale * 3)) % 450;
    const phase = time * 9 + start;
    const beat = max(0, sin(time * 1.5 + start));
    const elbow = 4 + 4 * beat * sin(phase);
    const tip = 6 + 10 * beat * sin(phase - .65);
    ctx.save();
    ctx.globalAlpha = min(1, (x - 140) / 110, (590 - x) / 70) * (.54 + scale * .42);
    ctx.translate(x, y + sin(x / 48) * 12 - 1.4 * beat * sin(phase));
    ctx.rotate(bank * .7 + .16 * cos(x / 48));
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.moveTo(-13, 2 - tip);
    ctx.quadraticCurveTo(-6, -elbow - 1, 0, -1);
    ctx.quadraticCurveTo(5, -elbow - 3, 13, -tip);
    ctx.quadraticCurveTo(6, -elbow, 1, 1);
    ctx.lineTo(-1, 2);
    ctx.quadraticCurveTo(-6, 1 - elbow, -13, 2 - tip);
    ctx.fill();
    ctx.restore();
  }
}

function boat(start, waterline, size, speed) {
  const x = ((start + time * speed) % 1300 + 1300) % 1300;
  const swell = time * 2.3 + waterline;
  ctx.save();
  ctx.translate(x, waterline + size * sin(swell));
  ctx.scale(-Math.sign(speed) * size, size);
  ctx.globalAlpha = min(1, max(0, (x - 100) / 200));
  ctx.rotate(.014 * sin(swell + 1));
  if (ferry.naturalWidth) ctx.drawImage(ferry, -62, -46, 124, 48);
  for (let i = 0; i < 60; i++) {
    const d = (i * 19 + time * 24) % 110;
    ctx.fillStyle = i % 3 ? '#24252375' : '#fff';
    ctx.fillRect(d - 56, i * 7 % 12 + sin(i + swell), 4 + i % 15, .9);
    ctx.fillStyle = '#ffffffe0';
    ctx.fillRect(d + 48, i % 9 + d * .05, 2 + i % 20, .8);
  }
  ctx.restore();
}

function river() {
  for (let i = 0; i < 210; i++) {
    const y = i * 59 % 180;
    const light = sin(time * 2.5 + i * 17);
    const red = i % 4 === 0;
    const x = red ? 427 + sin(i * 42) * y * .5 : 180 + i * 137 % 920;
    ctx.fillStyle = red ? '#ec4925' : '#fff';
    ctx.globalAlpha = (1 + light) * (red ? .17 : .47);
    ctx.fillRect(x + 6 * cos(i + time), 448 + y + light, 3 + (1 + light) * (i % 14), 1.2);
  }
  for (const {x, y, born} of ripples) {
    const age = time - born;
    if (age > 1.6) continue;
    ctx.globalAlpha = .65 * (1 - age / 1.6);
    ctx.strokeStyle = '#464642';
    ctx.beginPath();
    ctx.ellipse(x, y, 4 + age * 48, 1 + age * 9, 0, 0, 2 * PI);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  boat(500, 458, .32, 4);
  boat(848, 467, .56, -7);
  boat(343, 516, 1.04, 14);
}

function paint() {
  ctx.clearRect(0, 0, 1100, 640);
  flock();
  river();
}

const motion = document.querySelector('#motion');
let visible = false;
let frame, last;
function tick(now) {
  time += min(.05, (now - last) / 1000);
  last = now;
  paint();
  frame = requestAnimationFrame(tick);
}
function syncScene() {
  cancelAnimationFrame(frame);
  motion.hidden = reduced.matches;
  if (visible && !document.hidden && !reduced.matches && !motion.classList.contains('paused')) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}

motion.addEventListener('click', () => {
  const paused = motion.classList.toggle('paused');
  motion.dataset.label = paused ? '播放风景动画' : '暂停风景动画';
  motion.dataset.en = paused ? 'Play scenery' : 'Pause scenery';
  motion.title = document.documentElement.lang === 'en' ? motion.dataset.en : motion.dataset.label;
  syncScene();
});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncScene();
}).observe(scene);
new ResizeObserver(([entry]) => {
  const scale = min(2, max(1, entry.contentRect.width * devicePixelRatio / 1100));
  canvas.width = 1100 * scale;
  canvas.height = 640 * scale;
  ctx.scale(scale, scale);
  paint();
}).observe(scene);
ferry.onload = paint;
reduced.addEventListener('change', syncScene);
document.addEventListener('visibilitychange', syncScene);

function ripple(event) {
  if (motion.hidden || motion.classList.contains('paused') || time - ripples.at(-1)?.born < .16) return;
  const bounds = canvas.getBoundingClientRect();
  const x = (event.clientX - bounds.left) * 1100 / bounds.width;
  const y = (event.clientY - bounds.top) * 640 / bounds.height;
  if (y < 464 || x < 190) return;
  ripples.push({x, y, born: time});
  if (ripples.length > 10) ripples.shift();
}
scene.parentElement.addEventListener('pointermove', ripple);
scene.parentElement.addEventListener('pointerdown', ripple);
