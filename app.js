// LUNARA — depth (parallax + tilt + sheen), atmosphere (stardust +
// shooting stars) and the card micro-interactions. Vanilla, no deps.
// Sibling to 19-nocturne, re-scened from autumn forest to moonlit desert.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

const stage = document.querySelector('.login-stage');
const card = document.querySelector('.login');

// live pointer position (scene coords) — the dust parts around it
let curX = -9999, curY = -9999;

/* ---------- staggered entrance ---------- */
requestAnimationFrame(() => stage.classList.add('is-in'));

/* ---------- twinkling stars over the baked sky ---------- */
const starfield = document.querySelector('.stars');
if (starfield && !reduce) {
	const frag = document.createDocumentFragment();
	for (let i = 0; i < 150; i++) {
		const st = document.createElement('span');
		st.className = 'star';
		const s = 1 + Math.random() * 1.9;
		st.style.width = st.style.height = `${s}px`;
		st.style.left = `${Math.random() * 100}%`;
		st.style.top = `${Math.random() * 68}%`;         // across the whole sky band
		st.style.setProperty('--tw', `${2.2 + Math.random() * 4.5}s`);
		st.style.animationDelay = `${-Math.random() * 7}s`;
		frag.appendChild(st);
	}
	starfield.appendChild(frag);
}

/* ---------- drifting stardust — one Canvas, hundreds of particles ----------
   Best practice for high counts: a single canvas + one pre-rendered glow
   sprite stamped per particle with additive blending, driven by the shared
   rAF loop below. Far cheaper than hundreds of animated DOM nodes. */
const dustCanvas = document.querySelector('.dust');
let renderDust = null;
if (dustCanvas && !reduce) {
	const ctx = dustCanvas.getContext('2d');
	const parts = [];
	let W = 0, H = 0, last = 0;

	// soft glow sprite, drawn once
	const sprite = document.createElement('canvas');
	{
		const R = 16; sprite.width = sprite.height = R * 2;
		const g = sprite.getContext('2d');
		const rg = g.createRadialGradient(R, R, 0, R, R, R);
		rg.addColorStop(0, 'rgba(238, 244, 255, 1)');
		rg.addColorStop(0.4, 'rgba(190, 212, 255, 0.5)');
		rg.addColorStop(1, 'rgba(170, 200, 255, 0)');
		g.fillStyle = rg; g.beginPath(); g.arc(R, R, R, 0, Math.PI * 2); g.fill();
	}

	const spawn = () => ({
		x: Math.random() * W, y: Math.random() * H,
		z: 0.35 + Math.random() * 0.65,          // depth → size / speed / parallax
		vx: (Math.random() * 2 - 1) * 6,         // px/s drift
		vy: (Math.random() * 2 - 1) * 5 - 5,     // slight upward bias
		ph: Math.random() * Math.PI * 2,         // twinkle phase
		tw: 0.5 + Math.random() * 1.6,           // twinkle speed
		base: 0.22 + Math.random() * 0.6,        // base alpha
	});

	const resize = () => {
		const dpr = Math.min(devicePixelRatio || 1, 2);
		W = dustCanvas.clientWidth; H = dustCanvas.clientHeight;
		dustCanvas.width = Math.round(W * dpr); dustCanvas.height = Math.round(H * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		const target = Math.min(700, Math.round(W * H / 2600));   // density, capped
		while (parts.length < target) parts.push(spawn());
		parts.length = Math.min(parts.length, target);
	};
	addEventListener('resize', resize, { passive: true });
	resize();

	const R = 150, R2 = R * R;                 // cursor influence radius
	renderDust = (now, ax, ay) => {
		const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016; last = now;
		ctx.clearRect(0, 0, W, H);
		ctx.globalCompositeOperation = 'lighter';
		for (const p of parts) {
			p.x += p.vx * p.z * dt; p.y += p.vy * p.z * dt;
			if (p.x < -24) p.x = W + 24; else if (p.x > W + 24) p.x = -24;
			if (p.y < -24) p.y = H + 24; else if (p.y > H + 24) p.y = -24;
			p.ph += p.tw * dt;
			let x = p.x + ax * p.z * 26;           // parallax coupling
			let y = p.y + ay * p.z * 26;
			// the pointer parts the dust — nearer particles pushed harder, brighter
			let a = p.base * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(p.ph)));
			const dx = x - curX, dy = y - curY, d2 = dx * dx + dy * dy;
			if (d2 < R2) {
				const d = Math.sqrt(d2) || 1, f = 1 - d / R;
				const push = f * f * 46 * (0.5 + p.z);
				x += (dx / d) * push; y += (dy / d) * push;
				a = Math.min(1, a + f * 0.5);        // they glow as they scatter
			}
			const sz = 1.1 + p.z * 4.2;
			ctx.globalAlpha = a;
			ctx.drawImage(sprite, x - sz, y - sz, sz * 2, sz * 2);
		}
		ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
	};
}

/* ---------- shooting stars ---------- */
const sky = document.querySelector('.shooting');
if (sky && !reduce) {
	const shoot = () => {
		const s = document.createElement('span');
		s.className = 'streak';
		const ang = 16 + Math.random() * 14;            // downward-right tilt
		s.style.setProperty('--ang', `${ang}deg`);
		s.style.setProperty('--len', `${140 + Math.random() * 160}px`);
		s.style.setProperty('--travel', `${44 + Math.random() * 34}vw`);
		s.style.setProperty('--sdur', `${0.9 + Math.random() * 0.7}s`);
		s.style.left = `${Math.random() * 45}%`;         // start in the upper-left sky
		s.style.top = `${4 + Math.random() * 34}%`;
		s.addEventListener('animationend', () => s.remove());
		sky.appendChild(s);
	};
	const schedule = () => {
		shoot();
		if (Math.random() < 0.3) shoot();          // occasional double streak
		setTimeout(schedule, 1100 + Math.random() * 2200);
	};
	setTimeout(schedule, 600);
}

/* ---------- one rAF loop: cursor parallax + tilt + sheen, ambient drift, dust ---------- */
let tx = 0, ty = 0, cx = 0, cy = 0;          // cursor parallax target / current
let trx = 0, tryy = 0, crx = 0, cryy = 0;     // card tilt target / current
const parallaxLayers = (fine && !reduce) ? [...document.querySelectorAll('[data-parallax]')] : [];

if (fine && !reduce) {
	const onMove = (e) => {
		curX = e.clientX; curY = e.clientY;        // the dust parts around this
		const nx = e.clientX / innerWidth - 0.5;   // -0.5 .. 0.5
		const ny = e.clientY / innerHeight - 0.5;
		tx = nx; ty = ny;
		trx = -ny * 7;                             // tilt back/forward
		tryy = nx * 9;                             // tilt left/right
		const r = card.getBoundingClientRect();    // sheen follows pointer over card
		card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
		card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
	};
	addEventListener('pointermove', onMove, { passive: true });
	addEventListener('pointerleave', () => { tx = ty = trx = tryy = 0; curX = curY = -9999; });
}

// single loop drives parallax (when a fine pointer exists) and the dust canvas;
// keeps breathing even when the pointer is still
if (!reduce) {
	const tick = (now) => {
		const t = now * 0.001;
		const ambX = Math.sin(t * 0.34) * 0.55 + Math.sin(t * 0.13) * 0.30;   // slow organic sway
		const ambY = Math.cos(t * 0.26) * 0.42;
		if (fine) {
			cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
			crx += (trx - crx) * 0.08; cryy += (tryy - cryy) * 0.08;
			for (const el of parallaxLayers) {
				const d = parseFloat(el.dataset.parallax);
				el.style.setProperty('--px', `${(-cx * d * 100) + ambX * d * 34}px`);
				el.style.setProperty('--py', `${(-cy * d * 100) + ambY * d * 34}px`);
			}
			card.style.setProperty('--rx', `${crx.toFixed(2)}deg`);
			card.style.setProperty('--ry', `${cryy.toFixed(2)}deg`);
		}
		if (renderDust) renderDust(now, cx + ambX * 0.5, cy + ambY * 0.5);
		requestAnimationFrame(tick);
	};
	requestAnimationFrame(tick);
}

/* ---------- password reveal ---------- */
const reveal = document.querySelector('.reveal');
const pw = document.getElementById('password');
reveal?.addEventListener('click', () => {
	const show = pw.type === 'password';
	pw.type = show ? 'text' : 'password';
	reveal.classList.toggle('is-on', show);
	reveal.setAttribute('aria-pressed', String(show));
	reveal.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
	pw.focus();
});

/* ---------- submit: the door opens → stickman walks through → aqua check ---------- */
const form = document.querySelector('.login');
const btn = form.querySelector('.btn');
const status = form.querySelector('.status');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let signingIn = false;

form.addEventListener('submit', async (e) => {
	e.preventDefault();
	if (signingIn || btn.classList.contains('is-success')) return;
	signingIn = true;
	btn.disabled = true;
	status.textContent = 'Signing you in…';

	if (reduce) {
		btn.classList.add('dooropen');
		await wait(260);
	} else {
		btn.classList.add('dooropen'); await wait(380);   // door swings open
		btn.classList.add('walking');  await wait(60);     // legs start
		btn.classList.add('out');      await wait(760);    // walk through the threshold
		btn.classList.remove('walking', 'dooropen');       // door shuts behind
		await wait(340);
	}

	btn.classList.add('is-success');                       // settle to the aqua check
	status.textContent = 'Welcome back!';

	await wait(1900);
	btn.classList.remove('is-success', 'out');
	btn.disabled = false;
	status.textContent = '';
	signingIn = false;
});
