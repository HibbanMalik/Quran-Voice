// Bookmarks JavaScript
let bookmarks = [];
let currentTab = 'surahs';

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadBookmarks();
    setupEventListeners();
    updateBookmarksDisplay();
});

function setupEventListeners() {
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.dataset.tab;
            switchTab(tab);
        });
    });
    
    // Action buttons
    document.getElementById('clearAllBookmarks').addEventListener('click', showClearAllModal);
    document.getElementById('exportBookmarks').addEventListener('click', exportBookmarks);
    
    // Modal events
    document.getElementById('confirmAction').addEventListener('click', handleConfirmAction);
    document.getElementById('cancelAction').addEventListener('click', hideModal);
    
    // Close modal when clicking outside
    document.getElementById('confirmModal').addEventListener('click', function(e) {
        if (e.target === this) {
            hideModal();
        }
    });
}

function loadBookmarks() {
    const savedBookmarks = localStorage.getItem('quranFavorites');
    if (savedBookmarks) {
        bookmarks = JSON.parse(savedBookmarks);
    }
}

function switchTab(tab) {
    // Update active tab button
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    
    // Update active tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tab}-tab`).classList.add('active');
    
    currentTab = tab;
    updateBookmarksDisplay();
}

function updateBookmarksDisplay() {
    const totalBookmarks = bookmarks.length;
    document.getElementById('totalBookmarks').textContent = totalBookmarks;
    
    // Filter bookmarks based on current tab
    let filteredBookmarks = [];
    
    switch(currentTab) {
        case 'surahs':
            filteredBookmarks = bookmarks.filter(bookmark => bookmark.type === 'surah');
            break;
        case 'ayahs':
            filteredBookmarks = bookmarks.filter(bookmark => bookmark.type === 'ayah');
            break;
        case 'all':
            filteredBookmarks = bookmarks;
            break;
    }
    
    // Sort by timestamp (newest first)
    filteredBookmarks.sort((a, b) => b.timestamp - a.timestamp);
    
    // Update display
    updateBookmarksList(filteredBookmarks);
}

function updateBookmarksList(bookmarksToShow) {
    const listId = `${currentTab}List`;
    const listElement = document.getElementById(listId);
    
    if (bookmarksToShow.length === 0) {
        showEmptyState(listElement);
        return;
    }
    
    listElement.innerHTML = '';
    
    bookmarksToShow.forEach(bookmark => {
        const bookmarkElement = createBookmarkElement(bookmark);
        listElement.appendChild(bookmarkElement);
    });
}

function createBookmarkElement(bookmark) {
    const div = document.createElement('div');
    div.className = 'bookmark-item';
    
    const timestamp = new Date(bookmark.timestamp);
    const formattedDate = timestamp.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    let title, info, actionUrl;
    
    if (bookmark.type === 'surah') {
        title = bookmark.name;
        info = `Surah ${bookmark.number}`;
        actionUrl = `../Quran/Quran.html?surah=${bookmark.number}`;
    } else if (bookmark.type === 'ayah') {
        title = `Ayah ${bookmark.ayahNumber}`;
        info = `Surah ${bookmark.surahName}`;
        actionUrl = `../Quran/Quran.html?surah=${bookmark.surahNumber}&ayah=${bookmark.ayahNumber}`;
    }
    
    div.innerHTML = `
        <div class="bookmark-header">
            <div>
                <div class="bookmark-title">${title}</div>
                <div class="bookmark-type">${bookmark.type.toUpperCase()}</div>
                <div class="bookmark-info">${info}</div>
                <div class="bookmark-timestamp">Added on ${formattedDate}</div>
            </div>
            <div class="bookmark-actions">
                <button class="bookmark-btn" onclick="openBookmark('${actionUrl}')" title="Open">
                    🔗
                </button>
                <button class="bookmark-btn danger" onclick="removeBookmark('${bookmark.key}')" title="Remove">
                    🗑️
                </button>
            </div>
        </div>
    `;
    
    return div;
}

function showEmptyState(listElement) {
    const emptyStates = {
        surahs: {
            icon: '📖',
            title: 'No Surahs Bookmarked',
            description: 'Start listening to the Quran and add your favorite Surahs to this list.',
            buttonText: 'Browse Quran'
        },
        ayahs: {
            icon: '📝',
            title: 'No Ayahs Bookmarked',
            description: 'Mark your favorite Ayahs while listening to the Quran.',
            buttonText: 'Browse Quran'
        },
        all: {
            icon: '⭐',
            title: 'No Bookmarks Yet',
            description: 'Your favorite Surahs and Ayahs will appear here.',
            buttonText: 'Start Exploring'
        }
    };
    
    const state = emptyStates[currentTab];
    
    listElement.innerHTML = `
        <div class="empty-state">
            <div class="empty-icon">${state.icon}</div>
            <h3>${state.title}</h3>
            <p>${state.description}</p>
            <a href="../Quran/Quran.html" class="browse-btn">${state.buttonText}</a>
        </div>
    `;
}

function openBookmark(url) {
    window.open(url, '_blank');
}

function removeBookmark(key) {
    const index = bookmarks.findIndex(bookmark => bookmark.key === key);
    if (index > -1) {
        bookmarks.splice(index, 1);
        localStorage.setItem('quranFavorites', JSON.stringify(bookmarks));
        updateBookmarksDisplay();
        
        // Show notification
        showNotification('Bookmark removed successfully', 'success');
    }
}

function showClearAllModal() {
    const modal = document.getElementById('confirmModal');
    const message = document.getElementById('modalMessage');
    
    message.textContent = 'Are you sure you want to clear all bookmarks? This action cannot be undone.';
    
    // Store the action to perform
    modal.dataset.action = 'clearAll';
    
    modal.classList.add('show');
}

function handleConfirmAction() {
    const modal = document.getElementById('confirmModal');
    const action = modal.dataset.action;
    
    if (action === 'clearAll') {
        clearAllBookmarks();
    }
    
    hideModal();
}

function clearAllBookmarks() {
    bookmarks = [];
    localStorage.setItem('quranFavorites', JSON.stringify(bookmarks));
    updateBookmarksDisplay();
    
    showNotification('All bookmarks cleared successfully', 'success');
}

function exportBookmarks() {
    if (bookmarks.length === 0) {
        showNotification('No bookmarks to export', 'info');
        return;
    }
    
    // Create export data
    const exportData = {
        exportDate: new Date().toISOString(),
        totalBookmarks: bookmarks.length,
        bookmarks: bookmarks.map(bookmark => ({
            ...bookmark,
            addedDate: new Date(bookmark.timestamp).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        }))
    };
    
    // Create and download file
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `quran-bookmarks-${new Date().toISOString().split('T')[0]}.json`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification('Bookmarks exported successfully', 'success');
}

function hideModal() {
    const modal = document.getElementById('confirmModal');
    modal.classList.remove('show');
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        color: white;
        font-weight: 600;
        z-index: 1000;
        background: ${type === 'success' ? 'rgba(34, 197, 94, 0.9)' : 
                    type === 'error' ? 'rgba(239, 68, 68, 0.9)' : 
                    'rgba(59, 130, 246, 0.9)'};
        backdrop-filter: blur(12px);
        animation: slideInRight 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Listen for bookmark updates from other pages
window.addEventListener('storage', function(e) {
    if (e.key === 'quranFavorites') {
        loadBookmarks();
        updateBookmarksDisplay();
    }
});

// Add CSS animation for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style); 