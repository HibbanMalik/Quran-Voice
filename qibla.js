// Qibla Finder JavaScript
let currentLocation = null;
let qiblaAngle = 0;
let compassActive = false;
let deviceOrientation = null;

// Kaaba coordinates (Mecca)
const KAABA_LAT = 21.4225;
const KAABA_LNG = 39.8262;

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    loadSavedLocation();
    
    // Check if device orientation is supported
    if (window.DeviceOrientationEvent) {
        showStatus('Device orientation supported. Ready to start compass.', 'info');
    } else {
        showStatus('Device orientation not supported. Manual input required.', 'error');
    }
});

function setupEventListeners() {
    // Compass controls
    document.getElementById('startCompass').addEventListener('click', toggleCompass);
    document.getElementById('calibrateCompass').addEventListener('click', calibrateCompass);
    
    // Location controls
    document.getElementById('getCurrentLocation').addEventListener('click', getCurrentLocation);
    
    // Manual location input
    document.getElementById('latitude').addEventListener('input', updateQiblaFromInput);
    document.getElementById('longitude').addEventListener('input', updateQiblaFromInput);
    
    // Device orientation events
    window.addEventListener('deviceorientation', handleDeviceOrientation);
    
    // Permission request for iOS
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        document.getElementById('startCompass').addEventListener('click', requestOrientationPermission);
    }
}

function requestOrientationPermission() {
    DeviceOrientationEvent.requestPermission()
        .then(permissionState => {
            if (permissionState === 'granted') {
                showStatus('Orientation permission granted!', 'success');
            } else {
                showStatus('Orientation permission denied.', 'error');
            }
        })
        .catch(error => {
            showStatus('Error requesting orientation permission.', 'error');
        });
}

function toggleCompass() {
    if (!currentLocation) {
        showStatus('Please set your location first.', 'error');
        return;
    }
    
    if (compassActive) {
        stopCompass();
    } else {
        startCompass();
    }
}

function startCompass() {
    if (!window.DeviceOrientationEvent) {
        showStatus('Device orientation not supported on this device.', 'error');
        return;
    }
    
    compassActive = true;
    document.getElementById('startCompass').textContent = '⏹️ Stop Compass';
    document.getElementById('startCompass').classList.add('active');
    
    showStatus('Compass started. Hold device flat and level.', 'success');
    
    // Calculate qibla angle
    calculateQiblaAngle();
}

function stopCompass() {
    compassActive = false;
    document.getElementById('startCompass').textContent = '🎯 Start Compass';
    document.getElementById('startCompass').classList.remove('active');
    
    showStatus('Compass stopped.', 'info');
}

function calibrateCompass() {
    if (!compassActive) {
        showStatus('Please start the compass first.', 'info');
        return;
    }
    
    showStatus('Calibrating compass... Move device in figure-8 pattern.', 'info');
    
    // Reset any calibration offsets
    deviceOrientation = null;
    
    setTimeout(() => {
        showStatus('Calibration complete!', 'success');
    }, 3000);
}

function handleDeviceOrientation(event) {
    if (!compassActive) return;
    
    deviceOrientation = {
        alpha: event.alpha, // rotation around z-axis (0-360)
        beta: event.beta,   // rotation around x-axis (-180 to 180)
        gamma: event.gamma  // rotation around y-axis (-90 to 90)
    };
    
    updateCompass();
}

function updateCompass() {
    if (!deviceOrientation || !currentLocation) return;
    
    // Get the compass heading (alpha)
    let heading = deviceOrientation.alpha;
    
    // Normalize heading to 0-360
    if (heading === null) {
        heading = 0;
    }
    
    // Convert to degrees and normalize
    heading = (360 - heading) % 360;
    
    // Update compass needle
    const needle = document.getElementById('needle');
    needle.style.transform = `rotate(${heading}deg)`;
    
    // Update current direction display
    const currentDirection = getDirectionFromHeading(heading);
    document.getElementById('currentDirection').textContent = currentDirection;
    
    // Update qibla indicator
    updateQiblaIndicator(heading);
    
    // Update angle display
    const angleToQibla = calculateAngleToQibla(heading);
    document.getElementById('qiblaAngle').textContent = `${Math.round(angleToQibla)}°`;
}

function updateQiblaIndicator(heading) {
    const qiblaIndicator = document.getElementById('qiblaIndicator');
    const angleToQibla = calculateAngleToQibla(heading);
    
    // Rotate qibla indicator
    qiblaIndicator.style.transform = `translate(-50%, -50%) rotate(${angleToQibla}deg)`;
    
    // Update qibla direction display
    const qiblaDirection = getDirectionFromHeading((heading + angleToQibla) % 360);
    document.getElementById('qiblaDirection').textContent = qiblaDirection;
}

function calculateAngleToQibla(heading) {
    const qiblaHeading = (heading + qiblaAngle) % 360;
    let angleDiff = qiblaHeading - heading;
    
    // Normalize angle difference to -180 to 180
    if (angleDiff > 180) {
        angleDiff -= 360;
    } else if (angleDiff < -180) {
        angleDiff += 360;
    }
    
    return angleDiff;
}

function getDirectionFromHeading(heading) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 
                       'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(heading / 22.5) % 16;
    return directions[index];
}

function getCurrentLocation() {
    const locationBtn = document.getElementById('getCurrentLocation');
    locationBtn.disabled = true;
    locationBtn.textContent = '📍 Getting Location...';
    
    if (!navigator.geolocation) {
        showStatus('Geolocation is not supported by your browser', 'error');
        locationBtn.disabled = false;
        locationBtn.textContent = '📍 Use My Location';
        return;
    }
    
    navigator.geolocation.getCurrentPosition(
        function(position) {
            currentLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };
            
            // Update input fields
            document.getElementById('latitude').value = currentLocation.lat.toFixed(6);
            document.getElementById('longitude').value = currentLocation.lng.toFixed(6);
            
            // Save location
            localStorage.setItem('qiblaLocation', JSON.stringify(currentLocation));
            
            // Calculate qibla angle
            calculateQiblaAngle();
            
            showStatus('Location obtained successfully!', 'success');
            locationBtn.disabled = false;
            locationBtn.textContent = '📍 Update Location';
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
            locationBtn.textContent = '📍 Use My Location';
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000
        }
    );
}

function updateQiblaFromInput() {
    const lat = parseFloat(document.getElementById('latitude').value);
    const lng = parseFloat(document.getElementById('longitude').value);
    
    if (!isNaN(lat) && !isNaN(lng)) {
        currentLocation = { lat, lng };
        localStorage.setItem('qiblaLocation', JSON.stringify(currentLocation));
        calculateQiblaAngle();
        showStatus('Location updated!', 'success');
    }
}

function calculateQiblaAngle() {
    if (!currentLocation) return;
    
    // Convert coordinates to radians
    const lat1 = currentLocation.lat * Math.PI / 180;
    const lng1 = currentLocation.lng * Math.PI / 180;
    const lat2 = KAABA_LAT * Math.PI / 180;
    const lng2 = KAABA_LNG * Math.PI / 180;
    
    // Calculate qibla angle using spherical trigonometry
    const y = Math.sin(lng2 - lng1) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(lng2 - lng1);
    
    qiblaAngle = Math.atan2(y, x) * 180 / Math.PI;
    
    // Normalize to 0-360
    qiblaAngle = (qiblaAngle + 360) % 360;
    
    // Update qibla direction display
    const qiblaDirection = getDirectionFromHeading(qiblaAngle);
    document.getElementById('qiblaDirection').textContent = qiblaDirection;
    document.getElementById('qiblaAngle').textContent = `${Math.round(qiblaAngle)}°`;
    
    showStatus(`Qibla direction calculated: ${qiblaDirection} (${Math.round(qiblaAngle)}°)`, 'success');
}

function loadSavedLocation() {
    const savedLocation = localStorage.getItem('qiblaLocation');
    if (savedLocation) {
        currentLocation = JSON.parse(savedLocation);
        document.getElementById('latitude').value = currentLocation.lat.toFixed(6);
        document.getElementById('longitude').value = currentLocation.lng.toFixed(6);
        calculateQiblaAngle();
    }
}

function showStatus(message, type) {
    const statusDiv = document.getElementById('statusMessage');
    statusDiv.textContent = message;
    statusDiv.className = `status-message show ${type}`;
    
    // Auto hide after 5 seconds
    setTimeout(() => {
        statusDiv.classList.remove('show');
    }, 5000);
}

// Utility function to calculate distance between two points
function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
} 