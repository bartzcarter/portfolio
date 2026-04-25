// ============================================================
// NAVIGATION — scroll glass effect + active link highlighting
// ============================================================
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-links a');
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
    // Add glass/blur effect once the user scrolls past the hero
    navbar.classList.toggle('scrolled', window.scrollY > 50);

    // Walk through every section and find which one we're currently in,
    // then mark its corresponding nav link as active.
    let current = '';
    sections.forEach(section => {
        if (window.scrollY >= section.offsetTop - 200) {
            current = section.id;
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// ============================================================
// MOBILE NAV TOGGLE
// ============================================================
const navToggle = document.getElementById('navToggle');
const navLinksEl = document.querySelector('.nav-links');

navToggle.addEventListener('click', () => {
    navLinksEl.classList.toggle('open');
});

navLinks.forEach(link => {
    link.addEventListener('click', () => navLinksEl.classList.remove('open'));
});

// ============================================================
// TYPING ANIMATION
// Cycles through an array of phrases, typing and then erasing
// each one. Classic "typewriter" effect using setTimeout.
// ============================================================
const roles = [
    'I build software.',
    'I learn fast.',
    'I care about the details.',
    'I collaborate well.',
];

const typedEl = document.getElementById('typedText');
let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;

function type() {
    const current = roles[roleIndex];

    if (!isDeleting) {
        typedEl.textContent = current.slice(0, charIndex + 1);
        charIndex++;

        if (charIndex === current.length) {
            isDeleting = true;
            setTimeout(type, 1800); // pause before erasing
            return;
        }
    } else {
        typedEl.textContent = current.slice(0, charIndex - 1);
        charIndex--;

        if (charIndex === 0) {
            isDeleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
        }
    }

    setTimeout(type, isDeleting ? 55 : 95);
}

// Wait for hero entrance animation before starting the typer
setTimeout(type, 1200);

// ============================================================
// SCROLL REVEAL — Intersection Observer API
//
// Instead of running a function on every scroll event (which
// fires ~60 times/sec and is expensive), the Intersection
// Observer fires ONCE when an element enters the viewport.
// Much more performant — this is the modern, correct approach.
// ============================================================
const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target); // animate once, then stop watching
            }
        });
    },
    { threshold: 0.1 } // trigger when 10% of the element is in view
);

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ============================================================
// CANVAS PARTICLE SYSTEM — Hero Background
//
// We draw directly to an HTML <canvas> element using the 2D
// Context API. Each frame: clear, update positions, redraw.
// requestAnimationFrame syncs to the monitor refresh rate (60fps)
// and pauses automatically when the tab isn't visible.
// ============================================================
const canvas = document.getElementById('heroCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const PARTICLE_COUNT = 75;
const CONNECT_DISTANCE = 130;
const particles = [];

class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 1.8 + 0.4;
        this.speedX = (Math.random() - 0.5) * 0.35;
        this.speedY = (Math.random() - 0.5) * 0.35;
        this.opacity = Math.random() * 0.35 + 0.1;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Wrap around canvas edges so particles never disappear
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(57, 211, 83, ${this.opacity})`;
        ctx.fill();
    }
}

for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle());
}

// Draw faint lines between particles that are close to each other.
// Opacity fades as distance increases — gives the "network" look.
function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < CONNECT_DISTANCE) {
                const alpha = 0.12 * (1 - dist / CONNECT_DISTANCE);
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = `rgba(57, 211, 83, ${alpha})`;
                ctx.lineWidth = 0.6;
                ctx.stroke();
            }
        }
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    requestAnimationFrame(animate);
}

animate();
