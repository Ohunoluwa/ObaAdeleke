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

        navLinks.forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });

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

    // --- 3. Contact Form Submission Handler (Web3Forms) ---
    const WEB3FORMS_ACCESS_KEY = 'YOUR_WEB3FORMS_ACCESS_KEY';

    if (contactForm) {
        const btn = contactForm.querySelector('button[type="submit"]');
        const originalText = btn ? btn.innerHTML : '';

        // Accessible status message below the form footer
        const statusMsg = document.createElement('p');
        statusMsg.setAttribute('role', 'status');
        statusMsg.setAttribute('aria-live', 'polite');
        statusMsg.style.cssText = 'margin-top: 0.9rem; font-size: 0.85rem; min-height: 1.2em; transition: opacity 0.25s ease;';
        contactForm.appendChild(statusMsg);

        function resetButtonState(delay = 3500) {
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.style.background = '';
                btn.style.color = '';
                btn.style.cursor = '';
                btn.disabled = false;
                statusMsg.textContent = '';
            }, delay);
        }

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!btn || btn.disabled) return;

            if (WEB3FORMS_ACCESS_KEY === 'b2a5eec8-bf8b-4724-a78e-51fd6fe4f10e') {
                statusMsg.style.color = '#f87171';
                statusMsg.textContent = 'Setup required: Add your Web3Forms access key in contact.js.';
                return;
            }

            const formData = new FormData(contactForm);
            const rawSubject = formData.get('subject')?.toString().trim() || 'New Portfolio Inquiry';

            const payload = {
                access_key: WEB3FORMS_ACCESS_KEY,
                from_name: 'Oba-Adeleke Portfolio',
                subject: `[Portfolio] ${rawSubject}`,
                name: formData.get('name')?.toString().trim(),
                email: formData.get('email')?.toString().trim(),
                message: formData.get('message')?.toString().trim(),
                email_updates: formData.get('updates') ? 'Yes' : 'No',
                botcheck: formData.get('botcheck') || ''
            };

            // Lock button & show loading state
            btn.disabled = true;
            btn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Sending...';
            btn.style.opacity = '0.75';
            btn.style.cursor = 'not-allowed';
            statusMsg.textContent = '';

            try {
                const response = await fetch('https://api.web3forms.com/submit', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    btn.innerHTML = '<i class="ph ph-check-circle"></i> Message Sent!';
                    btn.style.background = 'var(--accent-green)';
                    btn.style.color = 'var(--bg-dark)';
                    btn.style.opacity = '1';

                    statusMsg.style.color = 'var(--accent-green)';
                    statusMsg.textContent = 'Thanks for reaching out! Your message has been delivered.';

                    contactForm.reset();
                    resetButtonState(3500);
                } else {
                    throw new Error(result.message || 'Submission failed.');
                }
            } catch (error) {
                btn.innerHTML = '<i class="ph ph-warning-circle"></i> Failed to Send';
                btn.style.background = '#ef4444';
                btn.style.color = '#ffffff';
                btn.style.opacity = '1';

                statusMsg.style.color = '#f87171';
                statusMsg.textContent = error.message || 'Network error. Please check your connection and try again.';

                resetButtonState(4000);
            }
        });
    }
});