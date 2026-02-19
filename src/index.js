
const DOM = {
    shareModal: document.getElementById('shareModal'),
    notificationContainer: document.getElementById('notificationContainer'),
    socialIcons: document.querySelectorAll('.social-icon'),
    profileCard: document.querySelector('.profile-card'),
    followButton: document.querySelector('.btn-secondary'),
    statNumbers: document.querySelectorAll('.stat-number')
};

const CONFIG = {
    profile: {
        name: 'Pawan Singh',
        title: 'Bollywood Singer & Performer',
        url: window.location.href,
        shareText: 'Check out Pawan Singh\'s amazing music profile!',
        imageUrl: 'https://images.unsplash.com/photo-1575936123452-b67c3203c357'
    },
    social: {
        facebook: 'https://www.facebook.com/sharer/sharer.php?u=',
        twitter: 'https://twitter.com/intent/tweet?text=',
        whatsapp: 'https://wa.me/?text=',
        telegram: 'https://t.me/share/url?url=',
        linkedin: 'https://www.linkedin.com/shareArticle?mini=true&url='
    }
};


const Utils = {
   
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Generate a unique ID
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    /**
     * Check if device is touch-enabled
     */
    isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }
};

// Notification System
class NotificationSystem {
    constructor(container) {
        this.container = container;
        this.notifications = new Map();
    }

    show(message, type = 'info', duration = 3000) {
        const id = Utils.generateId();
        const notification = this.createNotification(message, type, id);
        
        this.container.appendChild(notification);
        this.notifications.set(id, notification);
        
        // Animate in
        requestAnimationFrame(() => {
            notification.style.transform = 'translateX(0)';
            notification.style.opacity = '1';
        });

        // Auto remove after duration
        setTimeout(() => this.remove(id), duration);
    }

    createNotification(message, type, id) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.id = `notification-${id}`;
        
        const icon = this.getIcon(type);
        notification.innerHTML = `
            ${icon}
            <span>${message}</span>
        `;

        // Initial state for animation
        notification.style.transform = 'translateX(100%)';
        notification.style.opacity = '0';
        notification.style.transition = 'transform 0.3s ease, opacity 0.3s ease';

        return notification;
    }

    getIcon(type) {
        const icons = {
            info: '<i class="fas fa-info-circle"></i>',
            success: '<i class="fas fa-check-circle"></i>',
            error: '<i class="fas fa-exclamation-circle"></i>',
            warning: '<i class="fas fa-exclamation-triangle"></i>'
        };
        return icons[type] || icons.info;
    }

    remove(id) {
        const notification = this.notifications.get(id);
        if (notification) {
            notification.classList.add('exiting');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
                this.notifications.delete(id);
            }, 300);
        }
    }

    clearAll() {
        this.notifications.forEach((notification, id) => this.remove(id));
    }
}

// Profile Modal Class
class ProfileModal {
    constructor() {
        this.modal = DOM.shareModal;
        this.notificationSystem = new NotificationSystem(DOM.notificationContainer);
        this.isOpen = false;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupKeyboardNavigation();
        this.setupAnimations();
        this.startCounterAnimation();
    }

    setupEventListeners() {
        // Social icon click handlers
        DOM.socialIcons.forEach(icon => {
            icon.addEventListener('click', (e) => {
                e.preventDefault();
                const platform = icon.dataset.social;
                this.handleSocialShare(platform);
            });
        });

        // Close modal on overlay click
        document.querySelector('.modal-overlay').addEventListener('click', () => this.close());

        // Follow button
        DOM.followButton.addEventListener('click', () => this.handleFollow());

        // Profile card hover effects
        DOM.profileCard.addEventListener('mouseenter', () => {
            DOM.profileCard.classList.add('hover');
        });

        DOM.profileCard.addEventListener('mouseleave', () => {
            DOM.profileCard.classList.remove('hover');
        });
    }

    setupKeyboardNavigation() {
        // Close modal on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }

            // Trap focus inside modal
            if (e.key === 'Tab' && this.isOpen) {
                this.trapFocus(e);
            }
        });
    }

    trapFocus(e) {
        const focusableElements = this.modal.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
        }
    }

    setupAnimations() {
        // Add scroll animation for profile card
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                }
            });
        }, observerOptions);

        observer.observe(DOM.profileCard);
    }

    startCounterAnimation() {
        DOM.statNumbers.forEach(stat => {
            const target = parseInt(stat.dataset.count);
            const suffix = stat.dataset.suffix || '';
            this.animateCounter(stat, target, suffix);
        });
    }

    animateCounter(element, target, suffix = '') {
        const duration = 2000; // 2 seconds
        const frameDuration = 1000 / 60; // 60fps
        const totalFrames = Math.round(duration / frameDuration);
        let frame = 0;

        const counter = setInterval(() => {
            frame++;
            const progress = frame / totalFrames;
            const current = Math.round(target * progress);

            element.textContent = current + suffix;

            if (frame === totalFrames) {
                clearInterval(counter);
            }
        }, frameDuration);
    }

    open() {
        this.modal.classList.add('active');
        this.modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        this.isOpen = true;

        // Set focus to first focusable element
        const firstFocusable = this.modal.querySelector('button, [href]');
        if (firstFocusable) {
            setTimeout(() => firstFocusable.focus(), 100);
        }

        // Track analytics (simulated)
        this.trackEvent('modal_open');
    }

    close() {
        this.modal.classList.remove('active');
        this.modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        this.isOpen = false;

        // Return focus to the button that opened the modal
        document.querySelector('.btn-primary').focus();

        // Track analytics (simulated)
        this.trackEvent('modal_close');
    }

    async handleSocialShare(platform) {
        try {
            const url = encodeURIComponent(CONFIG.profile.url);
            const text = encodeURIComponent(CONFIG.profile.shareText);
            
            let shareUrl = '';
            const icon = document.querySelector(`[data-social="${platform}"]`);

            // Add shimmer effect
            icon.classList.add('shimmer');
            setTimeout(() => icon.classList.remove('shimmer'), 1000);

            switch(platform) {
                case 'facebook':
                    shareUrl = `${CONFIG.social.facebook}${url}`;
                    break;
                case 'twitter':
                    shareUrl = `${CONFIG.social.twitter}${text}&url=${url}`;
                    break;
                case 'whatsapp':
                    shareUrl = `${CONFIG.social.whatsapp}${text}%20${url}`;
                    break;
                case 'telegram':
                    shareUrl = `${CONFIG.social.telegram}${url}&text=${text}`;
                    break;
                case 'link':
                    await this.copyToClipboard(CONFIG.profile.url);
                    this.notificationSystem.show('Link copied to clipboard!', 'success');
                    this.trackEvent('share_copy_link');
                    return;
                default:
                    console.log(`Sharing to ${platform}`);
                    return;
            }

            // Open share window
            this.openShareWindow(shareUrl, platform);
            this.trackEvent(`share_${platform}`);

        } catch (error) {
            console.error('Share error:', error);
            this.notificationSystem.show('Failed to share. Please try again.', 'error');
        }
    }

    openShareWindow(url, platform) {
        const width = 600;
        const height = 400;
        const left = (window.innerWidth - width) / 2;
        const top = (window.innerHeight - height) / 2;

        const windowFeatures = `width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no,location=yes,resizable=yes,scrollbars=yes,status=yes`;

        window.open(url, `Share on ${platform}`, windowFeatures);
    }

    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.opacity = '0';
            document.body.appendChild(textArea);
            textArea.select();
            
            try {
                const successful = document.execCommand('copy');
                document.body.removeChild(textArea);
                return successful;
            } catch (err) {
                document.body.removeChild(textArea);
                throw err;
            }
        }
    }

    handleFollow() {
        const button = DOM.followButton;
        const isFollowing = button.classList.contains('following');
        
        if (isFollowing) {
            button.classList.remove('following');
            button.innerHTML = '<i class="fas fa-user-plus"></i><span>Follow</span>';
            this.notificationSystem.show('Unfollowed Pawan Singh', 'info');
            this.trackEvent('unfollow');
        } else {
            button.classList.add('following');
            button.innerHTML = '<i class="fas fa-check"></i><span>Following</span>';
            button.style.background = 'linear-gradient(45deg, var(--accent-success), #059669)';
            this.notificationSystem.show('Now following Pawan Singh!', 'success');
            this.trackEvent('follow');
        }
    }

    trackEvent(action, data = {}) {
        // Simulated analytics tracking
        console.log('Analytics Event:', {
            action,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            ...data
        });
        
        // In a real application, you would send this to your analytics service
        // Example: Google Analytics, Mixpanel, etc.
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check for required Web APIs
    if (!('IntersectionObserver' in window)) {
        console.warn('IntersectionObserver not supported. Some animations may not work.');
    }

    if (!('clipboard' in navigator)) {
        console.warn('Clipboard API not supported. Copy functionality may be limited.');
    }


    const profileModal = new ProfileModal();

    // Global functions for inline event handlers
    window.openModal = () => profileModal.open();
    window.closeModal = () => profileModal.close();
    window.handleFollow = () => profileModal.handleFollow();

    const lazyImages = document.querySelectorAll('img[loading="lazy"]');
    if ('loading' in HTMLImageElement.prototype) {
       
        console.log('Native lazy loading supported');
    } else {
        // Fallback for older browsers
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src || img.src;
                    imageObserver.unobserve(img);
                }
            });
        });

        lazyImages.forEach(img => imageObserver.observe(img));
    }

    // Add performance tracking
    if ('performance' in window) {
        window.addEventListener('load', () => {
            setTimeout(() => {
                const perfData = performance.getEntriesByType('navigation')[0];
                console.log('Page Load Performance:', {
                    loadTime: perfData.loadEventEnd - perfData.loadEventStart,
                    domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart
                });
            }, 0);
        });
    }
});

// Error handling
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    // You could send this to an error tracking service
});


if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(error => {
            console.log('ServiceWorker registration failed:', error);
        });
    });
}