document.addEventListener('DOMContentLoaded', () => {
    // =========================================================================
    // 1. MOBILE MENU TOGGLE & ACTIVE LINK SYNC
    // =========================================================================
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const desktopNav = document.querySelector('.desktop-nav');
    const navLinks = document.querySelectorAll('.nav-links a');

    if (mobileMenuBtn && desktopNav) {
        const icon = mobileMenuBtn.querySelector('i');

        mobileMenuBtn.addEventListener('click', () => {
            desktopNav.classList.toggle('active');

            if (desktopNav.classList.contains('active')) {
                icon.classList.remove('ph-list');
                icon.classList.add('ph-x');
            } else {
                icon.classList.remove('ph-x');
                icon.classList.add('ph-list');
            }
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                // Close mobile drawer automatically
                desktopNav.classList.remove('active');
                icon.classList.remove('ph-x');
                icon.classList.add('ph-list');

                // Update active indicator for same-page section links
                if (link.getAttribute('href').startsWith('#')) {
                    navLinks.forEach(l => l.classList.remove('active'));
                    link.classList.add('active');
                }
            });
        });
    }

    // =========================================================================
    // 2. FEATURED PROJECTS FILTERING LOGIC
    // =========================================================================
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');

                if (filterValue === 'all' || filterValue === cardCategory) {
                    card.classList.remove('hide-project');
                } else {
                    card.classList.add('hide-project');
                }
            });
        });
    });

    // =========================================================================
    // 3. LIVE HERO-VISUAL LOOP (Sparkline Draw & Metric Count-Up)
    // =========================================================================
    const heroVisual = document.querySelector('.hero-visual');

    if (heroVisual) {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            heroVisual.classList.add('is-live');
        } else {
            let isHovered = false;

            const metricEls = Array.from(heroVisual.querySelectorAll('.data-card h3, .projects-card h3'))
                .map(el => {
                    const raw = el.textContent.trim();
                    const match = raw.match(/^([^0-9.-]*)([0-9.,]+)(.*)$/);
                    if (!match) return null;

                    const numStr = match[2].replace(/,/g, '');
                    const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;

                    return {
                        el,
                        prefix: match[1],
                        target: parseFloat(numStr),
                        suffix: match[3],
                        decimals
                    };
                })
                .filter(Boolean);

            function animateMetrics() {
                const duration = 900;

                metricEls.forEach(item => {
                    const startTime = performance.now();

                    function tick(now) {
                        const elapsed = now - startTime;
                        const progress = Math.min(elapsed / duration, 1);
                        const eased = 1 - Math.pow(1 - progress, 3);
                        const current = item.target * eased;

                        const formatted = current.toLocaleString('en-US', {
                            minimumFractionDigits: item.decimals,
                            maximumFractionDigits: item.decimals
                        });

                        item.el.textContent = `${item.prefix}${formatted}${item.suffix}`;

                        if (progress < 1) {
                            requestAnimationFrame(tick);
                        }
                    }

                    requestAnimationFrame(tick);
                });
            }

            function playHeroCycle() {
                if (heroVisual.offsetParent === null) return;

                heroVisual.classList.add('is-resetting');
                heroVisual.classList.remove('is-live');
                void heroVisual.offsetWidth;

                requestAnimationFrame(() => {
                    heroVisual.classList.remove('is-resetting');
                    heroVisual.classList.add('is-live');
                    animateMetrics();
                });
            }

            heroVisual.addEventListener('mouseenter', () => { isHovered = true; });
            heroVisual.addEventListener('mouseleave', () => { isHovered = false; });

            playHeroCycle();

            setInterval(() => {
                if (!isHovered && !document.hidden) {
                    playHeroCycle();
                }
            }, 3000);
        }
    }

    // =========================================================================
    // 4. BACK TO TOP BUTTON
    // =========================================================================
    const backToTopBtn = document.querySelector('.back-to-top');
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
});