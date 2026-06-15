/* ==========================================================================
   Interactive Wedding Invitation - Interactive Logic
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // ----------------------------------------------------------------------
    // Elements & Global States
    // ----------------------------------------------------------------------
    const landingOverlay = document.getElementById("landing-overlay");
    const envelope = document.getElementById("envelope");
    const waxSeal = document.getElementById("wax-seal");
    
    const scratchOverlay = document.getElementById("scratch-overlay");
    const scratchCanvas = document.getElementById("scratch-canvas");
    const enterSiteBtn = document.getElementById("enter-site-btn");
    
    const mainContent = document.getElementById("main-content");
    
    const bgAudio = document.getElementById("bg-audio");
    const musicToggle = document.getElementById("music-toggle");
    
    let isMusicPlaying = false;
    let scratchInitialized = false;

    // Set fallback audio volume
    bgAudio.volume = 0.6;

    // ----------------------------------------------------------------------
    // 1. Audio Handler
    // ----------------------------------------------------------------------
    function toggleMusic() {
        if (isMusicPlaying) {
            bgAudio.pause();
            musicToggle.classList.remove("playing");
            isMusicPlaying = false;
        } else {
            // Promise-based play to handle browser autoplay policies
            bgAudio.play()
                .then(() => {
                    musicToggle.classList.add("playing");
                    isMusicPlaying = true;
                })
                .catch(err => {
                    console.log("Audio play failed or was blocked by browser policies:", err);
                });
        }
    }

    musicToggle.addEventListener("click", toggleMusic);

    // ----------------------------------------------------------------------
    // 2. Envelope Landing Screen Interaction
    // ----------------------------------------------------------------------
    waxSeal.addEventListener("click", (e) => {
        e.stopPropagation(); // Avoid double triggers
        
        // Mark envelope as open
        envelope.classList.add("open");
        
        // Attempt to play music immediately upon user interaction
        if (!isMusicPlaying) {
            bgAudio.play()
                .then(() => {
                    musicToggle.classList.add("playing");
                    isMusicPlaying = true;
                })
                .catch(err => console.log("Autoplay blocked:", err));
        }

        // Wait for envelope card to slide up, then fade out landing screen
        setTimeout(() => {
            landingOverlay.style.opacity = "0";
            
            // Remove landing overlay and trigger scratch card modal
            setTimeout(() => {
                landingOverlay.classList.add("hidden");
                scratchOverlay.classList.remove("hidden");
                
                // Initialize scratch card after showing it (ensures canvas dimensions match)
                if (!scratchInitialized) {
                    initScratchCard();
                }
            }, 1000);
        }, 1800);
    });

    // ----------------------------------------------------------------------
    // 3. Canvas Falling Petals Particle System
    // ----------------------------------------------------------------------
    const petalsCanvas = document.getElementById("petals-canvas");
    const petalsCtx = petalsCanvas.getContext("2d");
    
    let canvasW = (petalsCanvas.width = window.innerWidth);
    let canvasH = (petalsCanvas.height = window.innerHeight);
    const petalCount = 35;
    const petalsArray = [];

    // Watch resize
    window.addEventListener("resize", () => {
        canvasW = petalsCanvas.width = window.innerWidth;
        canvasH = petalsCanvas.height = window.innerHeight;
    });

    // Petal blueprint
    class Petal {
        constructor() {
            this.x = Math.random() * canvasW;
            this.y = Math.random() * -canvasH - 20;
            this.size = Math.random() * 8 + 6;
            this.speedY = Math.random() * 1.5 + 1.0;
            this.speedX = Math.random() * 1.0 - 0.5;
            this.rotation = Math.random() * 360;
            this.rotationSpeed = Math.random() * 2 - 1;
            this.opacity = Math.random() * 0.4 + 0.4;
            // Different subtle shades of rose/peach/pink
            const pinkColors = [
                "rgba(249, 216, 214, opacity)", 
                "rgba(214, 69, 104, opacity)", 
                "rgba(252, 241, 240, opacity)",
                "rgba(247, 203, 201, opacity)"
            ];
            this.color = pinkColors[Math.floor(Math.random() * pinkColors.length)];
        }

        draw() {
            petalsCtx.save();
            petalsCtx.translate(this.x, this.y);
            petalsCtx.rotate((this.rotation * Math.PI) / 180);
            
            // Draw a realistic petal shape using curved paths
            petalsCtx.beginPath();
            petalsCtx.moveTo(0, 0);
            // Curved left edge
            petalsCtx.quadraticCurveTo(-this.size, this.size / 2, 0, this.size);
            // Curved right edge
            petalsCtx.quadraticCurveTo(this.size, this.size / 2, 0, 0);
            
            petalsCtx.fillStyle = this.color.replace("opacity", this.opacity);
            petalsCtx.fill();
            petalsCtx.restore();
        }

        update() {
            this.y += this.speedY;
            this.x += this.speedX + Math.sin(this.y / 30) * 0.4; // Sway drift
            this.rotation += this.rotationSpeed;
            
            // Reset petal when falling off screen bounds
            if (this.y > canvasH + 20 || this.x < -20 || this.x > canvasW + 20) {
                this.y = -20;
                this.x = Math.random() * canvasW;
                this.speedY = Math.random() * 1.5 + 1.0;
                this.speedX = Math.random() * 1.0 - 0.5;
            }
        }
    }

    // Populate particles
    for (let i = 0; i < petalCount; i++) {
        petalsArray.push(new Petal());
    }

    // Render loop
    function animatePetals() {
        petalsCtx.clearRect(0, 0, canvasW, canvasH);
        petalsArray.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animatePetals);
    }
    animatePetals();

    // ----------------------------------------------------------------------
    // 4. Scratch Card Interactive Logic
    // ----------------------------------------------------------------------
    function initScratchCard() {
        scratchInitialized = true;
        const ctx = scratchCanvas.getContext("2d");
        const cw = scratchCanvas.width;
        const ch = scratchCanvas.height;
        
        // Paint golden glitter surface gradient
        const grad = ctx.createLinearGradient(0, 0, cw, ch);
        grad.addColorStop(0, "#d4af37"); // Wedding gold
        grad.addColorStop(0.3, "#ebd69b"); // Light metallic
        grad.addColorStop(0.7, "#c59b27"); // Deep gold
        grad.addColorStop(1, "#f1e5c5"); // Cream gold
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, cw, ch);
        
        // Add decorative patterns or textures
        ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
        for (let i = 0; i < 200; i++) {
            ctx.beginPath();
            ctx.arc(Math.random() * cw, Math.random() * ch, Math.random() * 2 + 1, 0, Math.PI * 2);
            ctx.fill();
        }

        // Draw elegant floral text instruction on the gold surface
        ctx.font = "italic 22px 'Playfair Display', serif";
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "rgba(45, 35, 37, 0.4)";
        ctx.shadowBlur = 4;
        ctx.fillText("Scratch to Unveil", cw / 2, ch / 2 - 20);
        ctx.fillText("Your Invitation", cw / 2, ch / 2 + 10);
        
        // Reset shadow for further draws
        ctx.shadowBlur = 0;

        let isDrawing = false;
        const brushRadius = 24;

        // Erase canvas helper
        function getMousePos(e) {
            const rect = scratchCanvas.getBoundingClientRect();
            // Support both desktop mouse and mobile touch coordinates
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            return {
                x: clientX - rect.left,
                y: clientY - rect.top
            };
        }

        function scratch(e) {
            if (!isDrawing) return;
            e.preventDefault(); // Stop scrolling while scratching
            
            const pos = getMousePos(e);
            
            // Create a radial gradient for a soft/blurred eraser brush
            const grad = ctx.createRadialGradient(pos.x, pos.y, brushRadius * 0.5, pos.x, pos.y, brushRadius);
            grad.addColorStop(0, "rgba(0,0,0,1)");
            grad.addColorStop(1, "rgba(0,0,0,0)");
            
            // Set composition mode to erase pixels
            ctx.globalCompositeOperation = "destination-out";
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, brushRadius, 0, Math.PI * 2);
            ctx.fill();
            
            checkScratchPercentage();
        }

        // Check how much of the card has been scratched off
        let scratchThresholdReached = false;
        function checkScratchPercentage() {
            if (scratchThresholdReached) return;
            
            const imgData = ctx.getImageData(0, 0, cw, ch);
            const pixels = imgData.data;
            let transparentPixels = 0;
            
            // Increment steps by 4 (each pixel has r, g, b, a channels)
            for (let i = 3; i < pixels.length; i += 16) { // Check every 4th pixel for speed optimization
                if (pixels[i] === 0) {
                    transparentPixels++;
                }
            }
            
            const percentage = (transparentPixels / (pixels.length / 16)) * 100;
            
            // If scratched > 45%, auto-reveal
            if (percentage > 45) {
                scratchThresholdReached = true;
                revealWebsiteFully();
            }
        }

        function revealWebsiteFully() {
            // Animation transition: fade canvas out
            scratchCanvas.style.transition = "opacity 0.8s ease-out";
            scratchCanvas.style.opacity = "0";
            
            // Enable button & trigger automatic scroll entry option
            setTimeout(() => {
                scratchCanvas.classList.add("hidden");
                // Auto transition to site after 1.5s of full reveal
                setTimeout(enterMainSite, 1200);
            }, 800);
        }

        // Event listeners
        scratchCanvas.addEventListener("mousedown", (e) => { isDrawing = true; scratch(e); });
        scratchCanvas.addEventListener("mousemove", scratch);
        window.addEventListener("mouseup", () => isDrawing = false);
        
        scratchCanvas.addEventListener("touchstart", (e) => { isDrawing = true; scratch(e); });
        scratchCanvas.addEventListener("touchmove", scratch);
        window.addEventListener("touchend", () => isDrawing = false);
    }

    // Enter main site transition
    function enterMainSite() {
        scratchOverlay.style.opacity = "0";
        setTimeout(() => {
            scratchOverlay.classList.add("hidden");
            
            // Fade in main invitation container
            mainContent.classList.remove("hidden-op");
            
            // Trigger scroll trigger checks immediately
            checkScrollTransitions();
        }, 800);
    }

    // Clicking backing buttons
    enterSiteBtn.addEventListener("click", enterMainSite);

    // ----------------------------------------------------------------------
    // 5. Countdown Timer
    // ----------------------------------------------------------------------
    const targetDate = new Date("June 21, 2026 17:00:00").getTime();
    
    function updateCountdown() {
        const now = new Date().getTime();
        const difference = targetDate - now;

        if (difference < 0) {
            document.getElementById("countdown").innerHTML = "<div class='celebrating-msg'>Celebration Has Begun!</div>";
            return;
        }

        const daysVal = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hoursVal = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutesVal = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const secondsVal = Math.floor((difference % (1000 * 60)) / 1000);

        // Render with leading zeros
        document.getElementById("days").innerText = String(daysVal).padStart(2, "0");
        document.getElementById("hours").innerText = String(hoursVal).padStart(2, "0");
        document.getElementById("minutes").innerText = String(minutesVal).padStart(2, "0");
        document.getElementById("seconds").innerText = String(secondsVal).padStart(2, "0");
    }

    updateCountdown(); // Run initially
    setInterval(updateCountdown, 1000); // Check every second

    // ----------------------------------------------------------------------
    // 5b. Interactive Photo Reveal & Party Popups (Confetti)
    // ----------------------------------------------------------------------
    const couplePhotoCard = document.getElementById("couple-photo-card");
    const photoModal = document.getElementById("photo-modal");
    const modalCloseBtn = document.getElementById("modal-close-btn");
    const modalOverlay = photoModal ? photoModal.querySelector(".modal-overlay") : null;
    const confettiCanvas = document.getElementById("confetti-canvas");
    const confettiCtx = confettiCanvas ? confettiCanvas.getContext("2d") : null;
    
    let confettiW = confettiCanvas ? (confettiCanvas.width = window.innerWidth) : 0;
    let confettiH = confettiCanvas ? (confettiCanvas.height = window.innerHeight) : 0;
    let confettiActive = false;
    let confettiParticles = [];

    if (confettiCanvas) {
        window.addEventListener("resize", () => {
            confettiW = confettiCanvas.width = window.innerWidth;
            confettiH = confettiCanvas.height = window.innerHeight;
        });
    }

    class ConfettiParticle {
        constructor(x, y, angle, spread, speed) {
            this.x = x;
            this.y = y;
            const a = (angle + (Math.random() * spread - spread / 2)) * Math.PI / 180;
            const s = speed * (0.6 + Math.random() * 0.8);
            this.vx = Math.cos(a) * s;
            this.vy = Math.sin(a) * s;
            this.gravity = 0.25;
            this.drag = 0.98;
            this.rotation = Math.random() * 360;
            this.rotationSpeed = (Math.random() * 8 - 4);
            this.size = Math.random() * 8 + 6;
            
            // Vibrant wedding themed colors (pinks, golds, teal, white, purple)
            const colors = [
                "#ff3366", "#ffcc00", "#33ccff", "#33ff99", 
                "#d4af37", "#ff66cc", "#9933ff", "#ffffff"
            ];
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.shape = Math.floor(Math.random() * 3);
        }

        update() {
            this.vx *= this.drag;
            this.vy *= this.drag;
            this.vy += this.gravity;
            this.x += this.vx;
            this.y += this.vy;
            this.rotation += this.rotationSpeed;
        }

        draw() {
            if (!confettiCtx) return;
            confettiCtx.save();
            confettiCtx.translate(this.x, this.y);
            confettiCtx.rotate((this.rotation * Math.PI) / 180);
            confettiCtx.fillStyle = this.color;
            
            confettiCtx.beginPath();
            if (this.shape === 0) {
                confettiCtx.fillRect(-this.size/2, -this.size/2, this.size, this.size * 0.6);
            } else if (this.shape === 1) {
                confettiCtx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
                confettiCtx.fill();
            } else {
                confettiCtx.moveTo(0, -this.size / 2);
                confettiCtx.lineTo(this.size / 2, this.size / 2);
                confettiCtx.lineTo(-this.size / 2, this.size / 2);
                confettiCtx.closePath();
                confettiCtx.fill();
            }
            confettiCtx.restore();
        }
    }

    function triggerConfettiBurst() {
        if (!confettiCanvas) return;
        confettiParticles = [];
        confettiActive = true;
        
        // Emitting from left corner shooting up-right
        for (let i = 0; i < 60; i++) {
            confettiParticles.push(new ConfettiParticle(0, confettiH * 0.85, -40, 25, 20));
        }
        // Emitting from right corner shooting up-left
        for (let i = 0; i < 60; i++) {
            confettiParticles.push(new ConfettiParticle(confettiW, confettiH * 0.85, -140, 25, 20));
        }
        // Central burst
        for (let i = 0; i < 30; i++) {
            confettiParticles.push(new ConfettiParticle(confettiW / 2, confettiH * 0.45, -90, 360, 10));
        }
        
        animateConfetti();
    }

    function animateConfetti() {
        if (!confettiActive || !confettiCtx) return;
        confettiCtx.clearRect(0, 0, confettiW, confettiH);
        
        let activeParticles = 0;
        for (let i = 0; i < confettiParticles.length; i++) {
            const p = confettiParticles[i];
            if (p) {
                p.update();
                p.draw();
                
                // Keep particles that are still on-screen
                if (p.y > confettiH + 20 || p.x < -20 || p.x > confettiW + 20) {
                    confettiParticles[i] = null;
                } else {
                    activeParticles++;
                }
            }
        }
        
        // Clean nulls
        if (activeParticles > 0) {
            requestAnimationFrame(animateConfetti);
        } else {
            confettiActive = false;
            confettiCtx.clearRect(0, 0, confettiW, confettiH);
        }
    }

    // Modal Interaction Event Listeners
    if (couplePhotoCard && photoModal) {
        couplePhotoCard.addEventListener("click", () => {
            // Keep card revealed on the page
            couplePhotoCard.classList.add("revealed");

            // Open Modal with minimized-to-maximized reveal animation
            photoModal.classList.remove("hidden");
            // Trigger reflow to let CSS register class removal
            void photoModal.offsetWidth;
            photoModal.classList.add("show");
            
            // Pop the confetti!
            triggerConfettiBurst();
        });
        
        const closeModal = () => {
            photoModal.classList.remove("show");
            // Wait for transition before hiding completely
            setTimeout(() => {
                photoModal.classList.add("hidden");
            }, 500);
        };
        
        if (modalCloseBtn) {
            modalCloseBtn.addEventListener("click", closeModal);
        }
        if (modalOverlay) {
            modalOverlay.addEventListener("click", closeModal);
        }
    }

    // ----------------------------------------------------------------------
    // 6. Intersection Observer - Viewport Reveal Animations
    // ----------------------------------------------------------------------
    const animElements = document.querySelectorAll(".fade-in-scroll");
    
    const observerOptions = {
        root: null, // Viewport bounds
        threshold: 0.12, // Trigger when 12% is visible
        rootMargin: "0px 0px -40px 0px" // Slight bottom offset for better timing
    };

    const sectionObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target); // Trigger once
            }
        });
    }, observerOptions);

    animElements.forEach(el => {
        sectionObserver.observe(el);
    });

    // Fallback scroll checking
    function checkScrollTransitions() {
        animElements.forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight - 50) {
                el.classList.add("visible");
            }
        });
    }
    
    window.addEventListener("scroll", checkScrollTransitions);
});
