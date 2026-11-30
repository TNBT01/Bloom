// Original bouquet drawing code supplied by the project owner, wrapped as a reusable engine.
export function createBouquet(canvas, palette) {
const ctx = canvas.getContext('2d');
const originalFlowers = [
  { x: 109, y: 165, size: 37, tilt: -.4, colors: ['#ffc5d2', '#b42655'] },
  { x: 210, y: 102, size: 39, tilt: -.15, colors: ['#e7d0ff', '#803f9f'] },
  { x: 310, y: 91, size: 34, tilt: .1, colors: ['#fff1d1', '#d68978'] },
  { x: 401, y: 160, size: 38, tilt: .37, colors: ['#ffaaa7', '#c83b56'] },
  { x: 125, y: 255, size: 33, tilt: -.27, colors: ['#ffe3c0', '#d18065'] },
  { x: 349, y: 248, size: 39, tilt: .32, colors: ['#ffd3e2', '#ab3a78'] },
  { x: 246, y: 219, size: 45, tilt: -.05, colors: ['#fff4a5', '#df813e'] }
];

const flowers = originalFlowers.map((flower, i) => ({...flower, colors: palette?.[i % palette.length] ?? flower.colors}));
const base = { x: 251, y: 485 };

const clamp = value => Math.max(0, Math.min(1, value));
const ease = value => 1 - (1 - clamp(value)) ** 3;

const dots = Array.from({length: 320}, () => [
  38 + Math.random() * 424,
  45 + Math.random() * 450,
  Math.random()
]);

function stemPoint(flower, t) {
  const u = 1 - t;

  return {
    x: u*u*base.x + 2*u*t*(base.x + (flower.x - base.x)*.72) + t*t*flower.x,
    y: u*u*base.y + 2*u*t*(base.y - 110) + t*t*flower.y
  };
}

function leaf(at, angle, amount) {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.rotate(angle);
  ctx.scale(amount, amount);

  ctx.fillStyle = '#477964';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(16, -27, 75, -8);
  ctx.quadraticCurveTo(36, 21, 0, 0);
  ctx.fill();

  ctx.strokeStyle = '#96bda0';
  ctx.lineWidth = .8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(31, -7, 65, -8);
  ctx.stroke();

  ctx.restore();
}

function petal(length, width, colors) {
  const shade = ctx.createLinearGradient(0, 2, 0, -length);

  shade.addColorStop(0, colors[1]);
  shade.addColorStop(.88, colors[0]);
  shade.addColorStop(1, '#fff3e4');

  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(0, 5);

  ctx.bezierCurveTo(-width*.7, -length*.21, -width, -length*.92, -width*.24, -length*.95);
  ctx.bezierCurveTo(-width*.04, -length*1.07, width*.78, -length, width*.7, -length*.68);
  ctx.bezierCurveTo(width*.64, -length*.39, width*.28, -length*.13, 0, 5);

  ctx.fill();
}

function blossom(flower, amount) {
  if (amount <= 0) return;

  ctx.save();
  ctx.translate(flower.x, flower.y);
  ctx.rotate(flower.tilt);
  ctx.scale(amount, amount);

  for (let layer = 0; layer < 2; layer++) {
    const count = layer ? 7 : 9;

    for (let i = 0; i < count; i++) {
      ctx.save();
      ctx.rotate(i * Math.PI * 2 / count + layer*.27);

      petal(
        flower.size * (layer ? .63 : 1) * (1 + .08*Math.sin(i*2.3)),
        flower.size * (layer ? .29 : .39),
        flower.colors
      );

      ctx.restore();
    }
  }

  for (let i = 0; i < 24; i++) {
    const radius = Math.sqrt(i / 24) * flower.size * .16;

    ctx.fillStyle = i % 3 ? '#ffd69a' : '#ffefc6';
    ctx.beginPath();
    ctx.arc(radius * Math.cos(i*2.4), radius * Math.sin(i*2.4), 1.15, 0, Math.PI*2);
    ctx.fill();
  }

  ctx.restore();
}

function ribbon(amount) {
  if (amount <= 0) return;

  ctx.save();
  ctx.globalAlpha = amount;
  ctx.translate(251, 438);

  ctx.strokeStyle = '#d69aac';
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(0, 1);
  ctx.bezierCurveTo(-80, -50, -66, 22, 0, 1);
  ctx.bezierCurveTo(75, -54, 65, 16, 0, 1);
  ctx.bezierCurveTo(-7, 20, -25, 30, -39, 31);
  ctx.moveTo(0, 1);
  ctx.bezierCurveTo(9, 22, 25, 29, 35, 44);
  ctx.stroke();

  ctx.restore();
}

function draw(elapsed) {
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 500, 540);

  for (const [x, y, glow] of dots) {
    ctx.fillStyle = `rgba(253, 205, 193, ${glow * .39 * ease(elapsed/800)})`;
    ctx.fillRect(x, y, glow > .92 ? 2 : 1, 1);
  }

  flowers.forEach((flower, i) => {
    const growth = ease((elapsed - i*95) / 1100);

    ctx.beginPath();
    ctx.moveTo(base.x, base.y);

    for (let step = 1; step <= 34; step++) {
      const point = stemPoint(flower, growth * step/34);
      ctx.lineTo(point.x, point.y);
    }

    ctx.strokeStyle = i % 2 ? '#78a38a' : '#527f6e';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.stroke();

    [.28, .47, .61].forEach((position, j) => {
      const amount = ease((growth - position)/.4) * (.65 + .12*((i+j)%3));

      if (amount > 0) {
        leaf(
          stemPoint(flower, position),
          (i+j)%2 ? -1.04 - .08*i : -2.45 + .12*j,
          amount
        );
      }
    });
  });

  flowers.forEach((flower, i) => {
    blossom(flower, ease((elapsed - 820 - i*160) / 1100));
  });

  ribbon(ease((elapsed - 1600) / 760));

  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = 'rgba(15, 10, 19, .18)';

  for (let y = 1; y < 540; y += 3) {
    ctx.fillRect(0, y, 500, .8);
  }

  ctx.globalCompositeOperation = 'source-over';
}
return { draw };
}
