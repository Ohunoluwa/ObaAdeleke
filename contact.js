document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Mobile Menu Toggle ---
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const desktopNav = document.querySelector('.desktop-nav');
    const navLinks = document.querySelectorAll('.nav-links a');

    if (mobileMenuBtn && desktopNav) {
        const icon = mobileMenuBtn.querySelector('i');

        function closeMobileMenu() {
            desktopNav.classList.remove('active');
            mobileMenuBtn.setAttribute('aria-expanded', 'false');
            if (icon) {
                icon.classList.remove('ph-x');
                icon.classList.add('ph-list');
            }
        }

        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = desktopNav.classList.toggle('active');
            mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));

            if (icon) {
                icon.classList.toggle('ph-list', !isOpen);
                icon.classList.toggle('ph-x', isOpen);
            }
        });

        // Automatically close the menu when any page link or Download CV is clicked
        navLinks.forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });

        // Close mobile drawer on Escape key or when resizing to desktop
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && desktopNav.classList.contains('active')) {
                closeMobileMenu();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 767 && desktopNav.classList.contains('active')) {
                closeMobileMenu();
            }
        });
    }

    // --- 2. Smooth Scroll & Focus from Bottom CTA ("Let's Connect") ---
    const connectCta = document.querySelector('a[href="#contactForm"]');
    const contactForm = document.getElementById('contactForm');

    if (connectCta && contactForm) {
        connectCta.addEventListener('click', (e) => {
            e.preventDefault();
            contactForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
            const nameInput = contactForm.querySelector('input[name="name"]');
            if (nameInput) {
                setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
            }
        });
    }

    // --- 3. Contact Form Submission Handler ---
    if (contactForm) {
        const btn = contactForm.querySelector('button[type="submit"]');
        const originalText = btn ? btn.innerHTML : '';

        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!btn || btn.disabled) return;

            // Structured payload ready for backend/API integration (e.g., Formspree, EmailJS, Supabase)
            const formData = new FormData(contactForm);
            const payload = {
                name: formData.get('name')?.toString().trim(),
                email: formData.get('email')?.toString().trim(),
                subject: formData.get('subject')?.toString().trim(),
                message: formData.get('message')?.toString().trim(),
                updates: Boolean(formData.get('updates'))
            };
            void payload;

            // Lock button & show loading state
            btn.disabled = true;
            btn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Sending...';
            btn.style.opacity = '0.75';
            btn.style.cursor = 'not-allowed';

            // Simulate API call delay
            setTimeout(() => {
                btn.innerHTML = '<i class="ph ph-check-circle"></i> Message Sent!';
                btn.style.background = 'var(--accent-green)';
                btn.style.color = 'var(--bg-dark)';
                btn.style.opacity = '1';

                contactForm.reset();

                // Restore button after 3 seconds
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.style.background = '';
                    btn.style.color = '';
                    btn.style.cursor = '';
                    btn.disabled = false;
                }, 3000);
            }, 1500);
        });
    }
});