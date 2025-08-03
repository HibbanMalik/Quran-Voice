// About Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Update last updated date
    updateLastUpdated();
    
    // Add smooth scrolling for anchor links
    setupSmoothScrolling();
    
    // Add entrance animations
    setupAnimations();
});

function updateLastUpdated() {
    const lastUpdatedElement = document.getElementById('lastUpdated');
    if (lastUpdatedElement) {
        const currentDate = new Date();
        const options = { year: 'numeric', month: 'long' };
        lastUpdatedElement.textContent = currentDate.toLocaleDateString('en-US', options);
    }
}

function setupSmoothScrolling() {
    // Add smooth scrolling to all internal links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

function setupAnimations() {
    // Add entrance animations to sections
    const sections = document.querySelectorAll('.features-section, .tech-section, .developer-section, .credits-section');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1
    });
    
    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        observer.observe(section);
    });
}

// Add CSS animation if not already present
if (!document.querySelector('#about-animations')) {
    const style = document.createElement('style');
    style.id = 'about-animations';
    style.textContent = `
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
    `;
    document.head.appendChild(style);
} 