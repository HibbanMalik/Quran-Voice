// Enhanced Quran Player
let currentAudio = null;
let currentSurah = null;
let favorites = JSON.parse(localStorage.getItem('quranFavorites') || '[]');

const surahSelect = document.getElementById('surahSelect');
const verseContainer = document.getElementById('verseContainer');
const searchInput = document.getElementById('surahSearch');

// Enhanced reciter options
const reciters = [
    { value: 'ar.alafasy', name: 'Mishary Rashid Alafasy' },
    { value: 'ar.abdulbasitmurattal', name: 'Abdul Basit Abdul Samad' },
    { value: 'ar.husary', name: 'Mahmoud Khalil Al-Husary' }
];

// Populate reciter dropdown
function populateReciters() {
    const reciterSelect = document.getElementById('reciterSelect');
    reciterSelect.innerHTML = '';
    
    reciters.forEach(reciter => {
        const option = document.createElement('option');
        option.value = reciter.value;
        option.textContent = reciter.name;
        reciterSelect.appendChild(option);
    });
}

// Populate Surah dropdown with enhanced data
async function populateSurahs() {
    try {
        const res = await fetch('https://api.alquran.cloud/v1/surah');
        const data = await res.json();
        
        surahSelect.innerHTML = '<option value="">Select a Surah...</option>';
        
        data.data.forEach(surah => {
            const option = document.createElement('option');
            option.value = surah.number;
            option.textContent = `${surah.number}. ${surah.englishName} (${surah.arabicName})`;
            option.dataset.arabicName = surah.arabicName;
            option.dataset.englishName = surah.englishName;
            surahSelect.appendChild(option);
        });
        
        // Load user preferences
        if (window.QuranApp) {
            window.QuranApp.loadUserPreferences();
        }
    } catch (err) {
        console.error("Surah load error:", err);
        surahSelect.innerHTML = '<option disabled>Error loading Surahs</option>';
        showNotification('Error loading Surahs. Please check your connection.', 'error');
    }
}

// Enhanced search functionality
function setupSearch() {
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            const query = e.target.value.toLowerCase();
            filterSurahs(query);
        });
    }
}

function filterSurahs(query) {
    const options = surahSelect.querySelectorAll('option');
    let visibleCount = 0;
    
    options.forEach(option => {
        if (option.value === '') return; // Skip placeholder
        
        const text = option.textContent.toLowerCase();
        const arabicName = option.dataset.arabicName || '';
        const englishName = option.dataset.englishName || '';
        
        if (text.includes(query) || arabicName.includes(query) || englishName.toLowerCase().includes(query) || query === '') {
            option.style.display = '';
            visibleCount++;
        } else {
            option.style.display = 'none';
        }
    });
    
    // Show no results message
    if (visibleCount === 0 && query !== '') {
        showNotification('No Surahs found matching your search.', 'info');
    }
}

// Enhanced load surah with better UI
async function loadSurah() {
    const surahNum = surahSelect.value;
    const reciter = document.getElementById('reciterSelect').value;
    
    if (!surahNum) {
        showNotification('Please select a Surah first.', 'info');
        return;
    }
    
    // Stop current audio if playing
    if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
    }
    
    verseContainer.innerHTML = '<div class="loading">Loading Surah...</div>';
    
    try {
        const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNum}/${reciter}`);
        const data = await res.json();
        
        if (!data.data || !data.data.ayahs) {
            throw new Error('Invalid data received');
        }
        
        currentSurah = {
            number: surahNum,
            name: surahSelect.options[surahSelect.selectedIndex].textContent,
            ayahs: data.data.ayahs
        };
        
        displaySurah(data.data.ayahs, data.data);
        showNotification(`Loaded ${data.data.englishName}`, 'success');
        
        // Save user preferences
        if (window.QuranApp) {
            window.QuranApp.saveUserPreferences();
        }
        
    } catch (err) {
        console.error("Verse load error:", err);
        verseContainer.innerHTML = '<div class="error">Error loading surah. Please try again.</div>';
        showNotification('Error loading Surah. Please try again.', 'error');
    }
}

// Enhanced display with better UI
function displaySurah(ayahs, surahData) {
    verseContainer.innerHTML = '';
    
    // Add surah header
    const header = document.createElement('div');
    header.className = 'surah-header';
    header.innerHTML = `
        <h2>${surahData.englishName} (${surahData.arabicName})</h2>
        <p class="surah-info">${surahData.revelationType} • ${surahData.numberOfAyahs} verses</p>
        <div class="surah-controls">
            <button onclick="playAllAyahs()" class="control-btn">▶️ Play All</button>
            <button onclick="toggleFavorite()" class="control-btn ${isFavorite() ? 'favorited' : ''}">
                ${isFavorite() ? '❤️' : '🤍'} ${isFavorite() ? 'Remove from Favorites' : 'Add to Favorites'}
            </button>
        </div>
    `;
    verseContainer.appendChild(header);
    
    // Display ayahs
    ayahs.forEach((ayah, index) => {
        const div = document.createElement('div');
        div.className = 'verse';
        div.innerHTML = `
            <div class="verse-header">
                <span class="verse-number">${ayah.numberInSurah}</span>
                <div class="verse-controls">
                    <button onclick="playAyah(${index})" class="play-btn">▶️</button>
                    <button onclick="toggleAyahFavorite(${ayah.numberInSurah})" class="favorite-btn ${isAyahFavorite(ayah.numberInSurah) ? 'favorited' : ''}">
                        ${isAyahFavorite(ayah.numberInSurah) ? '❤️' : '🤍'}
                    </button>
                </div>
            </div>
            <div class="verse-text">
                <p class="arabic-text">${ayah.text}</p>
                <p class="verse-info">Ayah ${ayah.numberInSurah} • ${ayah.juz} • ${ayah.hizbQuarter}</p>
            </div>
            <audio id="audio-${index}" src="${ayah.audio}" preload="none"></audio>
        `;
        verseContainer.appendChild(div);
    });
}

// Audio control functions
let isPlaying = false;
let currentPlayingIndex = -1;

function playAyah(index) {
    const audio = document.getElementById(`audio-${index}`);
    if (!audio) return;
    
    // If clicking the same ayah that's currently playing, pause it
    if (currentPlayingIndex === index && isPlaying) {
        pauseAyah(index);
        return;
    }
    
    // Stop any currently playing audio
    if (currentAudio) {
        currentAudio.pause();
        const currentVerse = currentAudio.closest('.verse');
        if (currentVerse) {
            currentVerse.classList.remove('playing');
        }
    }
    
    currentAudio = audio;
    currentPlayingIndex = index;
    isPlaying = true;
    audio.play();
    
    // Add visual feedback
    const verse = audio.closest('.verse');
    verse.classList.add('playing');
    
    // Auto-scroll to the playing verse
    scrollToVerse(verse);
    
    // Update button to show pause
    const playBtn = verse.querySelector('.play-btn');
    if (playBtn) {
        playBtn.innerHTML = '⏸️';
        playBtn.onclick = () => pauseAyah(index);
    }
    
    audio.addEventListener('ended', () => {
        verse.classList.remove('playing');
        isPlaying = false;
        currentPlayingIndex = -1;
        // Reset button to show play
        const playBtn = verse.querySelector('.play-btn');
        if (playBtn) {
            playBtn.innerHTML = '▶️';
            playBtn.onclick = () => playAyah(index);
        }
    });
}

function pauseAyah(index) {
    const audio = document.getElementById(`audio-${index}`);
    if (audio) {
        audio.pause();
        isPlaying = false;
        
        // Remove visual feedback
        const verse = audio.closest('.verse');
        verse.classList.remove('playing');
        
        // Update button to show play
        const playBtn = verse.querySelector('.play-btn');
        if (playBtn) {
            playBtn.innerHTML = '▶️';
            playBtn.onclick = () => playAyah(index);
        }
    }
}

// Auto-scroll function to smoothly scroll to a verse
function scrollToVerse(verseElement) {
    if (!verseElement) return;
    
    const container = document.getElementById('verseContainer');
    if (!container) return;
    
    // Add a small delay for smoother experience when playing all ayahs
    setTimeout(() => {
        // Calculate the position to scroll to
        const containerRect = container.getBoundingClientRect();
        const verseRect = verseElement.getBoundingClientRect();
        
        // Calculate the offset to center the verse in the container
        const scrollTop = container.scrollTop + (verseRect.top - containerRect.top) - (containerRect.height / 2) + (verseRect.height / 2);
        
        // Smooth scroll to the verse
        container.scrollTo({
            top: scrollTop,
            behavior: 'smooth'
        });
    }, 100); // Small delay for better UX
}

let isPlayingAll = false;
let playAllInterval = null;

function playAllAyahs() {
    if (!currentSurah) return;
    
    // If already playing all, pause it
    if (isPlayingAll) {
        pauseAllAyahs();
        return;
    }
    
    isPlayingAll = true;
    let currentIndex = 0;
    
    // Update the play all button
    const playAllBtn = document.querySelector('.surah-controls .control-btn');
    if (playAllBtn) {
        playAllBtn.innerHTML = '⏸️ Pause All';
    }
    
    function playNext() {
        if (currentIndex < currentSurah.ayahs.length && isPlayingAll) {
            playAyah(currentIndex);
            currentIndex++;
            
            const audio = document.getElementById(`audio-${currentIndex - 1}`);
            if (audio) {
                audio.addEventListener('ended', playNext);
            }
        } else if (currentIndex >= currentSurah.ayahs.length) {
            // Finished playing all ayahs
            isPlayingAll = false;
            const playAllBtn = document.querySelector('.surah-controls .control-btn');
            if (playAllBtn) {
                playAllBtn.innerHTML = '▶️ Play All';
            }
        }
    }
    
    playNext();
}

function pauseAllAyahs() {
    isPlayingAll = false;
    
    // Pause current audio if playing
    if (currentAudio) {
        currentAudio.pause();
    }
    
    // Update the play all button
    const playAllBtn = document.querySelector('.surah-controls .control-btn');
    if (playAllBtn) {
        playAllBtn.innerHTML = '▶️ Play All';
    }
    
    // Remove playing class from all verses
    document.querySelectorAll('.verse.playing').forEach(verse => {
        verse.classList.remove('playing');
        const playBtn = verse.querySelector('.play-btn');
        if (playBtn) {
            playBtn.innerHTML = '▶️';
            const index = Array.from(verse.parentNode.children).indexOf(verse) - 1; // -1 for header
            playBtn.onclick = () => playAyah(index);
        }
    });
}

// Favorites system
function toggleFavorite() {
    if (!currentSurah) return;
    
    const surahKey = `surah-${currentSurah.number}`;
    const index = favorites.findIndex(fav => fav.key === surahKey);
    
    if (index > -1) {
        favorites.splice(index, 1);
        showNotification('Removed from favorites', 'info');
    } else {
        favorites.push({
            key: surahKey,
            type: 'surah',
            number: currentSurah.number,
            name: currentSurah.name,
            timestamp: Date.now()
        });
        showNotification('Added to favorites', 'success');
    }
    
    localStorage.setItem('quranFavorites', JSON.stringify(favorites));
    updateFavoriteButton();
}

function toggleAyahFavorite(ayahNumber) {
    const ayahKey = `ayah-${currentSurah.number}-${ayahNumber}`;
    const index = favorites.findIndex(fav => fav.key === ayahKey);
    
    if (index > -1) {
        favorites.splice(index, 1);
    } else {
        favorites.push({
            key: ayahKey,
            type: 'ayah',
            surahNumber: currentSurah.number,
            ayahNumber: ayahNumber,
            surahName: currentSurah.name,
            timestamp: Date.now()
        });
    }
    
    localStorage.setItem('quranFavorites', JSON.stringify(favorites));
    updateAyahFavoriteButtons();
}

function isFavorite() {
    if (!currentSurah) return false;
    return favorites.some(fav => fav.key === `surah-${currentSurah.number}`);
}

function isAyahFavorite(ayahNumber) {
    if (!currentSurah) return false;
    return favorites.some(fav => fav.key === `ayah-${currentSurah.number}-${ayahNumber}`);
}

function updateFavoriteButton() {
    const btn = document.querySelector('.surah-controls .control-btn.favorited, .surah-controls .control-btn:not(.favorited)');
    if (btn) {
        btn.innerHTML = `${isFavorite() ? '❤️' : '🤍'} ${isFavorite() ? 'Remove from Favorites' : 'Add to Favorites'}`;
        btn.classList.toggle('favorited', isFavorite());
    }
}

function updateAyahFavoriteButtons() {
    document.querySelectorAll('.favorite-btn').forEach(btn => {
        const verse = btn.closest('.verse');
        const verseNumber = verse.querySelector('.verse-number').textContent;
        const isFav = isAyahFavorite(parseInt(verseNumber));
        
        btn.innerHTML = isFav ? '❤️' : '🤍';
        btn.classList.toggle('favorited', isFav);
    });
}



// Utility function for notifications
function showNotification(message, type = 'info') {
    if (window.QuranApp && window.QuranApp.showNotification) {
        window.QuranApp.showNotification(message, type);
    } else {
        // Fallback notification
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
            background: ${type === 'success' ? '#22c55e' : type === 'error' ? '#ef4444' : '#3b82f6'};
        `;
        
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }
}

// Initialize when page loads
document.addEventListener("DOMContentLoaded", () => {
    populateSurahs();
    populateReciters();
    setupSearch();
    
    // Load user preferences
    if (window.QuranApp) {
        window.QuranApp.loadUserPreferences();
    }
});