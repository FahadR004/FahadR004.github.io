(function () {
    'use strict';
    /* ------------------------------------------------------------
        1. Sticky Header Shadow & Active Nav Link on Scroll
        ------------------------------------------------------------ */
    const header = document.getElementById('siteHeader');
    const navLinks = Array.from(document.querySelectorAll('#navLinks a'));
    const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

    function updateHeaderAndNav() {
    if (window.scrollY > 10) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }

    const scrollPos = window.scrollY + 140;
    let currentSection = null;

    for (const sec of sections) {
        if (sec.offsetTop <= scrollPos) {
        currentSection = sec.id;
        }
    }

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        link.classList.toggle('active', href === '#' + currentSection);
    });
    }

    window.addEventListener('scroll', updateHeaderAndNav, { passive: true });
    updateHeaderAndNav();

    /* ------------------------------------------------------------
        2. Mobile Navigation Toggle
        ------------------------------------------------------------ */
    const menuToggle = document.getElementById('menuToggle');
    const navList = document.getElementById('navLinks');

    menuToggle.addEventListener('click', () => {
    const isOpen = navList.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close mobile menu when a link is clicked
    navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navList.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
    });
    });

    /* ------------------------------------------------------------
        3. Scroll Reveal via IntersectionObserver
        ------------------------------------------------------------ */
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
            }
        });
        },
        { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach(el => revealObserver.observe(el));
    } else {
    revealEls.forEach(el => el.classList.add('in-view'));
    }

    /* ------------------------------------------------------------
        4. Hero Stat Counter Animation (03 Projects / 45 Skills)
        ------------------------------------------------------------ */
    function animateCounters() {
    const counters = document.querySelectorAll('[data-count]');
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-count'), 10);
        const pad = parseInt(counter.getAttribute('data-pad') || '2', 10);
        const duration = 1100;
        const startTime = performance.now();

        function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // easeOutCubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        counter.textContent = String(current).padStart(pad, '0');
        if (progress < 1) {
            requestAnimationFrame(tick);
        } else {
            counter.textContent = String(target).padStart(pad, '0');
        }
        }

        requestAnimationFrame(tick);
    });
    }

    // Trigger once on load
    window.addEventListener('load', () => {
    setTimeout(animateCounters, 250);
    });

    /* ------------------------------------------------------------
        5. Project Accordion ("VIEW DETAILS +")
        ------------------------------------------------------------ */
    const detailButtons = document.querySelectorAll('.details-toggle');
    detailButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('aria-controls');
        const target = document.getElementById(targetId);
        const expanded = btn.getAttribute('aria-expanded') === 'true';

        btn.setAttribute('aria-expanded', String(!expanded));
        target.classList.toggle('open', !expanded);

        // Update label text
        const labelSpan = btn.querySelector('span:first-child');
        if (labelSpan) {
        labelSpan.textContent = expanded ? 'View Details' : 'Hide Details';
        }
    });
    });

/* ------------------------------------------------------------
6. Skills Category Filtering (CH-A) — default: Languages
------------------------------------------------------------ */
const filterPills = document.querySelectorAll('.filter-pill');
const techList = document.getElementById('technicalSkillList');
const techItems = Array.from(techList.querySelectorAll('li'));

function applySkillFilter(filter) {
let visibleIndex = 0;

techItems.forEach(item => {
    const cat = item.getAttribute('data-cat');
    const match = filter === 'all' || cat === filter;

    if (match) {
    item.style.display = 'flex';
    visibleIndex += 1;

    const idxSpan = item.querySelector('.skill-idx');
    if (idxSpan) {
        idxSpan.textContent = String(visibleIndex).padStart(2, '0');
    }

    // Re-trigger subtle entrance animation
    item.style.animation = 'none';
    void item.offsetWidth;
    item.style.animation = '';
    } else {
    item.style.display = 'none';
    }
});
}

filterPills.forEach(pill => {
pill.addEventListener('click', () => {
    filterPills.forEach(p => {
    p.classList.remove('active');
    p.setAttribute('aria-selected', 'false');
    });
    pill.classList.add('active');
    pill.setAttribute('aria-selected', 'true');
    applySkillFilter(pill.getAttribute('data-filter'));
});
});

// Select Languages by default on page load
applySkillFilter('lang');

    /* ------------------------------------------------------------
        7. Contact Copy-to-Clipboard Buttons
        ------------------------------------------------------------ */
    function setupCopyButton(btnId, textToCopy) {
    const btn = document.getElementById(btnId);
    if (!btn) return;

    btn.addEventListener('click', async () => {
        const originalText = btn.textContent;
        try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(textToCopy);
        } else {
            // Fallback for older browsers / file protocol
            const textArea = document.createElement('textarea');
            textArea.value = textToCopy;
            textArea.style.position = 'fixed';
            textArea.style.opacity = '0';
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        }
        btn.textContent = 'Copied ✓';
        btn.style.background = '#10B981';
        btn.style.borderColor = '#10B981';
        btn.style.color = '#fff';
        } catch (err) {
        btn.textContent = 'Press Ctrl+C';
        }

        setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
        btn.style.borderColor = '';
        btn.style.color = '';
        }, 2200);
    });
    }

    setupCopyButton('copyEmailBtn', 'fahad.rasheed004@gmail.com');
    setupCopyButton('copyPhoneBtn', '+92-333-1261016');

    /* ------------------------------------------------------------
    8. Dark Mode Toggle (persisted + respects OS preference)
    ------------------------------------------------------------ */
    const themeToggle = document.getElementById('themeToggle');
    const root = document.documentElement;

    function getStoredTheme() {
    try { return localStorage.getItem('theme'); } catch (e) { return null; }
    }

    function storeTheme(theme) {
    try { localStorage.setItem('theme', theme); } catch (e) { /* ignore */ }
    }

    function applyTheme(theme) {
    if (theme === 'dark') {
        root.setAttribute('data-theme', 'dark');
        themeToggle.setAttribute('aria-pressed', 'true');
        themeToggle.setAttribute('aria-label', 'Switch to light mode');
    } else {
        root.removeAttribute('data-theme');
        themeToggle.setAttribute('aria-pressed', 'false');
        themeToggle.setAttribute('aria-label', 'Switch to dark mode');
    }
    }

    const storedTheme = getStoredTheme();
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(storedTheme || (prefersDark ? 'dark' : 'light'));

    themeToggle.addEventListener('click', () => {
    const isDark = root.getAttribute('data-theme') === 'dark';
    const nextTheme = isDark ? 'light' : 'dark';
    applyTheme(nextTheme);
    storeTheme(nextTheme);
    });

    // Follow OS changes if user hasn't picked a theme yet
    if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener && mq.addEventListener('change', (e) => {
        if (!getStoredTheme()) applyTheme(e.matches ? 'dark' : 'light');
    });
    }

})();