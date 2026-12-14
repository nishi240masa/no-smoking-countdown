const canvas = document.getElementById('confetti');
const COLORS = ['#ff8a00', '#e8001c', '#f4f1ea', '#39ff7a'];

/** Rain confetti over the whole screen for `duration` ms. */
export function confetti(duration = 3000) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width = innerWidth, h = canvas.height = innerHeight;
  const pieces = Array.from({ length: 180 }, () => ({
    x: Math.random() * w, y: -20 - Math.random() * h, size: 6 + Math.random() * 8,
    vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 3,
    angle: Math.random() * 6, spin: (Math.random() - .5) * .3,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  }));
  const end = Date.now() + duration;

  (function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const p of pieces) {
      p.x += p.vx; p.y += p.vy; p.angle += p.spin;
      if (p.y > h + 20 && Date.now() < end) { p.y = -20; p.x = Math.random() * w; }
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.angle);
      ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    }
    if (Date.now() < end || pieces.some(p => p.y < h + 20)) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, w, h);
  })();
}
