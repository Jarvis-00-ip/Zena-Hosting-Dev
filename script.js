document.addEventListener('DOMContentLoaded', () => {

    // --- Vanta.js 3D Background ---
    try {
        VANTA.WAVES({
            el: "#hero",
            mouseControls: true,
            touchControls: true,
            gyroControls: false,
            minHeight: 200.00,
            minWidth: 200.00,
            scale: 1.00,
            scaleMobile: 1.00,
            color: 0x003366, /* Primary Blue */
            shininess: 35.00,
            waveHeight: 15.00,
            waveSpeed: 0.80,
            zoom: 0.85
        });
    } catch (e) {
        console.log("Vanta JS failed to load (offline?):", e);
    }

    // --- Typewriter Effect ---
    const textElement = document.getElementById('typewriter');
    if (textElement) {
        const phrases = ["Sistemista", "Progettista Web", "Problem Solver"];
        let phraseIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let typeSpeed = 100;

        function type() {
            const currentPhrase = phrases[phraseIndex];

            if (isDeleting) {
                textElement.textContent = currentPhrase.substring(0, charIndex - 1);
                charIndex--;
                typeSpeed = 50; // Faster deleting
            } else {
                textElement.textContent = currentPhrase.substring(0, charIndex + 1);
                charIndex++;
                typeSpeed = 100; // Normal typing
            }

            if (!isDeleting && charIndex === currentPhrase.length) {
                isDeleting = true;
                typeSpeed = 2000; // Pause at end
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                typeSpeed = 500; // Pause before new word
            }

            setTimeout(type, typeSpeed);
        }

        setTimeout(type, 1000);
    }

    // --- Smooth Scrolling ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // --- Intersection Observer for Fade-in Animations ---
    const observerOptions = {
        threshold: 0.2
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, observerOptions);

    document.querySelectorAll('.hidden').forEach(el => {
        observer.observe(el);
    });

    // --- Modal Logic ---
    const overlay = document.querySelector('.modal-overlay');
    const modals = document.querySelectorAll('.modal');
    const closeButtons = document.querySelectorAll('.modal-close');
    const tierCards = document.querySelectorAll('.tier-card');

    function openModal(tierId) {
        const modal = document.querySelector(`#modal-tier-${tierId}`);
        if (modal) {
            overlay.classList.add('active');
            modal.classList.add('active');
        }
    }

    function closeModal() {
        overlay.classList.remove('active');
        modals.forEach(modal => modal.classList.remove('active'));
    }

    tierCards.forEach(card => {
        card.addEventListener('click', () => {
            const tier = card.getAttribute('data-tier');
            openModal(tier);
        });
    });

    closeButtons.forEach(btn => btn.addEventListener('click', closeModal));
    overlay.addEventListener('click', closeModal);

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    // --- Iframe Preview Logic ---
    const previewButtons = document.querySelectorAll('.preview-btn');
    const previewModal = document.getElementById('modal-preview');
    const previewFrame = document.getElementById('preview-frame');

    previewButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const url = btn.getAttribute('data-url');
            if (url && previewModal && previewFrame) {
                previewFrame.src = url;
                overlay.classList.add('active');
                previewModal.classList.add('active');
            }
        });
    });

    // Clear iframe src when closing any modal to stop playing media/loading
    modals.forEach(modal => {
        const closeBtn = modal.querySelector('.modal-close');
        /* We use the observer/logic already in place, but we need to hook into the 'closeModal' function
           to clear the iframe specifically if it looks like the preview modal. */
    });

    // Enhance closeModal to clear iframe
    const originalCloseModal = closeModal;
    closeModal = function () {
        overlay.classList.remove('active');
        modals.forEach(modal => modal.classList.remove('active'));
        if (previewFrame) {
            setTimeout(() => { // Small delay to allow transition
                previewFrame.src = '';
            }, 300);
        }
    };

    // Re-bind click listeners to the new closeModal function references if necessary, 
    // or just rely on the fact that existing listeners invoke 'closeModal' which is now updated?
    // WARNING: 'const closeModal' was defined above. We cannot reassign a const.
    // Let's refactor the Modal Logic slightly to accommodate this cleanly.

    // --- REFACTORED MODAL LOGIC FOR PREVIEW SUPPORT ---
    function handleCloseModal() {
        overlay.classList.remove('active');
        modals.forEach(modal => modal.classList.remove('active'));
        if (previewFrame) {
            // Wait for transition to finish before clearing src
            setTimeout(() => { previewFrame.src = ''; }, 300);
        }
    }

    // Overwrite previous listeners with new handler
    overlay.removeEventListener('click', closeModal); // Remove old
    overlay.addEventListener('click', handleCloseModal); // Add new

    closeButtons.forEach(btn => {
        btn.removeEventListener('click', closeModal); // Remove old
        btn.addEventListener('click', handleCloseModal); // Add new
    });

    document.removeEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') handleCloseModal();
    });


    // --- Cookie Banner Logic ---
    const cookieBanner = document.getElementById('cookie-banner');
    const acceptCookiesBtn = document.getElementById('accept-cookies');

    if (cookieBanner && acceptCookiesBtn) {
        // Check if cookie consent is already stored
        const cookiesAccepted = localStorage.getItem('cookiesAccepted');

        if (!cookiesAccepted) {
            // Show banner after a short delay
            setTimeout(() => {
                cookieBanner.classList.remove('hidden-banner');
            }, 1000);
        }

        acceptCookiesBtn.addEventListener('click', () => {
            localStorage.setItem('cookiesAccepted', 'true');
            cookieBanner.classList.add('hidden-banner');
        });
    }

    // --- Form Validation ---
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = form.querySelector('#name').value.trim();
            const email = form.querySelector('#email').value.trim();
            const message = form.querySelector('#message').value.trim();

            if (!name || !email || !message) {
                alert('Per favore, compila tutti i campi.');
                return;
            }

            if (!validateEmail(email)) {
                alert('Per favore, inserisci un indirizzo email valido.');
                return;
            }

            // Simulate sending
            alert(`Grazie ${name}! Il tuo messaggio è stato ricevuto. Ti contatteremo presto.`);
            form.reset();
        });
    }

    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
});
