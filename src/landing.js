/**
 * landing.js — everything for the marketing site that should load
 * instantly, before the heavy Three.js museum bundle. Custom cursor,
 * ambient particle atmosphere, and GSAP scroll-reveal choreography.
 */

// ── Custom cursor: dot + lagging ring, grows/reacts on hoverables ──
(function customCursor() {
    if (window.matchMedia('(hover: none)').matches) return; // touch devices keep native cursor
    const dot = document.getElementById('cc-dot');
    const ring = document.getElementById('cc-ring');
    if (!dot || !ring) return;

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;
    let lastX = mx, lastY = my;

    window.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });
    window.addEventListener('mousedown', () => ring.classList.add('cc-click'));
    window.addEventListener('mouseup', () => ring.classList.remove('cc-click'));

    document.addEventListener('mouseover', (e) => {
        if (e.target.closest('[data-hover], a, button, input, textarea')) {
            ring.classList.add('cc-hover');
        }
    });
    document.addEventListener('mouseout', (e) => {
        if (e.target.closest('[data-hover], a, button, input, textarea')) {
            ring.classList.remove('cc-hover');
        }
    });

    function tick() {
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        const speed = Math.min(Math.hypot(mx - lastX, my - lastY), 40);
        lastX = mx; lastY = my;
        dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
        ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%) scale(${1 + speed * 0.01})`;
        requestAnimationFrame(tick);
    }
    tick();
})();

// ── Ambient atmosphere: slow drifting dust motes + faint light rays ──
(function atmosphere() {
    const canvas = document.getElementById('atmosphere');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h, particles;

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }
    function makeParticles() {
        const count = window.innerWidth < 700 ? 26 : 55;
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * w,
            y: Math.random() * h,
            r: Math.random() * 1.4 + 0.3,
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
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(201,161,90,${p.alpha})`;
            ctx.fill();
        });
        requestAnimationFrame(draw);
    }
    draw();
})();

// ── GSAP scroll reveals ──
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

// ── Smooth in-page nav scrolling ──
document.querySelectorAll('#nav-links a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
        const target = document.querySelector(a.getAttribute('href'));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});
