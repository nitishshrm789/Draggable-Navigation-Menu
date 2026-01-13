// ===========================
// DRAGGABLE NAVIGATION MENU
// ===========================

class DraggableNavBar {
    constructor() {
        this.navbar = document.getElementById('navbar');
        this.collapseBtn = document.getElementById('collapseBtn');
        this.coordsDisplay = document.getElementById('coordsDisplay');
        
        // Drag state
        this.isDragging = false;
        this.startX = 0;
        this.startY = 0;
        this.currentX = 0;
        this.currentY = 0;
        this.offsetX = 0;
        this.offsetY = 0;
        
        // Momentum
        this.velocityX = 0;
        this.velocityY = 0;
        this.lastX = 0;
        this.lastY = 0;
        this.lastTime = 0;
        
        // Bounds
        this.minX = 10;
        this.minY = 10;
        this.maxX = window.innerWidth - this.navbar.offsetWidth - 10;
        this.maxY = window.innerHeight - this.navbar.offsetHeight - 10;
        
        // Animation
        this.animationFrameId = null;
        
        // Collapsed state
        this.isCollapsed = false;
        
        this.init();
    }

    init() {
        // Event listeners for dragging
        this.navbar.addEventListener('mousedown', this.handleMouseDown.bind(this));
        document.addEventListener('mousemove', this.handleMouseMove.bind(this));
        document.addEventListener('mouseup', this.handleMouseUp.bind(this));

        // Touch events for mobile
        this.navbar.addEventListener('touchstart', this.handleTouchStart.bind(this));
        document.addEventListener('touchmove', this.handleTouchMove.bind(this));
        document.addEventListener('touchend', this.handleTouchEnd.bind(this));

        // Collapse button
        this.collapseBtn.addEventListener('click', this.toggleCollapse.bind(this));

        // Window resize
        window.addEventListener('resize', this.handleResize.bind(this));

        // Navigation links
        this.addNavLinkListeners();

        // Load saved position
        this.loadPosition();

        // Update bounds
        this.updateBounds();
    }

    handleMouseDown(e) {
        // Only drag from header
        if (!e.target.closest('.navbar-header')) return;
        if (e.button !== 0) return; // Left click only

        this.startDrag(e.clientX, e.clientY);
    }

    handleMouseMove(e) {
        if (!this.isDragging) return;
        this.updateDrag(e.clientX, e.clientY);
    }

    handleMouseUp(e) {
        if (!this.isDragging) return;
        this.endDrag();
    }

    handleTouchStart(e) {
        if (!e.target.closest('.navbar-header')) return;
        
        const touch = e.touches[0];
        this.startDrag(touch.clientX, touch.clientY);
    }

    handleTouchMove(e) {
        if (!this.isDragging) return;
        
        const touch = e.touches[0];
        this.updateDrag(touch.clientX, touch.clientY);
    }

    handleTouchEnd(e) {
        if (!this.isDragging) return;
        this.endDrag();
    }

    startDrag(clientX, clientY) {
        this.isDragging = true;
        this.navbar.classList.add('dragging');

        // Calculate offset from navbar position
        const rect = this.navbar.getBoundingClientRect();
        this.offsetX = clientX - rect.left;
        this.offsetY = clientY - rect.top;

        this.startX = clientX - this.offsetX;
        this.startY = clientY - this.offsetY;

        this.lastX = clientX;
        this.lastY = clientY;
        this.lastTime = Date.now();

        // Cancel any running animation
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }

        this.velocityX = 0;
        this.velocityY = 0;
    }

    updateDrag(clientX, clientY) {
        const now = Date.now();
        const deltaTime = Math.max(now - this.lastTime, 1);

        // Calculate new position
        this.currentX = clientX - this.offsetX;
        this.currentY = clientY - this.offsetY;

        // Calculate velocity
        this.velocityX = (clientX - this.lastX) / deltaTime;
        this.velocityY = (clientY - this.lastY) / deltaTime;

        this.lastX = clientX;
        this.lastY = clientY;
        this.lastTime = now;

        // Apply constraints
        this.currentX = Math.max(this.minX, Math.min(this.currentX, this.maxX));
        this.currentY = Math.max(this.minY, Math.min(this.currentY, this.maxY));

        // Update position
        this.setPosition(this.currentX, this.currentY);
    }

    endDrag() {
        this.isDragging = false;
        this.navbar.classList.remove('dragging');

        // Apply momentum
        this.applyMomentum();

        // Save position
        this.savePosition();
    }

    applyMomentum() {
        const friction = 0.95;
        const minVelocity = 0.1;

        const animate = () => {
            // Apply friction
            this.velocityX *= friction;
            this.velocityY *= friction;

            // Stop if velocity is too small
            if (Math.abs(this.velocityX) < minVelocity && Math.abs(this.velocityY) < minVelocity) {
                this.animationFrameId = null;
                return;
            }

            // Update position
            this.currentX += this.velocityX;
            this.currentY += this.velocityY;

            // Apply constraints (with bounce effect)
            if (this.currentX < this.minX) {
                this.currentX = this.minX;
                this.velocityX = -this.velocityX * 0.3;
            } else if (this.currentX > this.maxX) {
                this.currentX = this.maxX;
                this.velocityX = -this.velocityX * 0.3;
            }

            if (this.currentY < this.minY) {
                this.currentY = this.minY;
                this.velocityY = -this.velocityY * 0.3;
            } else if (this.currentY > this.maxY) {
                this.currentY = this.maxY;
                this.velocityY = -this.velocityY * 0.3;
            }

            this.setPosition(this.currentX, this.currentY);
            this.animationFrameId = requestAnimationFrame(animate);
        };

        this.animationFrameId = requestAnimationFrame(animate);
    }

    setPosition(x, y) {
        this.navbar.style.left = x + 'px';
        this.navbar.style.top = y + 'px';
        this.updateCoords(x, y);
    }

    updateCoords(x, y) {
        this.coordsDisplay.textContent = `Position: X: ${Math.round(x)}, Y: ${Math.round(y)}`;
    }

    toggleCollapse() {
        this.isCollapsed = !this.isCollapsed;
        this.navbar.classList.toggle('collapsed');
        
        // Update button text
        this.collapseBtn.textContent = this.isCollapsed ? '+' : '−';

        // Save state
        this.savePosition();
    }

    handleResize() {
        this.updateBounds();
        
        // Ensure navbar stays within bounds after resize
        const rect = this.navbar.getBoundingClientRect();
        const x = Math.max(this.minX, Math.min(rect.left, this.maxX));
        const y = Math.max(this.minY, Math.min(rect.top, this.maxY));
        
        this.setPosition(x, y);
    }

    updateBounds() {
        this.maxX = window.innerWidth - this.navbar.offsetWidth - 10;
        this.maxY = window.innerHeight - this.navbar.offsetHeight - 10;
    }

    savePosition() {
        const rect = this.navbar.getBoundingClientRect();
        const state = {
            x: Math.round(rect.left),
            y: Math.round(rect.top),
            collapsed: this.isCollapsed
        };
        localStorage.setItem('navbarState', JSON.stringify(state));
    }

    loadPosition() {
        const saved = localStorage.getItem('navbarState');
        if (saved) {
            try {
                const state = JSON.parse(saved);
                
                // Set position
                this.setPosition(state.x, state.y);
                this.currentX = state.x;
                this.currentY = state.y;
                
                // Set collapsed state
                if (state.collapsed) {
                    this.isCollapsed = true;
                    this.navbar.classList.add('collapsed');
                    this.collapseBtn.textContent = '+';
                }
            } catch (e) {
                console.warn('Failed to load saved navbar state:', e);
            }
        }
    }

    addNavLinkListeners() {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                const href = link.getAttribute('href');
                const target = document.querySelector(href);
                
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                    
                    // Add active state
                    navLinks.forEach(l => l.style.background = '');
                    link.style.background = '#e8ecff';
                    
                    setTimeout(() => {
                        link.style.background = '';
                    }, 300);
                }
            });
        });
    }
}

// ===========================
// INITIALIZE
// ===========================

document.addEventListener('DOMContentLoaded', () => {
    new DraggableNavBar();
});

// ===========================
// SMOOTH SCROLL FALLBACK
// ===========================

// Polyfill for older browsers
if (!('scrollBehavior' in document.documentElement.style)) {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView();
            }
        });
    });
}
