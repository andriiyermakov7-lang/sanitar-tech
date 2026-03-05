/* ===== MAIN.JS — Sanitär Tech ===== */

document.addEventListener('DOMContentLoaded', () => {

    // ===== HERO PARALLAX — move background on scroll =====
    const heroBg = document.querySelector('.hero-bg');

    function heroParallax() {
        if (!heroBg) return;
        const scrolled = window.scrollY;
        const heroHeight = window.innerHeight;
        if (scrolled < heroHeight) {
            heroBg.style.transform = `translateY(${scrolled * 0.35}px) scale(1.05)`;
        }
    }

    // ===== CANVAS PARTICLE ANIMATION (Water Drops) =====
    const canvas = document.getElementById('heroCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }

        class Particle {
            constructor() { this.reset(); }
            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height - canvas.height;
                this.size = Math.random() * 2.5 + 0.5;
                this.speedY = Math.random() * 1.2 + 0.3;
                this.speedX = Math.random() * 0.3 - 0.15;
                this.opacity = Math.random() * 0.35 + 0.05;
            }
            update() {
                this.y += this.speedY;
                this.x += this.speedX;
                if (this.y > canvas.height) this.reset();
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0, 212, 255, ${this.opacity})`;
                ctx.fill();
            }
        }

        function initParticles() {
            const count = Math.min(60, Math.floor(window.innerWidth / 20));
            particles = [];
            for (let i = 0; i < count; i++) {
                const p = new Particle();
                p.y = Math.random() * canvas.height;
                particles.push(p);
            }
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => { p.update(); p.draw(); });
            requestAnimationFrame(animate);
        }

        resizeCanvas();
        initParticles();
        animate();

        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => { resizeCanvas(); initParticles(); }, 200);
        });
    }

    // ===== NAVBAR SCROLL =====
    const navbar = document.getElementById('navbar');
    const floatingBar = document.getElementById('floatingBar');

    function handleScroll() {
        const scrolled = window.scrollY > 80;
        navbar.classList.toggle('scrolled', scrolled);
        if (floatingBar) floatingBar.classList.toggle('show', window.scrollY > 400);
        heroParallax();
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // ===== ACTIVE NAV LINK =====
    const sections = document.querySelectorAll('section[id], header[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    function updateActiveNav() {
        let current = '';
        sections.forEach(section => {
            const top = section.offsetTop - 120;
            if (window.scrollY >= top) current = section.getAttribute('id');
        });
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
        });
    }
    window.addEventListener('scroll', updateActiveNav, { passive: true });

    // ===== MOBILE NAV TOGGLE =====
    const navToggle = document.getElementById('navToggle');
    const navLinksEl = document.getElementById('navLinks');
    const navClose = document.getElementById('navClose');
    let scrollY = 0;

    function openMenu() {
        scrollY = window.scrollY;
        navLinksEl.classList.add('open');
        navToggle.classList.add('open');
        navbar.classList.add('menu-open');
        // Lock body scroll without overflow:hidden glitches
        document.body.style.position = 'fixed';
        document.body.style.top = `-${scrollY}px`;
        document.body.style.width = '100%';
    }

    function closeMenu() {
        navLinksEl.classList.remove('open');
        navToggle.classList.remove('open');
        navbar.classList.remove('menu-open');
        // Restore scroll position
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        window.scrollTo(0, scrollY);
    }

    if (navToggle) {
        navToggle.addEventListener('click', () => {
            if (navLinksEl.classList.contains('open')) {
                closeMenu();
            } else {
                openMenu();
            }
        });
        if (navClose) {
            navClose.addEventListener('click', closeMenu);
        }
        navLinksEl.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', closeMenu);
        });
    }

    // ===== SCROLL REVEAL =====
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('visible');
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    revealElements.forEach(el => revealObserver.observe(el));

    // ===== COUNTER ANIMATION =====
    const statNumbers = document.querySelectorAll('.stat-number');
    let countersStarted = false;

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !countersStarted) {
                countersStarted = true;
                statNumbers.forEach(num => {
                    const target = parseInt(num.getAttribute('data-target'));
                    const duration = 2000;
                    const increment = target / (duration / 16);
                    let current = 0;
                    function updateCount() {
                        current += increment;
                        if (current < target) {
                            num.textContent = Math.floor(current).toLocaleString('de-CH');
                            requestAnimationFrame(updateCount);
                        } else {
                            num.textContent = target.toLocaleString('de-CH');
                        }
                    }
                    updateCount();
                });
            }
        });
    }, { threshold: 0.5 });

    const statsBar = document.querySelector('.stats-bar');
    if (statsBar) counterObserver.observe(statsBar);

    // ===== CONTACT FORM =====
    const contactForm = document.getElementById('contactForm');
    const formSuccess = document.getElementById('formSuccess');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('formName').value.trim();
            const email = document.getElementById('formEmail').value.trim();
            const message = document.getElementById('formMessage').value.trim();
            if (!name || !email || !message) return;

            const btn = contactForm.querySelector('button[type="submit"]');
            btn.innerHTML = '<span>Wird gesendet...</span>';
            btn.disabled = true;

            setTimeout(() => {
                contactForm.style.display = 'none';
                formSuccess.classList.add('show');
            }, 1500);
        });
    }

    // ===== SMOOTH SCROLL FOR ANCHOR LINKS =====
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

});
