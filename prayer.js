// Prayer Times JavaScript
let currentLocation = null;
let prayerTimes = null;
let countdownInterval = null;

// Prayer time calculation methods
const calculationMethods = {
    1: 'Muslim World League',
    2: 'Islamic Society of North America',
    3: 'Egyptian General Authority',
    4: 'Umm Al-Qura University, Makkah',
    5: 'University Of Islamic Sciences, Karachi'
};

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    updateDateTime();
    setupEventListeners();
    loadSettings();
    
    // Update time every second
    setInterval(updateDateTime, 1000);
    
    // Try to get saved location
    const savedLocation = localStorage.getItem('prayerLocation');
    if (savedLocation) {
        currentLocation = JSON.parse(savedLocation);
        getPrayerTimes();
    }
});

function setupEventListeners() {
    // Location button
    document.getElementById('getLocation').addEventListener('click', getCurrentLocation);
    
    // Settings changes
    document.getElementById('calculationMethod').addEventListener('change', function() {
        if (currentLocation) {
            getPrayerTimes();
        }
        saveSettings();
    });
    
    document.getElementById('asrMethod').addEventListener('change', function() {
        if (currentLocation) {
            getPrayerTimes();
        }
        saveSettings();
    });
}

function updateDateTime() {
    const now = new Date();
    
    // Update current date
    const currentDate = document.getElementById('currentDate');
    currentDate.textContent = now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    // Update Hijri date
    const hijriDate = document.getElementById('hijriDate');
    const hijriYear = now.getFullYear() - 579; // Approximate conversion
    hijriDate.textContent = `Hijri: ${hijriYear} AH`;
}

function getCurrentLocation() {
    const locationBtn = document.getElementById('getLocation');
    const statusDiv = document.getElementById('locationStatus');
    
    locationBtn.disabled = true;
    locationBtn.textContent = '📍 Getting Location...';
    showStatus('Getting your location...', 'info');
    
    if (!navigator.geolocation) {
        showStatus('Geolocation is not supported by your browser', 'error');
        locationBtn.disabled = false;
        locationBtn.textContent = '📍 Get My Location';
        return;
    }
    
    navigator.geolocation.getCurrentPosition(
        function(position) {
            currentLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };
            
            // Save location
            localStorage.setItem('prayerLocation', JSON.stringify(currentLocation));
            
            showStatus('Location obtained successfully!', 'success');
            locationBtn.disabled = false;
            locationBtn.textContent = '📍 Update Location';
            
            // Get prayer times
            getPrayerTimes();
        },
        function(error) {
            let errorMessage = 'Unable to get your location';
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage = 'Location permission denied. Please enable location access.';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage = 'Location information unavailable.';
                    break;
                case error.TIMEOUT:
                    errorMessage = 'Location request timed out.';
                    break;
            }
            
            showStatus(errorMessage, 'error');
            locationBtn.disabled = false;
            locationBtn.textContent = '📍 Get My Location';
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000
        }
    );
}

async function getPrayerTimes() {
    if (!currentLocation) return;
    
    const calculationMethod = document.getElementById('calculationMethod').value;
    const asrMethod = document.getElementById('asrMethod').value;
    
    try {
        const response = await fetch(
            `https://api.aladhan.com/v1/timings/${Date.now() / 1000}?latitude=${currentLocation.lat}&longitude=${currentLocation.lng}&method=${calculationMethod}&asr=${asrMethod}`
        );
        
        if (!response.ok) {
            throw new Error('Failed to fetch prayer times');
        }
        
        const data = await response.json();
        prayerTimes = data.data.timings;
        
        displayPrayerTimes();
        updateNextPrayer();
        startCountdown();
        
    } catch (error) {
        console.error('Error fetching prayer times:', error);
        showStatus('Failed to get prayer times. Please try again.', 'error');
    }
}

function displayPrayerTimes() {
    if (!prayerTimes) return;
    
    const prayers = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    
    prayers.forEach(prayer => {
        const timeElement = document.getElementById(prayer.toLowerCase());
        const statusElement = document.getElementById(`${prayer.toLowerCase()}-status`);
        
        if (timeElement && statusElement) {
            const time = prayerTimes[prayer];
            timeElement.textContent = formatTime(time);
            
            // Update status
            updatePrayerStatus(prayer, time, statusElement);
        }
    });
}

function updatePrayerStatus(prayer, time, statusElement) {
    const now = new Date();
    const prayerTime = new Date();
    const [hours, minutes] = time.split(':');
    prayerTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    
    const prayerCard = statusElement.closest('.prayer-card');
    
    if (prayerTime < now) {
        statusElement.textContent = 'Passed';
        prayerCard.classList.add('passed');
        prayerCard.classList.remove('current');
    } else {
        statusElement.textContent = 'Upcoming';
        prayerCard.classList.remove('passed', 'current');
    }
}

function updateNextPrayer() {
    if (!prayerTimes) return;
    
    const now = new Date();
    const prayers = [
        { name: 'Fajr', time: prayerTimes.Fajr },
        { name: 'Sunrise', time: prayerTimes.Sunrise },
        { name: 'Dhuhr', time: prayerTimes.Dhuhr },
        { name: 'Asr', time: prayerTimes.Asr },
        { name: 'Maghrib', time: prayerTimes.Maghrib },
        { name: 'Isha', time: prayerTimes.Isha }
    ];
    
    let nextPrayer = null;
    let nextPrayerTime = null;
    
    for (let prayer of prayers) {
        const prayerTime = new Date();
        const [hours, minutes] = prayer.time.split(':');
        prayerTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        
        if (prayerTime > now) {
            nextPrayer = prayer;
            nextPrayerTime = prayerTime;
            break;
        }
    }
    
    // If no next prayer today, use Fajr tomorrow
    if (!nextPrayer) {
        nextPrayer = { name: 'Fajr', time: prayerTimes.Fajr };
        nextPrayerTime = new Date();
        const [hours, minutes] = prayerTimes.Fajr.split(':');
        nextPrayerTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        nextPrayerTime.setDate(nextPrayerTime.getDate() + 1);
    }
    
    // Update display
    document.getElementById('nextPrayerName').textContent = nextPrayer.name;
    document.getElementById('nextPrayerTime').textContent = formatTime(nextPrayer.time);
    
    // Highlight current prayer card
    document.querySelectorAll('.prayer-card').forEach(card => {
        card.classList.remove('current');
    });
    
    const currentCard = document.querySelector(`[id="${nextPrayer.name.toLowerCase()}-status"]`).closest('.prayer-card');
    currentCard.classList.add('current');
    currentCard.classList.remove('passed');
    
    // Update countdown
    updateCountdown(nextPrayerTime);
}

function updateCountdown(targetTime) {
    if (countdownInterval) {
        clearInterval(countdownInterval);
    }
    
    countdownInterval = setInterval(() => {
        const now = new Date();
        const diff = targetTime - now;
        
        if (diff <= 0) {
            // Prayer time reached
            document.getElementById('countdown').textContent = '00:00:00';
            updateNextPrayer(); // Get next prayer
            return;
        }
        
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        document.getElementById('countdown').textContent = 
            `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }, 1000);
}

function formatTime(timeString) {
    if (!timeString) return '--:--';
    
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    
    return `${displayHour}:${minutes} ${ampm}`;
}

function showStatus(message, type) {
    const statusDiv = document.getElementById('locationStatus');
    statusDiv.textContent = message;
    statusDiv.className = `location-status show ${type}`;
    
    // Auto hide after 5 seconds
    setTimeout(() => {
        statusDiv.classList.remove('show');
    }, 5000);
}

function loadSettings() {
    const savedSettings = localStorage.getItem('prayerSettings');
    if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        document.getElementById('calculationMethod').value = settings.calculationMethod || '1';
        document.getElementById('asrMethod').value = settings.asrMethod || '0';
    }
}

function saveSettings() {
    const settings = {
        calculationMethod: document.getElementById('calculationMethod').value,
        asrMethod: document.getElementById('asrMethod').value
    };
    localStorage.setItem('prayerSettings', JSON.stringify(settings));
}

function startCountdown() {
    // Countdown is handled in updateNextPrayer
    updateNextPrayer();
} 