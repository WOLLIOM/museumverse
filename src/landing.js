/**
 * landing.js — the marketing-site experience layer. Loads instantly,
 * before the heavy Three.js museum bundle. Everything here is about
 * making the visitor feel like the museum is responding to them:
 * a spotlight cursor, drifting exhibit fragments, engraved headline
 * reveals, magnetic buttons, and cinematic ambient motion.
 */

const isTouch = window.matchMedia('(hover: none)').matches;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ────────────────────────────────────────────────────────────────
   Small inline SVG "artifact" library — no external images needed.
   Each is drawn in a warm, single-tone brass/parchment line style so
   it reads as a museum sketch rather than a flat web icon.
   ──────────────────────────────────────────────────────────────── */
const ARTIFACT_SVGS = {
    frame: `<svg width="46" height="58" viewBox="0 0 46 58" fill="none"><rect x="2" y="2" width="42" height="54" rx="1" stroke="#d9b871" stroke-width="1.4"/><rect x="8" y="8" width="30" height="42" rx="1" stroke="#c9a15a" stroke-width="1" opacity="0.6"/><path d="M12 40 L20 26 L26 34 L32 22 L38 40" stroke="#e8c583" stroke-width="1.1" fill="none" opacity="0.8"/><circle cx="16" cy="16" r="2.4" stroke="#e8c583" stroke-width="1"/></svg>`,
    urn: `<svg width="40" height="56" viewBox="0 0 40 56" fill="none"><path d="M14 4h12M17 4v6c0 2 -6 4 -6 12 0 10 18 10 18 0 0-8-6-10-6-12V4" stroke="#d9b871" stroke-width="1.3" fill="none"/><path d="M11 22c0 14 18 14 18 0" stroke="#c9a15a" stroke-width="1" opacity="0.6"/><ellipse cx="20" cy="48" rx="9" ry="4" stroke="#c9a15a" stroke-width="1.2"/><path d="M11 30v14M29 30v14" stroke="#c9a15a" stroke-width="1"/></svg>`,
    bust: `<svg width="42" height="56" viewBox="0 0 42 56" fill="none"><path d="M21 6c-6 0-9 5-9 10 0 4 2 7 2 9-6 2-10 8-10 16v9h34v-9c0-8-4-14-10-16 0-2 2-5 2-9 0-5-3-10-9-10Z" stroke="#d9b871" stroke-width="1.3" fill="none"/><path d="M12 44c2-6 6-9 9-9s7 3 9 9" stroke="#c9a15a" stroke-width="1" opacity="0.6"/></svg>`,
    scroll: `<svg width="50" height="40" viewBox="0 0 50 40" fill="none"><rect x="8" y="6" width="34" height="28" stroke="#d9b871" stroke-width="1.3"/><path d="M8 6c-3 0-5 2-5 5s2 5 5 5M42 6c3 0 5 2 5 5s-2 5-5 5M8 34c-3 0-5-2-5-5s2-5 5-5M42 34c3 0 5-2 5-5s-2-5-5-5" stroke="#c9a15a" stroke-width="1"/><path d="M14 14h22M14 20h22M14 26h14" stroke="#c9a15a" stroke-width="0.8" opacity="0.6"/></svg>`,
    compass: `<svg width="48" height="48" viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="19" stroke="#d9b871" stroke-width="1.3"/><circle cx="24" cy="24" r="1.6" fill="#e8c583"/><path d="M24 8v6M24 34v6M8 24h6M34 24h6" stroke="#c9a15a" stroke-width="1"/><path d="M24 12 L28 24 L24 36 L20 24 Z" stroke="#e8c583" stroke-width="1" fill="none"/></svg>`,
    fossil: `<svg width="50" height="42" viewBox="0 0 50 42" fill="none"><path d="M6 30c8-16 24-24 38-14" stroke="#d9b871" stroke-width="1.3" fill="none"/><circle cx="10" cy="27" r="2.6" stroke="#c9a15a" stroke-width="1"/><circle cx="18" cy="20" r="4" stroke="#c9a15a" stroke-width="1"/><circle cx="29" cy="15" r="5.4" stroke="#c9a15a" stroke-width="1"/><circle cx="42" cy="15" r="3" stroke="#c9a15a" stroke-width="1"/></svg>`,
    blueprint: `<svg width="52" height="42" viewBox="0 0 52 42" fill="none"><rect x="2" y="2" width="48" height="38" stroke="#7fa08e" stroke-width="1.2"/><path d="M10 34V10h14v10h18" stroke="#9fc0ae" stroke-width="1" fill="none"/><circle cx="34" cy="24" r="6" stroke="#9fc0ae" stroke-width="0.9"/><path d="M10 10l-4-4M24 10l4-4" stroke="#7fa08e" stroke-width="0.8"/></svg>`,
    shield: `<svg width="40" height="50" viewBox="0 0 40 50" fill="none"><path d="M20 3 34 9v14c0 12-8 18-14 21C14 41 6 35 6 23V9Z" stroke="#d9b871" stroke-width="1.3" fill="none"/><path d="M20 12v22M12 20l16 6M28 20l-16 6" stroke="#c9a15a" stroke-width="0.9" opacity="0.7"/></svg>`,
    document: `<svg width="38" height="50" viewBox="0 0 38 50" fill="none"><path d="M6 2h18l8 8v38H6Z" stroke="#d9b871" stroke-width="1.2" fill="none"/><path d="M24 2v8h8" stroke="#c9a15a" stroke-width="1"/><path d="M11 20h16M11 26h16M11 32h10" stroke="#c9a15a" stroke-width="0.8" opacity="0.6"/></svg>`,
    vase: `<svg width="34" height="54" viewBox="0 0 34 54" fill="none"><path d="M13 4h8M14 4c0 4-8 8-8 20 0 14 5 18 11 18s11-4 11-18c0-12-8-16-8-20" stroke="#d9b871" stroke-width="1.3" fill="none"/><path d="M8 24c4 3 14 3 18 0" stroke="#c9a15a" stroke-width="0.9" opacity="0.6"/></svg>`,
};
const ARTIFACT_KEYS = Object.keys(ARTIFACT_SVGS);

/* ══════════════════ Museum-spotlight custom cursor ══════════════════ */
(function customCursor() {
    if (isTouch) return;
    const glow = document.getElementById('cc-glow');
    const dot = document.getElementById('cc-dot');
    const ring = document.getElementById('cc-ring');
    const label = document.getElementById('cc-label');
    const rays = document.getElementById('light-rays');
    if (!dot || !ring) return;

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;
    let gx = mx, gy = my;
    let lastX = mx, lastY = my;

    window.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });
    window.addEventListener('mousedown', () => ring.classList.add('cc-click'));
    window.addEventListener('mouseup', () => ring.classList.remove('cc-click'));

    document.addEventListener('mouseover', (e) => {
        const hoverEl = e.target.closest('[data-hover], a, button, input, textarea');
        if (hoverEl) {
            ring.classList.add('cc-hover');
            glow.classList.add('cc-hover');
            if (label) {
                label.textContent = hoverEl.tagName === 'A' || hoverEl.matches('#nav-links a') ? 'Visit' : 'Examine';
                label.classList.add('cc-hover');
            }
        }
    });
    document.addEventListener('mouseout', (e) => {
        if (e.target.closest('[data-hover], a, button, input, textarea')) {
            ring.classList.remove('cc-hover');
            glow.classList.remove('cc-hover');
            label?.classList.remove('cc-hover');
        }
    });

    function tick() {
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        gx += (mx - gx) * 0.07;
        gy += (my - gy) * 0.07;
        const speed = Math.min(Math.hypot(mx - lastX, my - lastY), 40);
        lastX = mx; lastY = my;

        dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
        ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%) scale(${1 + speed * 0.01})`;
        glow.style.transform = `translate(${gx}px, ${gy}px) translate(-50%, -50%)`;
        if (label) label.style.transform = `translate(${rx + 44}px, ${ry + 6}px)`;

        // Light rays drift almost imperceptibly toward the cursor's side of the screen
        if (rays) {
            const nx = (mx / window.innerWidth - 0.5) * 24;
            const ny = (my / window.innerHeight - 0.5) * 14;
            rays.style.transform = `translate(${nx}px, ${ny}px)`;
        }
        requestAnimationFrame(tick);
    }
    tick();
})();

/* ══════════════════ Floating exhibit fragments near the cursor ══════════════════ */
(function cursorArtifacts() {
    if (isTouch || reduceMotion) return;
    const layer = document.getElementById('cursor-artifacts');
    if (!layer) return;

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let lastSpawn = 0;
    let travelled = 0;
    let px = mx, py = my;

    window.addEventListener('mousemove', (e) => {
        mx = e.clientX; my = e.clientY;
        travelled += Math.hypot(mx - px, my - py);
        px = mx; py = my;
    });

    function spawn() {
        const key = ARTIFACT_KEYS[Math.floor(Math.random() * ARTIFACT_KEYS.length)];
        const el = document.createElement('div');
        const behind = Math.random() > 0.5;
        el.className = 'cursor-artifact ' + (behind ? 'behind' : 'front');
        el.innerHTML = ARTIFACT_SVGS[key];

        const angle = Math.random() * Math.PI * 2;
        const dist = 60 + Math.random() * 90;
        const startX = mx + Math.cos(angle) * dist * 0.3;
        const startY = my + Math.sin(angle) * dist * 0.3;
        const endX = mx + Math.cos(angle) * dist;
        const endY = my + Math.sin(angle) * dist - 40; // gentle upward drift, like rising dust
        const rot = (Math.random() - 0.5) * 26;
        const scale = 0.65 + Math.random() * 0.5;

        el.style.transform = `translate(${startX}px, ${startY}px) translate(-50%,-50%) scale(${scale * 0.8}) rotate(${rot * 0.4}deg)`;
        layer.appendChild(el);

        requestAnimationFrame(() => {
            el.style.transition = 'transform 2.6s cubic-bezier(0.16,1,0.3,1), opacity 2.6s ease';
            el.style.opacity = behind ? '0.35' : '0.55';
            el.style.transform = `translate(${endX}px, ${endY}px) translate(-50%,-50%) scale(${scale}) rotate(${rot}deg)`;
        });

        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transition = 'opacity 0.9s ease, transform 0.9s ease';
            el.style.transform += ' scale(0.92)';
        }, 1900);
        setTimeout(() => el.remove(), 2900);
    }

    function loop(t) {
        // Spawn a fragment roughly every ~420ms of active cursor travel — not on a rigid timer,
        // so it feels tied to exploration rather than a metronome.
        if (travelled > 90 && t - lastSpawn > 420) {
            spawn();
            lastSpawn = t;
            travelled = 0;
        }
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
})();

/* ══════════════════ Hover-reveal artifact chips on buttons/cards ══════════════════ */
(function hoverArtifacts() {
    document.querySelectorAll('[data-artifact]').forEach((el) => {
        const key = el.getAttribute('data-artifact');
        if (!ARTIFACT_SVGS[key]) return;
        const chip = document.createElement('span');
        chip.className = 'hover-artifact';
        chip.innerHTML = ARTIFACT_SVGS[key];
        el.style.position = el.style.position || 'relative';
        el.appendChild(chip);
    });
})();

/* ══════════════════ Magnetic buttons — drift a few px toward the cursor ══════════════════ */
(function magneticButtons() {
    if (isTouch || reduceMotion) return;
    document.querySelectorAll('.btn').forEach((btn) => {
        btn.addEventListener('mousemove', (e) => {
            const r = btn.getBoundingClientRect();
            const relX = e.clientX - (r.left + r.width / 2);
            const relY = e.clientY - (r.top + r.height / 2);
            btn.style.transform = `translate(${relX * 0.18}px, ${relY * 0.28}px)`;
        });
        btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
})();

/* ══════════════════ Ambient atmosphere: drifting dust motes ══════════════════ */
(function atmosphere() {
    const canvas = document.getElementById('atmosphere');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h, particles;
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    window.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }
    function makeParticles() {
        const count = window.innerWidth < 700 ? 26 : 60;
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * w,
            y: Math.random() * h,
            r: Math.random() * 1.5 + 0.3,
            speedY: -(Math.random() * 0.12 + 0.03),
            speedX: (Math.random() - 0.5) * 0.05,
            alpha: Math.random() * 0.35 + 0.08,
        }));
    }
    resize();
    makeParticles();
    window.addEventListener('resize', () => { resize(); makeParticles(); });

    function draw() {
        ctx.clearRect(0, 0, w, h);
        particles.forEach((p) => {
            p.y += p.speedY;
            p.x += p.speedX;
            if (p.y < -10) p.y = h + 10;
            if (p.x < -10) p.x = w + 10;
            if (p.x > w + 10) p.x = -10;

            // Motes near the cursor's light pool catch a touch more warmth and size
            const dx = p.x - mx, dy = p.y - my;
            const near = Math.max(0, 1 - Math.hypot(dx, dy) / 260);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r + near * 1.1, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(201,161,90,${Math.min(0.55, p.alpha + near * 0.25)})`;
            ctx.fill();
        });
        requestAnimationFrame(draw);
    }
    draw();
})();

/* ══════════════════ Engraved heading reveal — words carved in one by one ══════════════════ */
(function carveText() {
    document.querySelectorAll('.carve-text').forEach((el) => {
        const words = el.textContent.trim().split(/\s+/);
        el.innerHTML = words
            .map((w, i) => `<span class="carve-word" style="animation-delay:${i * 90}ms">${w}</span>`)
            .join(' ');
    });

    if (reduceMotion) {
        document.querySelectorAll('.carve-text').forEach((el) => el.classList.add('carved'));
        return;
    }

    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('carved');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.4 });
    document.querySelectorAll('.carve-text').forEach((el) => io.observe(el));
})();

/* ══════════════════ GSAP scroll reveals + parallax ══════════════════ */
(function scrollReveals() {
    if (typeof gsap === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    // Hero mask-reveal headline + fades, on load
    gsap.set('.mask > span', { yPercent: 110 });
    gsap.set('#hero .reveal-up', { opacity: 0, y: 24 });
    gsap.timeline({ defaults: { ease: 'power3.out' } })
        .to('.mask > span', { yPercent: 0, duration: 1.1, stagger: 0.08 }, 0.15)
        .to('#hero .reveal-up', { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0.25);

    // Generic section reveals as they scroll into view
    gsap.utils.toArray('.reveal').forEach((el) => {
        gsap.fromTo(el, { opacity: 0, y: 36 }, {
            opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 85%' },
        });
    });

    gsap.utils.toArray('.reveal-stagger').forEach((group) => {
        const children = group.children;
        gsap.fromTo(children, { opacity: 0, y: 40 }, {
            opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
            scrollTrigger: { trigger: group, start: 'top 85%' },
        });
    });

    // Parallax drift on museum card media
    gsap.utils.toArray('.museum-media').forEach((el) => {
        gsap.fromTo(el, { backgroundPosition: '50% 40%' }, {
            backgroundPosition: '50% 60%', ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
        });
    });

    // The 3D-experience mock panel drifts with a touch of parallax depth as it scrolls
    if (document.querySelector('.mock-panel')) {
        gsap.fromTo('.mock-panel', { y: 30 }, {
            y: -30, ease: 'none',
            scrollTrigger: { trigger: '.split-visual', start: 'top bottom', end: 'bottom top', scrub: true },
        });
    }

    // Nav background solidifies after scrolling past hero
    const nav = document.getElementById('site-nav');
    ScrollTrigger.create({
        start: 'top -80',
        end: 99999,
        toggleClass: { targets: nav, className: 'nav-scrolled' },
    });

    // Scroll cue fades out
    gsap.to('#scroll-cue', {
        opacity: 0, scrollTrigger: { trigger: '#hero', start: 'top top', end: '30% top', scrub: true },
    });
})();

/* ══════════════════ Hero parallax tilt — the gallery leans toward the cursor ══════════════════ */
(function heroParallax() {
    if (isTouch || reduceMotion) return;
    const hero = document.getElementById('hero');
    const content = document.getElementById('hero-content');
    if (!hero || !content) return;
    hero.addEventListener('mousemove', (e) => {
        const r = hero.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        content.style.transform = `translate(${nx * -10}px, ${ny * -6}px)`;
    });
    hero.addEventListener('mouseleave', () => { content.style.transform = ''; });
})();

/* ══════════════════ Smooth in-page nav scrolling ══════════════════ */
document.querySelectorAll('#nav-links a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
        const target = document.querySelector(a.getAttribute('href'));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});
