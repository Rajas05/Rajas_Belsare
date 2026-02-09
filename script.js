/**
 * Portfolio Landing Page - Interactive Script
 * Features: Cursor reveal, echo effects, animated grid, text inversion, parallax
 * Supply Chain Journey: Scroll-driven truck animation and hub reveals
 */

(function () {
    'use strict';

    // ============================================
    // Configuration
    // ============================================
    const CONFIG = {
        cursorSize: 200,
        cursorLerp: 0.12,
        echoVelocityThreshold: 15,
        echoMaxCount: 8,
        echoCooldown: 50,
        gridCellSize: 50,
        gridReactRadius: 200,
        parallaxIntensity: 0.02,
        loadingDuration: 2000  // 2 seconds loading screen
    };

    // ============================================
    // State
    // ============================================
    const state = {
        mouseX: window.innerWidth / 2,
        mouseY: window.innerHeight / 2,
        cursorX: window.innerWidth / 2,
        cursorY: window.innerHeight / 2,
        prevMouseX: window.innerWidth / 2,
        prevMouseY: window.innerHeight / 2,
        velocity: 0,
        lastEchoTime: 0,
        isMouseInViewport: false,
        isInHeroSection: true,
        scrollProgress: 0,
        manifestDropped: false,
        isDarkMode: false,
        unlockedAchievements: new Set(),
        lastAchievementTime: 0
    };

    // ============================================
    // DOM Elements
    // ============================================
    const elements = {
        cursorHighlight: document.getElementById('cursor-highlight'),
        altLayer: document.getElementById('alt-layer'),
        echoContainer: document.getElementById('echo-container'),
        gridCanvas: document.getElementById('grid-canvas'),
        particleCanvas: document.getElementById('particle-canvas'),
        nameContainer: document.getElementById('name-container'),
        navContainer: document.getElementById('nav-container'),
        socialContainer: document.getElementById('social-container'),
        hero: document.getElementById('hero'),
        philosophyPopup: document.getElementById('philosophy-popup'),
        manifestIcon: document.getElementById('manifest-icon'),
        truck: document.getElementById('truck'),
        manifestInTruck: document.getElementById('manifest-in-truck'),
        journeySection: document.getElementById('journey'),
        loadingScreen: document.getElementById('loading-screen'),
        loadingProgressBar: document.getElementById('loading-progress-bar'),
        timelineNav: document.getElementById('timeline-nav'),
        timelineProgress: document.getElementById('timeline-progress'),
        progressPercent: document.getElementById('progress-percent'),
        darkModeToggle: document.getElementById('dark-mode-toggle'),
        hireCta: document.getElementById('hire-cta')
    };

    // Get timeline markers
    const timelineMarkers = document.querySelectorAll('.timeline-marker');

    // Get all invertible elements
    const invertibleElements = [
        ...document.querySelectorAll('.name-first, .name-last'),
        ...document.querySelectorAll('.nav-link'),
        ...document.querySelectorAll('.social-link')
    ];

    // Get all hubs
    const hubs = document.querySelectorAll('.hub');

    // ============================================
    // Grid Canvas Setup
    // ============================================
    const ctx = elements.gridCanvas.getContext('2d');
    let gridAnimationId;

    function resizeCanvas() {
        elements.gridCanvas.width = window.innerWidth;
        elements.gridCanvas.height = window.innerHeight;
    }

    function drawGrid() {
        const { width, height } = elements.gridCanvas;
        ctx.clearRect(0, 0, width, height);

        ctx.strokeStyle = 'rgba(0, 0, 0, 0.06)';
        ctx.lineWidth = 0.5;

        const cellSize = CONFIG.gridCellSize;
        const reactRadius = CONFIG.gridReactRadius;

        // Vertical lines
        for (let x = 0; x <= width; x += cellSize) {
            ctx.beginPath();

            for (let y = 0; y <= height; y += 5) {
                const dx = x - state.cursorX;
                const dy = y - state.cursorY;
                const distance = Math.sqrt(dx * dx + dy * dy);

                let offsetX = 0;
                if (distance < reactRadius) {
                    const force = (1 - distance / reactRadius) * 8;
                    offsetX = (dx / distance) * force || 0;
                }

                if (y === 0) {
                    ctx.moveTo(x + offsetX, y);
                } else {
                    ctx.lineTo(x + offsetX, y);
                }
            }

            ctx.stroke();
        }

        // Horizontal lines
        for (let y = 0; y <= height; y += cellSize) {
            ctx.beginPath();

            for (let x = 0; x <= width; x += 5) {
                const dx = x - state.cursorX;
                const dy = y - state.cursorY;
                const distance = Math.sqrt(dx * dx + dy * dy);

                let offsetY = 0;
                if (distance < reactRadius) {
                    const force = (1 - distance / reactRadius) * 8;
                    offsetY = (dy / distance) * force || 0;
                }

                if (x === 0) {
                    ctx.moveTo(x, y + offsetY);
                } else {
                    ctx.lineTo(x, y + offsetY);
                }
            }

            ctx.stroke();
        }
    }

    // ============================================
    // Particle System
    // ============================================
    const particleCtx = elements.particleCanvas ? elements.particleCanvas.getContext('2d') : null;
    const particles = [];
    const PARTICLE_COUNT = 50;

    class Particle {
        constructor(canvas) {
            this.canvas = canvas;
            this.reset();
        }

        reset() {
            this.x = Math.random() * this.canvas.width;
            this.y = Math.random() * this.canvas.height;
            this.size = Math.random() * 3 + 1;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.5 + 0.1;
            this.hue = Math.random() > 0.7 ? 25 : 0; // Some orange, mostly neutral
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Wrap around edges
            if (this.x < 0) this.x = this.canvas.width;
            if (this.x > this.canvas.width) this.x = 0;
            if (this.y < 0) this.y = this.canvas.height;
            if (this.y > this.canvas.height) this.y = 0;

            // Gentle floating motion
            this.speedX += (Math.random() - 0.5) * 0.02;
            this.speedY += (Math.random() - 0.5) * 0.02;

            // Limit speed
            this.speedX = Math.max(-0.8, Math.min(0.8, this.speedX));
            this.speedY = Math.max(-0.8, Math.min(0.8, this.speedY));
        }

        draw(ctx) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            if (this.hue > 0) {
                ctx.fillStyle = `hsla(${this.hue}, 80%, 50%, ${this.opacity})`;
            } else {
                ctx.fillStyle = `rgba(150, 150, 150, ${this.opacity})`;
            }
            ctx.fill();
        }
    }

    function initParticles() {
        if (!elements.particleCanvas) return;

        elements.particleCanvas.width = elements.hero.offsetWidth;
        elements.particleCanvas.height = elements.hero.offsetHeight;

        particles.length = 0;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            particles.push(new Particle(elements.particleCanvas));
        }
    }

    function animateParticles() {
        if (!particleCtx || !state.isInHeroSection) {
            requestAnimationFrame(animateParticles);
            return;
        }

        particleCtx.clearRect(0, 0, elements.particleCanvas.width, elements.particleCanvas.height);

        particles.forEach(particle => {
            particle.update();
            particle.draw(particleCtx);
        });

        // Draw connections between nearby particles
        particles.forEach((p1, i) => {
            particles.slice(i + 1).forEach(p2 => {
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 100) {
                    particleCtx.beginPath();
                    particleCtx.strokeStyle = `rgba(230, 81, 0, ${0.1 * (1 - distance / 100)})`;
                    particleCtx.lineWidth = 0.5;
                    particleCtx.moveTo(p1.x, p1.y);
                    particleCtx.lineTo(p2.x, p2.y);
                    particleCtx.stroke();
                }
            });
        });

        requestAnimationFrame(animateParticles);
    }

    // ============================================
    // Cursor Following with Lerp
    // ============================================
    function lerp(start, end, factor) {
        return start + (end - start) * factor;
    }

    function updateCursor() {
        // Only show cursor effects in hero section
        if (!state.isInHeroSection) {
            elements.cursorHighlight.classList.remove('visible');
            gridAnimationId = requestAnimationFrame(updateCursor);
            return;
        }

        // Smooth cursor following
        state.cursorX = lerp(state.cursorX, state.mouseX, CONFIG.cursorLerp);
        state.cursorY = lerp(state.cursorY, state.mouseY, CONFIG.cursorLerp);

        // Calculate velocity
        const dx = state.mouseX - state.prevMouseX;
        const dy = state.mouseY - state.prevMouseY;
        state.velocity = Math.sqrt(dx * dx + dy * dy);

        state.prevMouseX = state.mouseX;
        state.prevMouseY = state.mouseY;

        // Update cursor highlight position
        elements.cursorHighlight.style.left = `${state.cursorX}px`;
        elements.cursorHighlight.style.top = `${state.cursorY}px`;

        // Update alt layer clip-path for reveal effect
        const altLayerRect = elements.altLayer.getBoundingClientRect();
        const relativeX = state.cursorX - altLayerRect.left;
        const relativeY = state.cursorY - altLayerRect.top;
        const halfSize = CONFIG.cursorSize / 2;
        elements.altLayer.style.clipPath = `circle(${halfSize}px at ${relativeX}px ${relativeY}px)`;

        // Create echo if velocity is high enough
        if (state.velocity > CONFIG.echoVelocityThreshold) {
            createEcho();
        }

        // Check text inversion
        checkTextInversion();

        // Apply parallax
        applyParallax();

        // Draw grid
        drawGrid();

        gridAnimationId = requestAnimationFrame(updateCursor);
    }

    // ============================================
    // Echo Effect
    // ============================================
    function createEcho() {
        const now = Date.now();
        if (now - state.lastEchoTime < CONFIG.echoCooldown) return;

        const existingEchoes = elements.echoContainer.children.length;
        if (existingEchoes >= CONFIG.echoMaxCount) {
            elements.echoContainer.removeChild(elements.echoContainer.firstChild);
        }

        const echo = document.createElement('div');
        echo.className = 'cursor-echo';
        echo.style.left = `${state.cursorX}px`;
        echo.style.top = `${state.cursorY}px`;

        elements.echoContainer.appendChild(echo);
        state.lastEchoTime = now;

        setTimeout(() => {
            if (echo.parentNode) {
                echo.parentNode.removeChild(echo);
            }
        }, 600);
    }

    // ============================================
    // Text Inversion Detection
    // ============================================
    function checkTextInversion() {
        const cursorRadius = CONFIG.cursorSize / 2;

        invertibleElements.forEach(el => {
            const rect = el.getBoundingClientRect();
            const elCenterX = rect.left + rect.width / 2;
            const elCenterY = rect.top + rect.height / 2;

            const dx = state.cursorX - elCenterX;
            const dy = state.cursorY - elCenterY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            const elRadius = Math.max(rect.width, rect.height) / 2;
            const isOverlapping = distance < (cursorRadius + elRadius * 0.5);

            if (isOverlapping) {
                el.classList.add('inverted');
            } else {
                el.classList.remove('inverted');
            }
        });
    }

    // ============================================
    // Parallax Effect
    // ============================================
    function applyParallax() {
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;

        const offsetX = (state.mouseX - centerX) * CONFIG.parallaxIntensity;
        const offsetY = (state.mouseY - centerY) * CONFIG.parallaxIntensity;

        elements.nameContainer.style.transform = `translate(${-offsetX}px, ${-offsetY}px)`;
        elements.navContainer.style.transform = `translate(${-offsetX}px, ${-offsetY}px)`;
        elements.socialContainer.style.transform = `translate(${-offsetX}px, ${-offsetY}px)`;
    }

    // ============================================
    // Scroll-Driven Journey Animation
    // ============================================
    function handleScroll() {
        const scrollY = window.scrollY;
        const heroHeight = elements.hero.offsetHeight;
        const introSection = document.getElementById('intro');
        const introRect = introSection.getBoundingClientRect();
        const journeyRect = elements.journeySection.getBoundingClientRect();

        // Update Hire Me CTA visibility
        updateHireCta();

        // Check if in hero section
        state.isInHeroSection = scrollY < heroHeight * 0.8;

        // Hide scroll indicator after scrolling
        const scrollIndicator = document.getElementById('scroll-indicator');
        if (scrollIndicator) {
            if (scrollY > 100) {
                scrollIndicator.style.opacity = '0';
            } else {
                scrollIndicator.style.opacity = '0.6';
            }
        }

        // Philosophy popup visibility management
        // Reset popup when scrolling back to intro section
        if (introRect.top > window.innerHeight * 0.3) {
            // User scrolled back up - reset the popup
            elements.philosophyPopup.classList.remove('shrinking');
            elements.manifestIcon.classList.remove('visible', 'dropping');
            elements.manifestInTruck.classList.remove('visible');
            state.manifestDropped = false;
        }

        // Shrink popup only when user has scrolled past the intro section
        if (introRect.bottom < window.innerHeight * 0.3 && !state.manifestDropped) {
            elements.philosophyPopup.classList.add('shrinking');

            setTimeout(() => {
                elements.manifestIcon.classList.add('visible');

                setTimeout(() => {
                    elements.manifestIcon.classList.add('dropping');
                    state.manifestDropped = true;

                    setTimeout(() => {
                        elements.manifestInTruck.classList.add('visible');
                    }, 800);
                }, 300);
            }, 400);
        }

        // Truck visibility and horizontal movement in sticky journey section
        const inJourneySection = journeyRect.top <= 0 && journeyRect.bottom > window.innerHeight;
        const enteringJourney = journeyRect.top < window.innerHeight && journeyRect.top > 0;

        if (inJourneySection || enteringJourney) {
            elements.truck.classList.add('visible');

            // Calculate progress based on how far we've scrolled through the journey section
            const journeyHeight = elements.journeySection.offsetHeight;
            const journeyScrolled = Math.max(0, -journeyRect.top);
            const journeyProgress = Math.max(0, Math.min(1, journeyScrolled / (journeyHeight - window.innerHeight)));

            // Warehouse stop positions - SEQUENTIAL left to right (truck only moves forward)
            const warehouseStops = [20, 35, 50, 65, 80]; // Hub 1-5 left% positions

            // Calculate which hub we're at based on progress
            let currentHubIndex = Math.floor(journeyProgress * 5);
            if (currentHubIndex >= 5) currentHubIndex = 4;

            const hubRangeStart = currentHubIndex * 0.2;
            const hubProgress = (journeyProgress - hubRangeStart) / 0.2;

            let truckLeftOffset;

            if (hubProgress >= 0.30 && hubProgress < 0.95) {
                // Truck stopped at warehouse (30-95% of hub range)
                truckLeftOffset = warehouseStops[currentHubIndex];
            } else if (hubProgress < 0.30) {
                // Truck approaching warehouse
                const prevStop = currentHubIndex > 0 ? warehouseStops[currentHubIndex - 1] : 5;
                const nextStop = warehouseStops[currentHubIndex];
                const approachProgress = hubProgress / 0.30;
                truckLeftOffset = prevStop + (nextStop - prevStop) * approachProgress;
            } else {
                // Truck leaving warehouse
                const currentStop = warehouseStops[currentHubIndex];
                const nextStop = currentHubIndex < 4 ? warehouseStops[currentHubIndex + 1] : 95;
                const leaveProgress = (hubProgress - 0.95) / 0.05;
                truckLeftOffset = currentStop + (nextStop - currentStop) * leaveProgress;
            }

            elements.truck.style.left = `${truckLeftOffset}%`;

            // Update XP bar
            const xpFill = document.getElementById('xp-fill');
            const xpCurrent = document.getElementById('xp-current');
            if (xpFill) {
                const xpProgress = Math.min(100, journeyProgress * 100);
                xpFill.style.width = `${xpProgress}%`;
            }
            if (xpCurrent) {
                xpCurrent.textContent = Math.round(journeyProgress * 500);
            }

            // Show and update timeline navigation
            if (elements.timelineNav) {
                elements.timelineNav.classList.add('visible');
                updateTimelineProgress(journeyProgress * 100);
            }
        } else {
            elements.truck.classList.remove('visible');
            if (elements.timelineNav) {
                elements.timelineNav.classList.remove('visible');
            }
        }

        // Hub reveal with warehouse zoom sequence
        // Each hub range is divided into phases:
        // 0-15%: Truck approaches & stops
        // 15-25%: Zoom to warehouse door
        // 25-40%: Doors open, driver walks
        // 40-75%: Show interface
        // 75-90%: Interface fades, driver returns
        // 90-100%: Zoom out, truck continues

        const hubRanges = [
            { start: 0.00, end: 0.20 },  // Hub 1
            { start: 0.20, end: 0.40 },  // Hub 2
            { start: 0.40, end: 0.60 },  // Hub 3
            { start: 0.60, end: 0.80 },  // Hub 4
            { start: 0.80, end: 1.01 }   // Hub 5
        ];

        const warehouseZoom = document.getElementById('warehouse-zoom');
        const zoomInterface = document.getElementById('zoom-interface');
        const driverEl = document.getElementById('driver');
        let activeHubIndex = -1;

        if (journeyRect.top < window.innerHeight && journeyRect.bottom > 0) {
            const journeyHeight = elements.journeySection.offsetHeight;
            const journeyScrolled = -journeyRect.top;
            const journeyProgress = Math.max(0, Math.min(1, journeyScrolled / (journeyHeight - window.innerHeight)));

            hubs.forEach((hub, index) => {
                const range = hubRanges[index];
                const rangeSize = range.end - range.start;

                if (journeyProgress >= range.start && journeyProgress < range.end) {
                    activeHubIndex = index;
                    hub.classList.add('visible');
                    hub.classList.remove('exiting');

                    // Calculate phase within this hub's range
                    const hubProgress = (journeyProgress - range.start) / rangeSize;

                    // Phase logic - Truck reaches first, then driver exits
                    if (hubProgress < 0.30) {
                        // Phase 1: Truck driving toward warehouse (0-30%)
                        elements.truck.classList.remove('at-warehouse');
                        warehouseZoom.classList.remove('active', 'doors-open', 'entering', 'show-interface');
                        driverEl.classList.remove('walking');
                    } else if (hubProgress < 0.40) {
                        // Phase 2: Truck stopped at warehouse, driver visible getting down (30-40%)
                        elements.truck.classList.add('at-warehouse');
                        driverEl.classList.add('walking');
                        warehouseZoom.classList.remove('active', 'doors-open', 'entering', 'show-interface');
                    } else if (hubProgress < 0.50) {
                        // Phase 3: Zoom to warehouse door (40-50%)
                        warehouseZoom.classList.add('active');
                        warehouseZoom.classList.remove('doors-open', 'entering', 'show-interface');
                    } else if (hubProgress < 0.60) {
                        // Phase 4: Doors open, driver walks toward door (50-60%)
                        warehouseZoom.classList.add('doors-open');
                        warehouseZoom.classList.remove('show-interface', 'entering');
                    } else if (hubProgress < 0.85) {
                        // Phase 5: Driver enters, show interface (60-85%)
                        warehouseZoom.classList.add('entering', 'show-interface');

                        // Clone the hub card content to zoom interface if not already done
                        const hubCard = hub.querySelector('.hub-card');
                        if (hubCard && zoomInterface.children.length === 0) {
                            const clone = hubCard.cloneNode(true);
                            clone.style.opacity = '1';
                            clone.style.transform = 'none';
                            zoomInterface.innerHTML = '';
                            zoomInterface.appendChild(clone);
                        }
                    } else {
                        // Phase 6: Zoom out (85-100%)
                        warehouseZoom.classList.remove('show-interface', 'doors-open', 'entering');
                        warehouseZoom.classList.add('active');
                    }
                } else if (journeyProgress >= range.end) {
                    hub.classList.remove('visible');
                    hub.classList.add('exiting');
                } else {
                    hub.classList.remove('visible', 'exiting');
                }
            });

            // Hide zoom overlay when between hubs or during truck approach phase
            let inZoomPhase = false;
            hubs.forEach((hub, index) => {
                const range = hubRanges[index];
                const rangeSize = range.end - range.start;
                if (journeyProgress >= range.start && journeyProgress < range.end) {
                    const hubProgress = (journeyProgress - range.start) / rangeSize;
                    // Zoom is only active from 40% to 95% of hub progress
                    if (hubProgress >= 0.40 && hubProgress < 0.95) {
                        inZoomPhase = true;
                    }
                }
            });

            if (!inZoomPhase) {
                warehouseZoom.classList.remove('active', 'doors-open', 'entering', 'show-interface');
                zoomInterface.innerHTML = '';
            }

        } else {
            // Not in journey section - hide all
            hubs.forEach(hub => {
                hub.classList.remove('visible', 'exiting');
            });
            warehouseZoom.classList.remove('active', 'doors-open', 'entering', 'show-interface');
            elements.truck.classList.remove('at-warehouse');
        }

        // Update timeline markers
        timelineMarkers.forEach((marker, index) => {
            const hubNum = parseInt(marker.dataset.hub);
            marker.classList.remove('active');

            if (hubNum <= activeHubIndex + 1 && activeHubIndex >= 0) {
                marker.classList.add('visited');
            }
            if (hubNum === activeHubIndex + 1) {
                marker.classList.add('active');
            }
        });

        // Trigger achievements based on progress (calculate progress here)
        const journeyHeight = elements.journeySection ? elements.journeySection.offsetHeight : 1;
        const journeyScrolled = Math.max(0, -journeyRect.top);
        const currentProgress = Math.max(0, Math.min(1, journeyScrolled / (journeyHeight - window.innerHeight)));
        triggerAchievements(activeHubIndex, currentProgress);
    }

    // ============================================
    // Achievement System
    // ============================================
    function triggerAchievements(hubIndex, progress) {
        const now = Date.now();
        const cooldown = 3000; // 3 seconds between achievements

        // Don't trigger if we just showed one
        if (now - state.lastAchievementTime < cooldown) return;

        // Start achievement - when page loads
        if (!state.unlockedAchievements.has('start') && progress > 0) {
            showAchievement('start');
            return;
        }

        // Hub achievements
        const hubAchievements = ['hub1', 'hub2', 'hub3', 'hub4', 'hub5'];
        if (hubIndex >= 0 && !state.unlockedAchievements.has(hubAchievements[hubIndex])) {
            showAchievement(hubAchievements[hubIndex]);
            return;
        }

        // Complete achievement - at the end
        if (progress >= 0.95 && !state.unlockedAchievements.has('complete')) {
            showAchievement('complete');
        }
    }

    function showAchievement(achievementId) {
        const popup = document.querySelector(`[data-achievement="${achievementId}"]`);
        if (!popup || state.unlockedAchievements.has(achievementId)) return;

        state.unlockedAchievements.add(achievementId);
        state.lastAchievementTime = Date.now();

        // Show the popup
        popup.classList.add('show');

        // Play achievement sound (optional - can add audio later)

        // Hide after 4 seconds
        setTimeout(() => {
            popup.classList.remove('show');
        }, 4000);
    }

    // ============================================
    // Hire Me CTA Visibility
    // ============================================
    function updateHireCta() {
        const scrollY = window.scrollY;
        const heroHeight = elements.hero ? elements.hero.offsetHeight : 500;

        if (scrollY > heroHeight * 0.5 && elements.hireCta) {
            elements.hireCta.classList.add('visible');
        } else if (elements.hireCta) {
            elements.hireCta.classList.remove('visible');
        }
    }

    // ============================================
    // Event Listeners
    // ============================================
    function handleMouseMove(e) {
        state.mouseX = e.clientX;
        state.mouseY = e.clientY;
    }

    function handleMouseEnter() {
        state.isMouseInViewport = true;
        if (state.isInHeroSection) {
            elements.cursorHighlight.classList.add('visible');
        }
    }

    function handleMouseLeave() {
        state.isMouseInViewport = false;
        elements.cursorHighlight.classList.remove('visible');
    }

    function handleResize() {
        resizeCanvas();
    }

    // ============================================
    // Loading Screen
    // ============================================
    function showLoadingScreen() {
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15 + 5;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);

                setTimeout(() => {
                    elements.loadingScreen.classList.add('hidden');
                }, 300);
            }
            if (elements.loadingProgressBar) {
                elements.loadingProgressBar.style.width = `${progress}%`;
            }
        }, 100);
    }

    // ============================================
    // Dark Mode Toggle
    // ============================================
    function initDarkMode() {
        // Check for saved preference
        const savedMode = localStorage.getItem('darkMode');
        if (savedMode === 'true') {
            document.body.classList.add('dark-mode');
            state.isDarkMode = true;
        }

        // Add toggle event listener
        if (elements.darkModeToggle) {
            elements.darkModeToggle.addEventListener('click', () => {
                state.isDarkMode = !state.isDarkMode;
                document.body.classList.toggle('dark-mode');
                localStorage.setItem('darkMode', state.isDarkMode);
            });
        }
    }

    // ============================================
    // Update Timeline Progress
    // ============================================
    function updateTimelineProgress(progress) {
        if (elements.timelineProgress) {
            elements.timelineProgress.style.height = `${progress}%`;
        }
        if (elements.progressPercent) {
            elements.progressPercent.textContent = Math.round(progress);
        }
    }

    // ============================================
    // Timeline Navigation Click Handlers
    // ============================================
    function initTimelineNavigation() {
        timelineMarkers.forEach(marker => {
            marker.addEventListener('click', () => {
                const hubNum = parseInt(marker.dataset.hub);
                const targetHub = document.querySelector(`.hub[data-hub="${hubNum}"]`);

                if (targetHub) {
                    targetHub.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center'
                    });
                }
            });
        });
    }

    // ============================================
    // Initialization
    // ============================================
    function init() {
        // Show loading screen
        showLoadingScreen();

        // Initialize dark mode
        initDarkMode();

        // Initialize timeline navigation
        initTimelineNavigation();

        // Set up canvas
        resizeCanvas();

        // Initialize and start particles
        initParticles();
        animateParticles();

        // Add event listeners
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseenter', handleMouseEnter);
        document.addEventListener('mouseleave', handleMouseLeave);
        window.addEventListener('resize', () => {
            handleResize();
            initParticles(); // Reinitialize particles on resize
        });
        window.addEventListener('scroll', handleScroll, { passive: true });

        // Initial scroll check
        handleScroll();

        // Start animation loop
        updateCursor();

        // Show cursor highlight after a brief delay
        setTimeout(() => {
            if (state.isMouseInViewport && state.isInHeroSection) {
                elements.cursorHighlight.classList.add('visible');
            }
        }, 100);
    }

    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
