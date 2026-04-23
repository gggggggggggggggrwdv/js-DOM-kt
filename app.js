document.addEventListener('DOMContentLoaded', () => {
    // 1. Create and manage custom cursor (Mouse Events)
    const cursor = document.createElement('div');
    cursor.classList.add('custom-cursor');
    document.body.appendChild(cursor);

    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
        
        // Parallax effect on specific elements
        const parallaxBg = document.querySelector('.parallax-bg');
        if (parallaxBg) {
            const x = (window.innerWidth / 2 - e.pageX) / 50;
            const y = (window.innerHeight / 2 - e.pageY) / 50;
            parallaxBg.style.transform = `translate(${x}px, ${y}px) scale(1.1)`;
        }
    });

    // Custom interaction cursor hover
    const updateInteractables = () => {
        const interactables = document.querySelectorAll('a, button, input, .planet-card, .carousel-btn, .avatar-option, .accordion-btn, .lightbox-close, .modal-btn');
        interactables.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursor.classList.add('active');
            });
            el.addEventListener('mouseleave', () => {
                cursor.classList.remove('active');
            });
        });
    };
    updateInteractables();

    // 2. Global Keyboard Event: "Space" for Warp Speed
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
            e.preventDefault(); // Prevent scrolling
            document.body.classList.add('warp-active');
            setTimeout(() => {
                document.body.classList.remove('warp-active');
            }, 1000);
        }
    });

    // ==========================================
    // MODULE: HOME PAGE (CAROUSEL)
    // ==========================================
    if (document.body.id === 'page-home') {
        const slides = document.querySelectorAll('.carousel-slide');
        const prevBtn = document.querySelector('.prev-btn');
        const nextBtn = document.querySelector('.next-btn');
        let currentSlide = 0;

        if (slides.length > 0) {
            const updateCarousel = () => {
                slides.forEach((slide, idx) => {
                    if (idx === currentSlide) {
                        slide.classList.add('active-slide');
                    } else {
                        slide.classList.remove('active-slide');
                    }
                });
            };

            const nextSlide = () => {
                currentSlide = (currentSlide + 1) % slides.length;
                updateCarousel();
            };

            const prevSlide = () => {
                currentSlide = (currentSlide - 1 + slides.length) % slides.length;
                updateCarousel();
            };

            nextBtn.addEventListener('click', nextSlide);
            prevBtn.addEventListener('click', prevSlide);

            // Carousel Keyboard Events (Arrows)
            document.addEventListener('keydown', (e) => {
                if (e.code === 'ArrowRight') nextSlide();
                if (e.code === 'ArrowLeft') prevSlide();
            });
        }
    }

    // ==========================================
    // MODULE: DESTINATIONS PAGE (LIGHTBOX)
    // ==========================================
    if (document.body.id === 'page-dest') {
        const cards = document.querySelectorAll('.planet-card');
        let currentIndex = -1;

        // Create Lightbox DOM structure dynamically
        const lightbox = document.createElement('div');
        lightbox.classList.add('lightbox');
        lightbox.innerHTML = `
            <span class="lightbox-close">&times;</span>
            <img src="" alt="Lightbox Image">
        `;
        document.body.appendChild(lightbox);
        updateInteractables(); // Re-bind new dynamic elements to logic

        const lbImage = lightbox.querySelector('img');
        const lbClose = lightbox.querySelector('.lightbox-close');

        const openLightbox = (imgSrc) => {
            lbImage.src = imgSrc;
            lightbox.classList.add('active');
        };

        const closeLightbox = () => {
            lightbox.classList.remove('active');
        };

        lbClose.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox(); // Close on backdrop click
        });

        // Binding to cards
        cards.forEach((card, index) => {
            const img = card.querySelector('img');
            card.addEventListener('click', () => {
                openLightbox(img.src);
            });

            card.addEventListener('mouseenter', () => {
               if(currentIndex >= 0 && cards[currentIndex]) cards[currentIndex].classList.remove('focused');
               currentIndex = index;
               card.classList.add('focused');
            });
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (lightbox.classList.contains('active')) {
                if (e.code === 'Escape') closeLightbox();
                return; // Stop other nav if lightbox is open
            }

            if (e.code === 'ArrowRight') {
                if (currentIndex < cards.length - 1) {
                    if (currentIndex >= 0) cards[currentIndex].classList.remove('focused');
                    currentIndex++;
                    cards[currentIndex].classList.add('focused');
                }
            } else if (e.code === 'ArrowLeft') {
                if (currentIndex > 0) {
                    cards[currentIndex].classList.remove('focused');
                    currentIndex--;
                    cards[currentIndex].classList.add('focused');
                }
            } else if (e.code === 'Enter') {
                if (currentIndex >= 0 && currentIndex < cards.length) {
                   cards[currentIndex].click(); // Trigger lightbox
                }
            }
        });
    }

    // ==========================================
    // MODULE: BOOKING PAGE (ACCORDION, POPUP, PICKER)
    // ==========================================
    if (document.body.id === 'page-booking') {
        
        // --- Hacker Text Effect ---
        const inputs = document.querySelectorAll('input[type="text"]');
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';

        inputs.forEach(input => {
            let originalLabelText = input.previousElementSibling.innerText;
            let timeout;

            input.addEventListener('keyup', (e) => {
                const label = input.previousElementSibling;
                label.classList.add('hacker-effect');
                
                let iterations = 0;
                clearInterval(timeout);
                timeout = setInterval(() => {
                    label.innerText = label.innerText.split('').map((letter, index) => {
                        if (index < iterations) {
                            return originalLabelText[index];
                        }
                        return chars[Math.floor(Math.random() * chars.length)];
                    }).join('');

                    if (iterations >= originalLabelText.length) {
                        clearInterval(timeout);
                        label.classList.remove('hacker-effect');
                        label.innerText = originalLabelText;
                    }
                    iterations += 1 / 3;
                }, 30);
            });
        });

        // --- Range Slider ---
        const range = document.getElementById('passengers');
        const passLabel = document.getElementById('passCount');
        if (range && passLabel) {
            range.addEventListener('input', (e) => {
                passLabel.innerText = e.target.value;
                passLabel.style.textShadow = `0 0 ${e.target.value * 5}px var(--neon-pink)`;
            });
        }

        // --- Image Picker ---
        const avatars = document.querySelectorAll('.avatar-option');
        const hiddenAvatarInput = document.getElementById('selected-avatar');
        avatars.forEach(avatar => {
            avatar.addEventListener('click', () => {
                avatars.forEach(a => a.classList.remove('selected'));
                avatar.classList.add('selected');
                hiddenAvatarInput.value = avatar.getAttribute('data-avatar');
            });
        });

        // --- Accordion ---
        const accordions = document.querySelectorAll('.accordion-btn');
        accordions.forEach(acc => {
            acc.addEventListener('click', function() {
                this.classList.toggle('active');
                const panel = this.nextElementSibling;
                if (panel.style.maxHeight) {
                    panel.style.maxHeight = null;
                } else {
                    panel.style.maxHeight = panel.scrollHeight + "px";
                }
            });
        });

        // --- Popup Modal ---
        // Dynamically creating popup with JS
        const popupOverlay = document.createElement('div');
        popupOverlay.classList.add('modal-overlay');
        popupOverlay.innerHTML = `
            <div class="modal-box">
                <h2 id="modal-title">SUCCESS</h2>
                <p id="modal-desc">Booking successfully received by the central network.</p>
                <button class="modal-btn">CLOSE CONNECTION</button>
            </div>
        `;
        document.body.appendChild(popupOverlay);
        updateInteractables();

        const closePopupBtn = popupOverlay.querySelector('.modal-btn');
        const form = document.querySelector('.booking-form');

        closePopupBtn.addEventListener('click', () => {
            popupOverlay.classList.remove('active');
            form.reset(); // Reset form after success
            avatars.forEach(a => a.classList.remove('selected'));
            hiddenAvatarInput.value = '';
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Validation
            const name = document.getElementById('name').value;
            const avatar = hiddenAvatarInput.value;
            
            if(!avatar) {
                alert("Please select a passenger avatar!");
                return;
            }

            // Show Custom Popup
            popupOverlay.querySelector('#modal-desc').innerText = `Passenger ${name} confirmed for launch. Avatar: ${avatar}.`;
            popupOverlay.classList.add('active');
        });
    }
});
