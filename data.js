/* ========================================
   NAVIGATION - MOBILE DRAWER
   ======================================== */

let menuOpen = false;

function toggleMenu() {
    const drawer = document.getElementById('mobile-drawer');
    const menuButton = document.querySelector('.nev-menu');
    if (!drawer || !menuButton) return;

    menuOpen = !menuOpen;
    drawer.classList.toggle('active', menuOpen);
    drawer.setAttribute('aria-hidden', String(!menuOpen));
    menuButton.setAttribute('aria-expanded', String(menuOpen));
    document.body.style.overflow = menuOpen ? 'hidden' : '';
}

function closeMenu() {
    const drawer = document.getElementById('mobile-drawer');
    const menuButton = document.querySelector('.nev-menu');
    if (!drawer || !menuButton || !menuOpen) return;

    menuOpen = false;
    drawer.classList.remove('active');
    drawer.setAttribute('aria-hidden', 'true');
    menuButton.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
}

window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && menuOpen) {
        closeMenu();
    }
});

/* ========================================
   LIVE BHAVNAGAR IST CLOCK
   ======================================== */

function initLiveClock() {
    const el = document.getElementById('live-clock');
    if (!el) return;

    function update() {
        try {
            const now = new Date();
            const ist = now.toLocaleTimeString('en-IN', {
                timeZone: 'Asia/Kolkata',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            });
            el.textContent = `Bhavnagar · ${ist} IST`;
        } catch (_) {
            el.textContent = 'Bhavnagar · IST';
        }
    }

    update();
    setInterval(update, 30000);
}

/* ========================================
   INTERACTIVE SPLIT-STAGE CASE STUDIES
   ======================================== */

const CASE_STAGE_DATA = {
    rideforti: {
        filename: 'rideforti.architecture.json',
        badge: 'Confidential',
        title: 'RideForti System Flow',
        subtitle: 'Balance aware payout retries, per role OTP verification, and cancellation previews.',
        flow: [
            { step: '01 · Flutter Client', detail: 'Per role OTP ride auth & live GPS' },
            { step: '02 · Laravel 10 API', detail: 'Cancellation preview before execute' },
            { step: '03 · Gemini AI OCR', detail: 'Automated driver & guard ID parsing' },
            { step: '04 · Stripe Connect', detail: 'Split payouts + balance aware retries' },
            { step: '05 · MySQL + Firestore', detail: 'Transactional core mirrored to real time' }
        ],
        metrics: [
            { label: 'Core challenge', value: 'Splitting fares across driver and security escorts.' },
            { label: 'Reliability', value: 'Idempotent webhook & payout retry queue.' }
        ]
    },
    livestockpro: {
        filename: 'livestockpro.agent.py',
        badge: 'Confidential',
        title: 'LivestockPro AI & Monolith',
        subtitle: 'Tenant isolated Laravel monolith paired with a FastAPI natural language SQL agent.',
        flow: [
            { step: '01 · Tenant Portal', detail: '286 schema migrations, query layer isolation' },
            { step: '02 · Nightly Pipeline', detail: 'Automated herd valuation batch job' },
            { step: '03 · FastAPI Service', detail: 'OpenAI Agents SDK natural language query' },
            { step: '04 · ID Indirection', detail: 'Hallucination safe price & record mapping' },
            { step: '05 · Stripe Billing', detail: 'Multi tenant subscription enforcement' }
        ],
        metrics: [
            { label: 'Safety guard', value: 'ID indirection prevents fabricated AI prices.' },
            { label: 'Data boundary', value: 'Strict tenant scoping at query layer.' }
        ]
    },
    merchdominator: {
        filename: 'merchdominator.router.php',
        badge: 'Confidential',
        title: 'MerchDominator Data Router',
        subtitle: 'Polyglot persistence routing queries across MySQL, MongoDB, and Elasticsearch.',
        flow: [
            { step: '01 · Scraper Worker', detail: 'Isolated Amazon data ingestion service' },
            { step: '02 · Laravel 8 + Redis', detail: 'Credit gated AI listing & queue throttling' },
            { step: '03 · Elasticsearch', detail: 'Full text trademark conflict indexing' },
            { step: '04 · MongoDB', detail: 'High volume niche product catalog' },
            { step: '05 · MySQL', detail: 'Accounts, credits, and billing state' }
        ],
        metrics: [
            { label: 'Cost control', value: 'Redis credit gates protect free tier AI.' },
            { label: 'Search speed', value: 'Dedicated Elasticsearch trademark pipeline.' }
        ]
    }
};

function initSplitStage() {
    const items = document.querySelectorAll('.case-item[data-case]');
    const filenameEl = document.getElementById('stage-filename');
    const badgeEl = document.getElementById('stage-badge');
    const titleEl = document.getElementById('stage-title');
    const subtitleEl = document.getElementById('stage-subtitle');
    const flowEl = document.getElementById('stage-flow');
    const metricsEl = document.getElementById('stage-metrics');

    if (!items.length || !flowEl || !metricsEl) return;

    function renderStage(key) {
        const data = CASE_STAGE_DATA[key];
        if (!data) return;

        filenameEl.textContent = data.filename;
        badgeEl.textContent = data.badge;
        titleEl.textContent = data.title;
        subtitleEl.textContent = data.subtitle;

        flowEl.innerHTML = data.flow.map((row) => `
            <div class="stage-flow-row">
                <span class="stage-flow-label">${row.step}</span>
                <span class="stage-flow-status">${row.detail}</span>
            </div>
        `).join('');

        metricsEl.innerHTML = data.metrics.map((m) => `
            <div class="stage-metric-box">
                <dt class="mono">${m.label}</dt>
                <dd>${m.value}</dd>
            </div>
        `).join('');
    }

    items.forEach((btn) => {
        btn.addEventListener('click', () => {
            items.forEach((b) => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
            renderStage(btn.dataset.case);
        });
    });

    renderStage('rideforti');
}

/* ========================================
   3D POINTER TILT ON STAGE
   ======================================== */

function initCardTilt() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (reduceMotion || isTouch) return;

    document.querySelectorAll('[data-tilt]').forEach((card) => {
        let rafId = null;

        card.addEventListener('pointermove', (e) => {
            if (rafId) cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(() => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                const rotateX = (-y * 5).toFixed(2);
                const rotateY = (x * 5).toFixed(2);
                card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            });
        });

        card.addEventListener('pointerleave', () => {
            if (rafId) cancelAnimationFrame(rafId);
            card.style.transform = '';
        });
    });
}

/* ========================================
   COPY EMAIL TO CLIPBOARD
   ======================================== */

function initCopyEmail() {
    const btn = document.getElementById('copy-email-btn');
    const emailEl = document.getElementById('contact-email');
    if (!btn || !emailEl) return;

    btn.addEventListener('click', async () => {
        const text = emailEl.textContent.trim();
        try {
            await navigator.clipboard.writeText(text);
            btn.textContent = 'Copied';
            setTimeout(() => {
                btn.textContent = 'Copy';
            }, 2000);
        } catch (_) {
            btn.textContent = 'Select';
        }
    });
}

/* ========================================
   SCROLL ANIMATIONS & TAGLINE REVEAL
   ======================================== */

function initScrollAnimations() {
    const targets = document.querySelectorAll('.reveal-target');
    if (!targets.length) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
        targets.forEach((el) => el.classList.add('reveal'));
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal');
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    targets.forEach((el) => observer.observe(el));
}

function initTaglineReveal() {
    const statement = document.getElementById('tagline-statement');
    if (!statement) return;

    const words = statement.textContent.trim().split(/\s+/);
    statement.innerHTML = words
        .map((word) => `<span class="reveal-word">${word}</span>`)
        .join(' ');

    const wordEls = Array.from(statement.querySelectorAll('.reveal-word'));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
        wordEls.forEach((el) => el.classList.add('is-visible'));
        return;
    }

    let ticking = false;
    function updateWords() {
        ticking = false;
        const rect = statement.getBoundingClientRect();
        const vh = window.innerHeight;
        const start = vh * 0.85;
        const end = vh * 0.35;
        const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end + rect.height * 0.35)));
        const activeCount = Math.floor(progress * wordEls.length);

        wordEls.forEach((el, idx) => {
            el.classList.toggle('is-visible', idx <= activeCount);
        });
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) updateWords();
        });
    }, { threshold: 0 });
    observer.observe(statement);

    window.addEventListener('scroll', () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(updateWords);
        }
    }, { passive: true });
}

/* ========================================
   LEGAL MODAL
   ======================================== */

const LEGAL_DATA = {
    privacy: {
        title: 'Privacy policy',
        subtitle: 'How contact form data is handled on this portfolio.',
        body: 'Information submitted through the contact form is transmitted via EmailJS solely to respond to your inquiry. No advertising trackers or analytics cookies are stored by this site.'
    },
    terms: {
        title: 'Terms of use',
        subtitle: 'Portfolio showcase and client confidentiality.',
        body: 'Case studies for Crest Infosystems clients summarize architectural responsibilities without exposing proprietary source code, credentials, or confidential client assets.'
    }
};

function initInfoModal() {
    const modal = document.getElementById('info-modal');
    const closeBtn = document.getElementById('modal-close');
    const titleEl = document.getElementById('modal-title');
    const subtitleEl = document.getElementById('modal-subtitle');
    const bodyEl = document.getElementById('modal-body');

    if (!modal || !closeBtn || !titleEl || !subtitleEl || !bodyEl) return;

    function closeModal() {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    document.querySelectorAll('[data-legal]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const data = LEGAL_DATA[btn.dataset.legal];
            if (!data) return;
            titleEl.textContent = data.title;
            subtitleEl.textContent = data.subtitle;
            bodyEl.textContent = data.body;
            modal.classList.add('active');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            closeBtn.focus();
        });
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });
}

/* ========================================
   ACTIVE NAVIGATION & SMOOTH SCROLL
   ======================================== */

function updateActiveNavigation() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.navitems a');
    let current = 'home';

    sections.forEach((section) => {
        if (window.scrollY >= section.offsetTop - 220) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
}

function initNavbarScroll() {
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(() => {
                updateActiveNavigation();
                ticking = false;
            });
        }
    }, { passive: true });
}

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                closeMenu();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                history.pushState(null, '', href);
            }
        });
    });
}

/* ========================================
   FORM VALIDATION
   ======================================== */

function initFormValidation() {
    const form = document.getElementById('form');
    if (!form) return;

    form.querySelectorAll('input, textarea').forEach((input) => {
        input.addEventListener('blur', function () { validateField(this); });
        input.addEventListener('input', function () {
            if (this.classList.contains('error')) validateField(this);
        });
    });
}

function validateField(field) {
    const value = field.value.trim();
    if (field.hasAttribute('required') && !value) {
        showError(field, 'This field is required.');
        return false;
    }
    if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        showError(field, 'Enter a valid email address.');
        return false;
    }
    clearError(field);
    return true;
}

function showError(field, message) {
    field.classList.add('error');
    let errorMsg = field.nextElementSibling;
    if (!errorMsg || !errorMsg.classList.contains('error-message')) {
        errorMsg = document.createElement('span');
        errorMsg.className = 'error-message';
        field.parentNode.insertBefore(errorMsg, field.nextSibling);
    }
    errorMsg.textContent = message;
}

function clearError(field) {
    field.classList.remove('error');
    const errorMsg = field.nextElementSibling;
    if (errorMsg && errorMsg.classList.contains('error-message')) {
        errorMsg.remove();
    }
}

/* ========================================
   CONFIG LOADER & KEYBOARD ESCAPE
   ======================================== */

function loadConfigDetails() {
    if (typeof CONFIG === 'undefined') return;

    const contactEmail = document.getElementById('contact-email');
    const contactPhone = document.getElementById('contact-phone');
    const contactLocation = document.getElementById('contact-location');

    if (contactEmail && CONFIG.CONTACT.EMAIL) {
        contactEmail.href = `mailto:${CONFIG.CONTACT.EMAIL}`;
        contactEmail.textContent = CONFIG.CONTACT.EMAIL;
    }
    if (contactPhone && CONFIG.CONTACT.PHONE) {
        contactPhone.href = `tel:${CONFIG.CONTACT.PHONE.replace(/\s/g, '')}`;
        contactPhone.textContent = CONFIG.CONTACT.PHONE;
    }
    if (contactLocation && CONFIG.CONTACT.LOCATION) {
        contactLocation.textContent = CONFIG.CONTACT.LOCATION;
    }

    const socialLinkedin = document.getElementById('social-linkedin');
    const socialGithub = document.getElementById('social-github');
    const socialTwitter = document.getElementById('social-twitter');
    const socialInstagram = document.getElementById('social-instagram');

    if (socialLinkedin && CONFIG.SOCIAL.LINKEDIN) socialLinkedin.href = CONFIG.SOCIAL.LINKEDIN;
    if (socialGithub && CONFIG.SOCIAL.GITHUB) socialGithub.href = CONFIG.SOCIAL.GITHUB;
    if (socialTwitter && CONFIG.SOCIAL.TWITTER) socialTwitter.href = CONFIG.SOCIAL.TWITTER;
    if (socialInstagram && CONFIG.SOCIAL.INSTAGRAM) socialInstagram.href = CONFIG.SOCIAL.INSTAGRAM;
}

function initKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menuOpen) closeMenu();
    });
}

/* ========================================
   INITIALIZATION
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
    initLiveClock();
    initSplitStage();
    initCardTilt();
    initCopyEmail();
    initScrollAnimations();
    initTaglineReveal();
    initInfoModal();
    initSmoothScroll();
    initNavbarScroll();
    initFormValidation();
    initKeyboardNavigation();
    loadConfigDetails();
    updateActiveNavigation();
});
