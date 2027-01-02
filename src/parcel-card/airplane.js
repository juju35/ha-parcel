// A ten-second decorative flight behind the native status and actions.
function parcelFlightDrawing(canvas) {
  const c = canvas.getContext('2d');
  if (!c?.roundRect) return null;
  let night = false;
  const clamp = (t) => Math.max(0, Math.min(1, t)),
    ease = (t) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t));
  const col = (paint) => {
    c.fillStyle = paint;
    c.fill();
  };
  function box(x, y, w, h, paint, r = 0) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    col(paint);
  }
  function dot(x, y, r, paint) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    col(paint);
  }
  function path(d, paint) {
    c.fillStyle = paint;
    c.fill(new Path2D(d));
  }
  function at(x, y, s, fn) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    fn();
    c.restore();
  }
  function pack(x, y, k) {
    at(x, y, k, () => {
      box(-6, -5, 12, 10, '#b87130', 1);
      box(-6, -5, 12, 8, '#e5a152', 1);
      box(-1.3, -5, 2.6, 5, '#fff0bf');
      box(2, 1, 3, 2, '#fff4cd');
    });
  }
  function house(x, y, w, paint, roof, door) {
    box(x, y, w, 82 - y, paint, 1);
    if (night) box(x, y, w, 82 - y, '#0d1d4680', 1);
    box(x + w * 0.68, y - 10, 4, 10, roof);
    path(`M${x - 2} ${y + 1} l${w / 2 + 2} -11 l${w / 2 + 2} 11Z`, roof);
    for (let i = 0; i < 2; i++) {
      const a = x + 4 + i * (w - 14);
      box(a, y + 5, 6, 9, '#fff');
      box(a + 1, y + 6, 4, 7, night ? '#ffd36b' : '#bfe5f6');
      box(a + 2.6, y + 6, 1, 7, '#fff');
      box(a, y + 9, 6, 1, '#fff');
    }
    box(x + w / 2 - 4, 68, 9, 14, door, 1);
    dot(x + w / 2 + 2, 75, 1, '#fff7b2');
  }
  function plane(x, y, k, a, gear) {
    at(x, y, k, () => {
      c.rotate(a);
      path('M-18 0L-27 -17L-20 -17L2 1Z', '#397bad');
      if (gear > 0)
        for (const u of [-12, 19]) {
          const axle = 5 + 7 * gear;
          box(u, 5, 1.8, axle - 5, '#415468');
          dot(u + 1, axle, 3, '#29394c');
          dot(u + 1, axle, 1, '#d7e5ed');
        }
      path(
        'M-34 -3 L-42 -19 Q-42 -21 -39 -21 L-34 -21 L-21 -6 H15 Q23 -6 28 -1 L34 3 Q36 9 23 9 H-17 Q-33 8 -34 -3Z',
        '#6390ab',
      );
      path(
        'M-34 -4 L-42 -19 Q-42 -21 -39 -21 L-34 -21 L-21 -6 H15 Q23 -6 28 -1 L34 3 Q36 6 23 6 H-17 Q-33 5 -34 -4Z',
        '#fff',
      );
      path('M-34 -4L-42 -20L-35 -20L-22 -5Z', '#f3933f');
      path('M17 -5L22 -4L28 0L19 0Z', '#214262');
      for (let i = -21; i < 10; i += 5) box(i, -2.5, 3, 3, '#407baa', 1);
      box(10, -4, 6, 9, '#9cc1d7', 1);
      box(11, -3, 4, 8, '#e0f6ff');
      path('M-10 2 L-29 12 L-19 12 L6 2Z', '#3185bd');
      box(-12, 6, 12, 6, '#176896', 3);
      box(-4, 6, 3, 6, '#94d4ed', 1);
    });
  }
  function truck(x, k, loaded, bob) {
    at(x, 81, k, () => {
      box(0, -8, 45, 5, '#0e698e', 2);
      at(0, bob, 1, () => {
        box(0, -28, 30, 22, '#accee2', 2);
        box(0, -29, 30, 20, '#ffffff', 2);
        box(0, -11, 30, 2, '#f29a42');
        path('M30 -21 H37 L46 -12 V-5 H30Z', '#0889c7');
        path('M33 -19 H36 L42 -13 H33Z', '#c6efff');
        box(42, -10, 4, 2, '#fff3a3');
        if (night) path('M46 -11L59 -8L59 -4L46 -9Z', '#ffde805e');
        if (loaded) pack(15, -19, 0.95);
      });
      for (const u of [9, 36]) {
        dot(u, -2, 5, '#203c55');
        dot(u, -2, 2.4, '#c7d7e5');
      }
    });
  }
  return function draw(w, t, dark) {
    night = dark;
    if (canvas.width !== 2 * w || canvas.height !== 180) {
      canvas.width = w * 2;
      canvas.height = 180;
    }
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    const sky = c.createLinearGradient(0, 0, 0, 84);
    sky.addColorStop(0, night ? '#071736' : '#e3f2fd');
    sky.addColorStop(1, night ? '#32527d' : '#a5d2f3');
    box(0, 0, w, 90, sky);
    const k = Math.min(1, w / 380),
      mid = w * 0.5;
    const sunX = w < 330 ? w - 81 : w < 440 ? w - 94 : w - 135,
      sunY = w < 330 ? 39 : 24;
    if (night) {
      for (const [x, y] of [
        [0.06, 56],
        [0.19, 7],
        [0.27, 54],
        [0.38, 34],
        [0.51, 5],
        [0.58, 23],
        [0.68, 42],
        [0.79, 11],
        [0.87, 34],
        [0.96, 41],
      ])
        dot(w * x, y, 1, '#e0efff');
      dot(sunX, sunY, 16, '#9cbcff18');
      at(sunX, sunY, 1, () => path('M3 -8 A9 9 0 1 0 8 4 A8 8 0 0 1 3 -8', '#ffedb9'));
    } else {
      dot(sunX, sunY, 17, '#ffe69055');
      dot(sunX, sunY, 7, '#ffb700');
    }
    if (!night)
      for (const [x, y] of [
        [sunX - 53 + 3 * Math.sin(t * 0.62832), 17],
        [w * 0.32, 41],
      ]) {
        at(x, y, 1, () => {
          dot(0, 0, 5, '#ffffff95');
          dot(7, -3, 7, '#ffffff95');
          dot(15, 0, 5, '#ffffff95');
          box(-5, 0, 25, 5, '#ffffff95', 3);
        });
      }
    path('M0 78 Q80 56 135 72 T280 63 T500 72 H4000 V85 H0Z', night ? '#1a3254' : '#94c4da');
    at(w, 0, k, () => {
      c.translate(0, 82 / k - 82);
      house(-83, 51, 26, '#ffcb71', '#bb5730', '#4173b6');
      house(-56, 43, 27, '#ed8467', '#82432d', '#278073');
      house(-28, 50, 27, '#92c687', '#536893', '#744b98');
    });
    box(0, 81, w, 9, night ? '#334358' : '#9299a4');
    box(0, 80, w, 2, night ? '#698198' : '#ced4d8');
    for (let i = 0; i < w; i += 20) box(i, 86, 10, 1.5, 'white');
    // Approach, touch down and brake halfway across the banner.
    const p = clamp(t / 3.95),
      a = clamp(t / 3.16),
      b = clamp((t - 3.16) / 0.79);
    const approach = -40 + (mid + 40) * (p < 0.8 ? p / 0.9 : (0.8 + 0.1 * (2 * b - b * b)) / 0.9);
    const ground = 80 - 15 * k;
    const load = ease((t - 4) / 1.23);
    // Both vehicles leave at 5.55 s. Let the truck get ahead during the takeoff roll.
    const departure = Math.max(0, t - 5.55);
    const start = mid + 38 * k,
      travel = ease(departure / 2.5),
      vx = start + (w - 62 * k - start) * travel;
    // Accelerate for 2.1 s, then cruise past the right edge, including the tail.
    const roll = 2.1,
      duration = 3.65;
    const progress =
      (departure < roll ? (departure * departure) / (2 * roll) : departure - roll / 2) / (duration - roll / 2);
    const x = approach + (w + 46 * k - mid) * progress;
    const climb = ease((departure - 0.52) / 1.83);
    const pitch =
      0.13 * (1 - ease((t - 2.4) / 0.76)) -
      0.22 * ease((departure - 0.32) / 0.72) +
      0.17 * ease((departure - 1.42) / 1.18);
    const y =
      19 + (ground - 19) * ease(a) - (ground - 22) * climb + 11 * k * Math.min(0, Math.sin(pitch)) * (1 - climb);
    const gear = 1 - ease((departure - 1.02) / 0.58);
    c.save();
    c.globalAlpha = (0.68 + 0.32 * ease((x - 44) / 56)) * (1 - climb);
    box(x - 28 * k, 79, 56 * k, 2, '#3777a255', 2);
    c.globalAlpha = 0.68 + 0.32 * ease((x - 44) / 56);
    plane(x, y, k, pitch, gear);
    c.restore();
    c.save();
    c.globalAlpha = 1 - ease((t - 9.15) / 0.84);
    truck(vx, k, load >= 1, Math.sin(t * 21) * Math.sin(travel * Math.PI) * 0.65);
    if (t >= 3.89 && load < 1)
      pack(
        mid + (13 + 40 * load) * k,
        80 - (15 + 4 * load) * k - 12 * Math.sin(load * Math.PI),
        k * (t < 4 ? ease((t - 3.89) / 0.11) : 1),
      );
    c.restore();
    if (t > 9.15) {
      c.save();
      c.globalAlpha = ease((t - 9.15) / 0.84);
      truck(start, k, false, 0);
      c.restore();
    }
  };
}

// Mount once per header, even if the delivery sensor updates every few seconds.
// The original SVG remains the fallback if canvas is unavailable.
export function parcelAirplane(header, night) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'flight';
  const draw = parcelFlightDrawing(canvas);
  if (!draw) return null;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0,
    last = -Infinity,
    visible = true,
    width = 0;
  const start = performance.now();

  function paint(now) {
    if (now - last >= 1000 / 30) {
      draw(width, ((now - start) % 10000) / 1000, night);
      last = now;
    }
    frame = requestAnimationFrame(paint);
  }
  function resume() {
    cancelAnimationFrame(frame);
    width = Math.round(header.getBoundingClientRect().width);
    if (!visible || !width || document.hidden) return;
    if (motion.matches) draw(width, 4.65, night);
    else {
      last = -Infinity;
      paint(performance.now());
    }
  }
  const resize = new ResizeObserver(resume);
  const view = new IntersectionObserver((entries) => {
    // Several may come at once: the last one is where the header is now.
    visible = entries[entries.length - 1].isIntersecting;
    resume();
  });
  header.prepend(canvas);
  header.classList.add('airplane');
  resize.observe(header);
  view.observe(header);
  motion.addEventListener('change', resume);
  document.addEventListener('visibilitychange', resume);
  resume();
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    view.disconnect();
    motion.removeEventListener('change', resume);
    document.removeEventListener('visibilitychange', resume);
    canvas.remove();
    header.classList.remove('airplane');
  };
}
