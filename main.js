// Main app functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize app
    initializeApp();
    
    // Add search functionality
    setupSearch();
    
    // Add smooth scrolling
    setupSmoothScrolling();
    
    // Add loading animations
    setupAnimations();
});

function initializeApp() {
    // Check for saved preferences
    loadUserPreferences();
    
    // Add keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            // Close any open modals or return to home
            window.history.back();
        }
    });
}

function setupSearch() {
    const searchInput = document.getElementById('surahSearch');
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            const query = e.target.value.toLowerCase();
            filterSurahs(query);
        });
    }
}

function filterSurahs(query) {
    const options = document.querySelectorAll('#surahSelect option');
    options.forEach(option => {
        const text = option.textContent.toLowerCase();
        if (text.includes(query) || query === '') {
            option.style.display = '';
        } else {
            option.style.display = 'none';
        }
    });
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
    // Add entrance animations to nav buttons
    const buttons = document.querySelectorAll('.nav-button');
    buttons.forEach((button, index) => {
        button.style.animationDelay = `${index * 0.1}s`;
        button.classList.add('fade-in');
    });
}

function loadUserPreferences() {
    // Load user preferences from localStorage
    const preferences = JSON.parse(localStorage.getItem('quranAppPreferences') || '{}');
    
    // Apply saved theme
    if (preferences.darkMode) {
        document.body.classList.add('dark-mode');
    }
    
    // Load favorite reciter
    if (preferences.favoriteReciter) {
        const reciterSelect = document.getElementById('reciterSelect');
        if (reciterSelect) {
            reciterSelect.value = preferences.favoriteReciter;
        }
    }
}

function saveUserPreferences() {
    const preferences = {
        darkMode: document.body.classList.contains('dark-mode'),
        favoriteReciter: document.getElementById('reciterSelect')?.value || 'ar.alafasy'
    };
    localStorage.setItem('quranAppPreferences', JSON.stringify(preferences));
}

// Utility functions
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Export functions for use in other files
window.QuranApp = {
    showNotification,
    formatTime,
    saveUserPreferences,
    loadUserPreferences
};
