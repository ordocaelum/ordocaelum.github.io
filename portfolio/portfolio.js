const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Backrooms: the pot is split between the players who are aboard. */
{
  const POT = 1200, CALL = 50, left = new Set();
  const seats = [1, 2, 3, 4].map(n => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'seat';
    b.onclick = () => { if (left.has(n)) left.delete(n); else left.add(n); draw(); };
    $('car').append(b);
    return b;
  });
  function draw() {
    const aboard = 4 - left.size;
    const share = aboard ? Math.floor((POT - CALL) / aboard) : 0;
    const even = Math.floor((POT - CALL) / 4);
    seats.forEach((b, i) => {
      const gone = left.has(i + 1);
      b.setAttribute('aria-pressed', gone);
      b.innerHTML = `<span>Player ${i + 1}</span><b>$${gone ? 0 : share}</b><span>${gone ? 'Left behind' : 'Aboard'}</span>`;
    });
    $('split-out').textContent = !left.size ? `Everyone made it. $${share} each.`
      : aboard ? `${left.size === 1 ? 'One player' : left.size + ' players'} left behind. Everyone aboard makes $${share - even} more, and nobody has to say why.`
      : 'Nobody aboard. Nobody gets paid.';
  }
  draw();
}

/* Vanguard: weapon class against target class. 2 full, 1 reduced, 0 will not fire. */
{
  const TARGETS = ['Infantry', 'Trucks', 'Light armor', 'Tanks', 'Buildings', 'Helicopters', 'Jets', 'Ships', 'Submarines'];
  const ARMS = {
    'Rifles': [2, 1, 1, 0, 0, 0, 0, 0, 0],
    'Anti-tank missile': [0, 2, 2, 2, 1, 0, 0, 1, 0],
    'Artillery': [2, 2, 1, 1, 1, 0, 0, 1, 0],
    'Precision strike': [2, 2, 2, 2, 2, 0, 0, 2, 0],
    'Anti-air': [0, 0, 0, 0, 0, 2, 2, 0, 0],
    'Torpedo': [0, 0, 0, 0, 0, 0, 0, 2, 2],
  };
  const WORD = ['Holds fire', 'Reduced damage', 'Full damage'], CLS = ['none', 'some', 'full'];
  const cells = TARGETS.map(t => { const li = document.createElement('li'); li.innerHTML = `<span>${t}</span><span></span>`; $('targets').append(li); return li; });
  const buttons = Object.keys(ARMS).map(name => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.onclick = () => pick(name);
    $('arms').append(b);
    return b;
  });
  function pick(name) {
    buttons.forEach(b => b.setAttribute('aria-pressed', b.textContent === name));
    ARMS[name].forEach((v, i) => { cells[i].className = CLS[v]; cells[i].lastChild.textContent = WORD[v]; });
  }
  pick('Rifles');
}

/* VoidGate: level-scaled rarity roll. Thresholds come from the game's code. */
{
  const TIERS = [['Legendary', .5, '#ff9d2e'], ['Epic', 1, '#b57bff'], ['Rare', 2, '#5aa2ff'], ['Uncommon', 4, '#62c96f'], ['Common', Infinity, '#a8a2ad']];
  const lvl = $('lvl');
  const odds = L => {
    let last = 0;
    return TIERS.map(([, k]) => { const top = Math.min(100, k * L), p = top - last; last = top; return p; });
  };
  $('odds').innerHTML = TIERS.map(t => `<i style="background:${t[2]}"></i>`).join('');
  $('key').innerHTML = TIERS.map(t => `<li style="color:${t[2]}"><b></b>${t[0]}</li>`).join('');
  const draw = () => {
    const p = odds(+lvl.value);
    $('lvl-out').textContent = lvl.value;
    [...$('odds').children].forEach((e, i) => { e.style.flexGrow = p[i]; });
    [...$('key').children].forEach((e, i) => { e.firstChild.textContent = p[i].toFixed(1) + '%'; });
  };
  const roll = () => {
    const r = Math.random() * 100, t = TIERS.find(([, k]) => r <= k * lvl.value);
    const li = document.createElement('li');
    li.style.color = t[2];
    li.textContent = t[0];
    $('drops').prepend(li);
    while ($('drops').children.length > 6) $('drops').lastChild.remove();
  };
  lvl.oninput = draw;
  $('chest').onclick = roll;
  draw();
  for (let i = 0; i < 6; i++) roll();
}

/* Revenant Sleuth: red string from pin to pin. */
{
  const board = $('board'), cards = [...board.querySelectorAll('.card')];
  const draw = () => {
    const o = board.getBoundingClientRect();
    const pts = cards.map(c => { const r = c.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + 19]; });
    $('string').setAttribute('d', pts.map(([x, y], i) => i
      ? `Q${(x + pts[i - 1][0]) / 2} ${(y + pts[i - 1][1]) / 2 + 26} ${x} ${y}` : `M${x} ${y}`).join(''));
  };
  new ResizeObserver(draw).observe(board);
  document.fonts.ready.then(draw);
}

/* Simulation: 420 points on inclined orbits around a wire globe. */
{
  const cv = $('sky'), g = cv.getContext('2d');
  let w, h, on = false, raf;
  const sats = Array.from({ length: 420 }, (_, i) => ({
    a: 1.18 + Math.pow(Math.random(), 2.2) * 1.5, inc: Math.random() * Math.PI,
    node: Math.random() * 6.283, ph: Math.random() * 6.283, lit: i % 9 === 0,
  }));
  function draw(t) {
    g.clearRect(0, 0, w, h);
    const R = Math.min(w * .28, h * .24), cx = w > 820 ? w * .62 : w * .5, cy = h * (w > 820 ? .42 : .33), tilt = .42, spin = t * .00004;
    const put = (x, y, z) => [cx + x * R, cy + (y * Math.cos(tilt) - z * Math.sin(tilt)) * R, y * Math.sin(tilt) + z * Math.cos(tilt)];
    g.lineWidth = 1;
    g.strokeStyle = 'rgba(95,180,232,.28)';
    const curve = f => {
      g.beginPath();
      let pen = false;
      for (let i = 0; i <= 60; i++) {
        const [x, y, z] = put(...f(i / 60 * 6.2832));
        if (z < 0) { pen = false; continue; }
        if (pen) g.lineTo(x, y); else g.moveTo(x, y);
        pen = true;
      }
      g.stroke();
    };
    for (let k = -4; k <= 4; k++) { const la = k * .33; curve(u => [Math.cos(la) * Math.cos(u), Math.sin(la), Math.cos(la) * Math.sin(u)]); }
    for (let k = 0; k < 8; k++) { const lo = k * Math.PI / 8 + spin; curve(u => [Math.cos(u) * Math.cos(lo), Math.sin(u), Math.cos(u) * Math.sin(lo)]); }
    g.beginPath();
    g.arc(cx, cy, R, 0, 6.2832);
    g.strokeStyle = 'rgba(95,180,232,.6)';
    g.stroke();
    for (const s of sats) {
      const u = s.ph + t * .00022 / Math.pow(s.a, 1.5);
      const x = s.a * Math.cos(u), q = s.a * Math.sin(u), y = q * Math.sin(s.inc), z = q * Math.cos(s.inc);
      const [px, py, pz] = put(x * Math.cos(s.node) - z * Math.sin(s.node), y, x * Math.sin(s.node) + z * Math.cos(s.node));
      if (pz < 0 && Math.hypot(px - cx, py - cy) < R) continue;
      const r = s.lit ? 3 : 1.8;
      g.fillStyle = s.lit ? '#ffd08a' : `rgba(214,230,242,${pz > 0 ? .85 : .35})`;
      g.fillRect(px - r / 2, py - r / 2, r, r);
    }
  }
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * d; cv.height = h * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    draw(4000);
  };
  const loop = t => { draw(t); if (on) raf = requestAnimationFrame(loop); };
  new ResizeObserver(size).observe(cv);
  if (!calm) new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    on = e.isIntersecting;
    if (on) raf = requestAnimationFrame(loop);
  }).observe(cv);
}
