document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Mobile Menu Toggle ---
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
                desktopNav.classList.remove('active');
                icon.classList.remove('ph-x');
                icon.classList.add('ph-list');
            });
        });
    }

    // --- 2. View Switcher Logic (Data vs Front-End + AOS Sync) ---
    const switchBtns = document.querySelectorAll('.switch-btn');
    const views = document.querySelectorAll('.portfolio-view');

    function switchPortfolioView(targetId) {
        switchBtns.forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-target') === targetId);
        });

        views.forEach(view => {
            if (view.id === targetId) {
                view.style.display = 'block';
                // Reset hidden AOS elements so they recalculate offsets & animate in cleanly
                view.querySelectorAll('[data-aos]').forEach(el => {
                    el.classList.remove('aos-animate');
                });
            } else {
                view.style.display = 'none';
            }
        });

        if (typeof AOS !== 'undefined') {
            setTimeout(() => {
                AOS.refreshHard();
            }, 20);
        }
    }

    switchBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            switchPortfolioView(targetId);
        });
    });

    // Support direct ?view=frontend or ?view=data links from index.html
    const urlView = new URLSearchParams(window.location.search).get('view');
    if (urlView === 'frontend') {
        switchPortfolioView('frontend-view');
    } else if (urlView === 'data') {
        switchPortfolioView('data-view');
    }

    // --- 3. Filtering Logic (Data View) ---
    const searchInput = document.querySelector('.search-box input');
    const filterRadios = document.querySelectorAll('.data-category-filters .custom-radio input');
    const dataPills = document.querySelectorAll('.data-pills .pill');
    const toolCheckboxes = document.querySelectorAll('.custom-checkbox input');
    const clearBtn = document.querySelector('.clear-btn');
    const dataProjectCards = document.querySelectorAll('#data-project-list .project-list-card');

    function filterDataProjects() {
        if (!searchInput) return;

        const searchTerm = searchInput.value.toLowerCase().trim();

        let activeCategory = 'All Projects';
        const checkedRadio = document.querySelector('.data-category-filters .custom-radio input:checked');
        if (checkedRadio) {
            activeCategory = checkedRadio.parentElement.querySelector('.label-text').innerText.trim();
        }

        const activeTools = Array.from(toolCheckboxes)
            .filter(checkbox => checkbox.checked)
            .map(checkbox => checkbox.parentElement.querySelector('.label-text').innerText.trim().toLowerCase());

        dataProjectCards.forEach(card => {
            const title = card.querySelector('h3').innerText.toLowerCase();
            const desc = card.querySelector('p').innerText.toLowerCase();
            const badges = Array.from(card.querySelectorAll('.badge')).map(b => b.innerText.trim());
            const toolsOnCard = Array.from(card.querySelectorAll('.tool-tag')).map(t => t.innerText.trim().toLowerCase());

            const matchesSearch = title.includes(searchTerm) || desc.includes(searchTerm);
            const matchesCategory = (activeCategory === 'All Projects') || badges.includes(activeCategory);

            let matchesTools = true;
            if (activeTools.length > 0) {
                matchesTools = activeTools.every(activeTool =>
                    toolsOnCard.some(cardTool => cardTool.includes(activeTool))
                );
            }

            card.style.display = (matchesSearch && matchesCategory && matchesTools) ? 'flex' : 'none';
        });

        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }
    }

    if (searchInput) searchInput.addEventListener('input', filterDataProjects);

    filterRadios.forEach(radio => {
        radio.addEventListener('change', function () {
            document.querySelectorAll('.data-category-filters .custom-radio').forEach(r => r.classList.remove('active'));
            this.parentElement.classList.add('active');

            const selectedText = this.parentElement.querySelector('.label-text').innerText.trim();
            dataPills.forEach(pill => {
                pill.classList.toggle('active', pill.innerText.trim() === selectedText);
            });
            filterDataProjects();
        });
    });

    dataPills.forEach(pill => {
        pill.addEventListener('click', function () {
            const selectedText = this.innerText.trim();
            dataPills.forEach(p => p.classList.remove('active'));
            this.classList.add('active');

            filterRadios.forEach(radio => {
                const radioText = radio.parentElement.querySelector('.label-text').innerText.trim();
                const isMatch = radioText === selectedText;
                radio.checked = isMatch;
                radio.parentElement.classList.toggle('active', isMatch);
            });
            filterDataProjects();
        });
    });

    toolCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', filterDataProjects);
    });

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            searchInput.value = '';
            toolCheckboxes.forEach(checkbox => { checkbox.checked = false; });

            filterRadios.forEach(radio => {
                const radioText = radio.parentElement.querySelector('.label-text').innerText.trim();
                if (radioText === 'All Projects') {
                    radio.checked = true;
                    radio.parentElement.classList.add('active');
                } else {
                    radio.checked = false;
                    radio.parentElement.classList.remove('active');
                }
            });

            dataPills.forEach(pill => {
                pill.classList.toggle('active', pill.innerText.trim() === 'All Projects');
            });

            filterDataProjects();
        });
    }

    // --- 4. Filtering Logic (Front-End View) ---
    const fePills = document.querySelectorAll('.fe-pills .pill');
    const feProjectCards = document.querySelectorAll('#frontend-project-list .fe-card');

    fePills.forEach(pill => {
        pill.addEventListener('click', function () {
            fePills.forEach(p => p.classList.remove('active'));
            this.classList.add('active');

            const filterType = this.getAttribute('data-filter') || 'All Projects';

            feProjectCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                card.style.display = (filterType === 'All Projects' || cardCategory === filterType) ? 'flex' : 'none';
            });

            if (typeof AOS !== 'undefined') {
                AOS.refresh();
            }
        });
    });

    // --- 5. Continuous Realistic Sales Dashboard Loop (#salesDashboard) ---
    let dashboardLoopTimer = null;
    let isDashboardHovered = false;

    function animateSalesDashboard() {
        const dashboard = document.getElementById('salesDashboard');
        if (!dashboard || dashboard.offsetParent === null) return;

        dashboard.classList.add('is-resetting');
        dashboard.classList.remove('is-animated');
        void dashboard.offsetWidth;

        dashboard.classList.remove('is-resetting');
        dashboard.classList.add('is-animated', 'is-syncing');
        setTimeout(() => dashboard.classList.remove('is-syncing'), 700);

        const counters = dashboard.querySelectorAll('.kpi-value');
        const duration = 1400;

        counters.forEach(counter => {
            const target = parseFloat(counter.dataset.target);
            const prefix = counter.dataset.prefix || '';
            const suffix = counter.dataset.suffix || '';
            const decimals = parseInt(counter.dataset.decimals || '0', 10);
            const startTime = performance.now();

            function updateCount(now) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = target * eased;

                const formatted = current.toLocaleString('en-US', {
                    minimumFractionDigits: decimals,
                    maximumFractionDigits: decimals
                });

                counter.textContent = `${prefix}${formatted}${suffix}`;

                if (progress < 1) {
                    requestAnimationFrame(updateCount);
                }
            }

            requestAnimationFrame(updateCount);
        });
    }

    function startDashboardLoop() {
        if (dashboardLoopTimer) clearInterval(dashboardLoopTimer);
        animateSalesDashboard();

        dashboardLoopTimer = setInterval(() => {
            if (!isDashboardHovered && !document.hidden) {
                animateSalesDashboard();
            }
        }, 4500);
    }

    const salesDashboardEl = document.getElementById('salesDashboard');
    if (salesDashboardEl) {
        salesDashboardEl.addEventListener('mouseenter', () => { isDashboardHovered = true; });
        salesDashboardEl.addEventListener('mouseleave', () => { isDashboardHovered = false; });
    }

    startDashboardLoop();

    // --- 6. Front-End Hero Live Workbench Animation (#frontendShowcase) ---
    const workbench = document.getElementById('frontendShowcase');
    if (workbench) {
        let isHovered = false;
        let wasVisible = false;

        function isWorkbenchVisible() {
            return workbench.offsetParent !== null && getComputedStyle(workbench).visibility !== 'hidden';
        }

        function animateCounters() {
            const scoreEls = workbench.querySelectorAll('.fe-score-val');
            const duration = 1600;

            scoreEls.forEach(el => {
                const target = parseInt(el.dataset.target || '100', 10);
                const suffix = el.dataset.suffix || '';
                const startTime = performance.now();

                function tick(now) {
                    const elapsed = now - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    el.textContent = `${Math.round(target * eased)}${suffix}`;

                    if (progress < 1) {
                        requestAnimationFrame(tick);
                    }
                }

                requestAnimationFrame(tick);
            });
        }

        function playFrontendCycle() {
            if (!isWorkbenchVisible()) return;

            workbench.classList.add('is-resetting');
            workbench.classList.remove('is-animated');
            void workbench.offsetWidth;

            requestAnimationFrame(() => {
                workbench.classList.remove('is-resetting');
                workbench.classList.add('is-animated');
                animateCounters();
            });
        }

        workbench.addEventListener('mouseenter', () => { isHovered = true; });
        workbench.addEventListener('mouseleave', () => { isHovered = false; });

        switchBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                setTimeout(playFrontendCycle, 60);
            });
        });

        const observer = new MutationObserver(() => {
            const nowVisible = isWorkbenchVisible();
            if (!wasVisible && nowVisible) {
                playFrontendCycle();
            }
            wasVisible = nowVisible;
        });

        observer.observe(document.body, {
            attributes: true,
            subtree: true,
            attributeFilter: ['class', 'style', 'hidden']
        });

        if (isWorkbenchVisible()) {
            wasVisible = true;
            playFrontendCycle();
        }

        setInterval(() => {
            if (isWorkbenchVisible() && !isHovered && !document.hidden) {
                playFrontendCycle();
            }
        }, 4200);
    }
});