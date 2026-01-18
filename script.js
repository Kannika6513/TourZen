// Global variables
let userData = {};
let companionData = {};
let sosTimeout;
let notificationPermission = false;

// Notification permission request
async function requestNotificationPermission() {
    if ('Notification' in window) {
        const permission = await Notification.requestPermission();
        notificationPermission = permission === 'granted';
        return notificationPermission;
    }
    return false;
}

// Show notification
function showNotification(title, message, icon = '🚨') {
    if (notificationPermission) {
        new Notification(title, {
            body: message,
            icon: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>${icon}</text></svg>`
        });
    } else {
        // Fallback: show browser alert
        alert(`${icon} ${title}\n${message}`);
    }
}

// Local Storage helpers
function saveToStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getFromStorage(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
}

// Page detection and initialization
document.addEventListener('DOMContentLoaded', function() {
    const currentPage = window.location.pathname;
    
    if (currentPage.includes('index.html') || currentPage === '/' || currentPage === '') {
        initLoginPage();
    } else if (currentPage.includes('form.html')) {
        initFormPage();
    } else if (currentPage.includes('dashboard.html')) {
        initDashboard();
    }
});

// LOGIN PAGE FUNCTIONALITY
function initLoginPage() {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    userData = {
        name: formData.get('name'),
        nationality: formData.get('nationality'),
        contact: formData.get('contact')
    };
    
    // Validate form
    if (!userData.name || !userData.nationality || !userData.contact) {
        alert('Please fill in all fields');
        return;
    }
    
    // Show terms and conditions modal
    showTermsAndConditions();
}

function showTermsAndConditions() {
    // Create terms modal HTML and add to page
    const termsHTML = `
        <div id="termsModal" class="modal">
            <div class="modal-content terms-modal-content">
                <div class="modal-header">
                    <h3>📋 Terms and Conditions</h3>
                </div>
                <div class="terms-content">
                    <h4>TourZen Travel Safety Terms of Service</h4>
                    <div class="terms-text">
                        <h5>1. Emergency Services</h5>
                        <p>TourZen provides emergency alert services for travelers. Our SOS feature contacts local authorities and your emergency contacts. This is not a replacement for direct emergency services.</p>
                        
                        <h5>2. Data Privacy</h5>
                        <p>Your personal information, location data, and emergency contacts are stored securely on your device. We do not share this information with third parties without your consent.</p>
                        
                        <h5>3. Location Services</h5>
                        <p>Location sharing features require your permission and can be disabled at any time. Location data is only shared with contacts you specify.</p>
                        
                        <h5>4. Embassy Services</h5>
                        <p>Video calling to embassies is a simulated service for demonstration. In real emergencies, contact your embassy directly using provided numbers.</p>
                        
                        <h5>5. Document Storage</h5>
                        <p>Document storage is for convenience only. Keep original documents secure and accessible.TourZen is not responsible for document loss.</p>
                        
                        <h5>6. Service Availability</h5>
                        <p>Features depend on internet connectivity and local services. TourZen cannot guarantee service availability in all locations.</p>
                        
                        <h5>7. User Responsibility</h5>
                        <p>Users are responsible for keeping emergency contact information updated and understanding local emergency procedures.</p>
                    </div>
                    <div class="terms-actions">
                        <div class="checkbox-container">
                            <input type="checkbox" id="acceptTerms">
                            <label for="acceptTerms">I have read and accept the Terms and Conditions</label>
                        </div>
                        <div class="terms-buttons">
                            <button id="declineTerms" class="btn-secondary">Decline</button>
                            <button id="acceptTermsBtn" class="btn-primary" disabled>Accept & Continue</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', termsHTML);
    
    const termsModal = document.getElementById('termsModal');
    const acceptCheckbox = document.getElementById('acceptTerms');
    const acceptBtn = document.getElementById('acceptTermsBtn');
    const declineBtn = document.getElementById('declineTerms');
    
    // Show modal
    termsModal.classList.remove('hidden');
    
    // Handle checkbox change
    acceptCheckbox.addEventListener('change', (e) => {
        acceptBtn.disabled = !e.target.checked;
    });
    
    // Handle accept
    acceptBtn.addEventListener('click', () => {
        // Save user data
        saveToStorage('TourZen_user', userData);
        
        // Remove modal
        termsModal.remove();
        
        // Navigate to form page
        window.location.href = 'form.html';
    });
    
    // Handle decline
    declineBtn.addEventListener('click', () => {
        // Remove modal
        termsModal.remove();
        
        // Show message
        alert('You must accept the terms and conditions to continue using TourZen.');
    });
}

// COMPANION FORM PAGE FUNCTIONALITY
function initFormPage() {
    const companionForm = document.getElementById('companionForm');
    const addCompanionBtn = document.getElementById('addCompanion');
    const addEmergencyBtn = document.getElementById('addEmergency');
    const backBtn = document.getElementById('backBtn');
    
    // Load user data
    userData = getFromStorage('TourZen_user') || {};
    
    if (!userData.name) {
        window.location.href = 'index.html';
        return;
    }
    
    if (companionForm) {
        companionForm.addEventListener('submit', handleCompanionForm);
    }
    
    if (addCompanionBtn) {
        addCompanionBtn.addEventListener('click', addCompanionField);
    }
    
    if (addEmergencyBtn) {
        addEmergencyBtn.addEventListener('click', addEmergencyField);
    }
    
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            window.location.href = 'index.html';
        });
    }
}

function addCompanionField() {
    const container = document.getElementById('companionsContainer');
    const companionHtml = `
        <div class="companion-item">
            <div class="form-group">
                <label>Companion Name</label>
                <input type="text" name="companion_name[]" placeholder="Full name">
            </div>
            <div class="form-group">
                <label>Relationship</label>
                <select name="companion_relationship[]">
                    <option value="">Select relationship</option>
                    <option value="spouse">Spouse</option>
                    <option value="family">Family Member</option>
                    <option value="friend">Friend</option>
                    <option value="colleague">Colleague</option>
                    <option value="other">Other</option>
                </select>
            </div>
        </div>
    `;
    container.insertAdjacentHTML('beforeend', companionHtml);
}

function addEmergencyField() {
    const container = document.getElementById('emergencyContainer');
    const emergencyHtml = `
        <div class="emergency-item">
            <div class="form-group">
                <label>Emergency Contact Name</label>
                <input type="text" name="emergency_name[]" placeholder="Full name" required>
            </div>
            <div class="form-group">
                <label>Phone Number</label>
                <input type="tel" name="emergency_phone[]" placeholder="+1234567890" required>
            </div>
            <div class="form-group">
                <label>Relationship</label>
                <select name="emergency_relationship[]" required>
                    <option value="">Select relationship</option>
                    <option value="parent">Parent</option>
                    <option value="spouse">Spouse</option>
                    <option value="sibling">Sibling</option>
                    <option value="child">Child</option>
                    <option value="friend">Friend</option>
                    <option value="other">Other</option>
                </select>
            </div>
        </div>
    `;
    container.insertAdjacentHTML('beforeend', emergencyHtml);
}

function handleCompanionForm(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    
    // Process companion data
    const companionNames = formData.getAll('companion_name[]');
    const companionRelationships = formData.getAll('companion_relationship[]');
    const emergencyNames = formData.getAll('emergency_name[]');
    const emergencyPhones = formData.getAll('emergency_phone[]');
    const emergencyRelationships = formData.getAll('emergency_relationship[]');
    
    companionData = {
        companions: companionNames.map((name, index) => ({
            name: name,
            relationship: companionRelationships[index]
        })).filter(companion => companion.name),
        emergencyContacts: emergencyNames.map((name, index) => ({
            name: name,
            phone: emergencyPhones[index],
            relationship: emergencyRelationships[index]
        })).filter(contact => contact.name && contact.phone),
        additionalNotes: formData.get('additionalNotes')
    };
    
    // Validate emergency contacts
    if (companionData.emergencyContacts.length === 0) {
        alert('Please add at least one emergency contact');
        return;
    }
    
    // Save companion data
    saveToStorage('TourZen_companions', companionData);
    
    // Navigate to dashboard
    window.location.href = 'dashboard.html';
}

// DASHBOARD FUNCTIONALITY
function initDashboard() {
    // Load user data
    userData = getFromStorage('TourZen_user') || {};
    companionData = getFromStorage('TourZen_companions') || {};
    
    if (!userData.name) {
        window.location.href = 'index.html';
        return;
    }
    
    // Request notification permission
    requestNotificationPermission();
    
    // Update user name in header
    const userNameElement = document.getElementById('userName');
    if (userNameElement) {
        userNameElement.textContent = userData.name;
    }
    
    // Initialize all dashboard features
    initSOS();
    initWeather();
    initMap();
    initCurrency();
    initFlight();
    initTransport();
    initHelplines();
    initChatbot();
    initVideoCall();
    initTranslator();
    initDocuments();
    initLocationSharing();
    
    // Update location (dummy)
    updateLocation();
}

function updateLocation() {
    const locationElement = document.getElementById('currentLocation');
    if (locationElement) {
        // Simulate getting location
        const locations = ['New York, USA', 'Paris, France', 'Tokyo, Japan', 'London, UK', 'Sydney, Australia'];
        const randomLocation = locations[Math.floor(Math.random() * locations.length)];
        locationElement.textContent = `📍 ${randomLocation}`;
    }
}

// SOS FUNCTIONALITY
function initSOS() {
    const sosButton = document.getElementById('sosButton');
    const sosModal = document.getElementById('sosModal');
    const cancelSOSBtn = document.getElementById('cancelSOS');
    
    if (sosButton) {
        sosButton.addEventListener('click', activateSOS);
    }
    
    if (cancelSOSBtn) {
        cancelSOSBtn.addEventListener('click', cancelSOS);
    }
}

function activateSOS() {
    const sosModal = document.getElementById('sosModal');
    const countdownElement = document.getElementById('sosCountdown');
    
    sosModal.classList.remove('hidden');
    let countdown = 3;
    
    sosTimeout = setInterval(() => {
        countdown--;
        countdownElement.textContent = countdown;
        
        if (countdown <= 0) {
            clearInterval(sosTimeout);
            sendSOSAlert();
        }
    }, 1000);
}

function cancelSOS() {
    clearInterval(sosTimeout);
    const sosModal = document.getElementById('sosModal');
    sosModal.classList.add('hidden');
    
    // Reset countdown
    const countdownElement = document.getElementById('sosCountdown');
    countdownElement.textContent = '3';
}

function sendSOSAlert() {
    const sosModal = document.getElementById('sosModal');
    sosModal.classList.add('hidden');
    
    // Show notification
    showNotification('🚨 SOS Alert Sent!', 'Emergency services and contacts have been notified');
    
    // Simulate alerts to authorities and contacts
    console.log('SOS ALERT SENT TO:');
    console.log('- Local Police: 911');
    console.log('- Embassy:', getEmbassyNumber());
    console.log('- Emergency Contacts:', companionData.emergencyContacts);
    
    // Reset countdown
    const countdownElement = document.getElementById('sosCountdown');
    countdownElement.textContent = '3';
}

// WEATHER FUNCTIONALITY
function initWeather() {
    const updateWeatherBtn = document.getElementById('updateWeather');
    
    if (updateWeatherBtn) {
        updateWeatherBtn.addEventListener('click', updateWeather);
    }
}

function updateWeather() {
    const tempElement = document.getElementById('temp');
    const conditionElement = document.getElementById('condition');
    
    // Simulate weather data
    const temperatures = [18, 22, 25, 28, 31, 15, 12];
    const conditions = ['Sunny', 'Cloudy', 'Rainy', 'Partly Cloudy', 'Clear', 'Windy', 'Stormy'];
    
    const newTemp = temperatures[Math.floor(Math.random() * temperatures.length)];
    const newCondition = conditions[Math.floor(Math.random() * conditions.length)];
    
    tempElement.textContent = `${newTemp}°C`;
    conditionElement.textContent = newCondition;
    
    // Show notification for weather updates
    showNotification('🌤️ Weather Updated', `Current weather: ${newTemp}°C, ${newCondition}`, '🌤️');
}

// MAP FUNCTIONALITY
function initMap() {
    const openMapBtn = document.getElementById('openMap');
    const mapModal = document.getElementById('mapModal');
    const closeMapModalBtn = document.getElementById('closeMapModal');
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    if (openMapBtn) {
        openMapBtn.addEventListener('click', () => {
            mapModal.classList.remove('hidden');
        });
    }
    
    if (closeMapModalBtn) {
        closeMapModalBtn.addEventListener('click', () => {
            mapModal.classList.add('hidden');
        });
    }
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            e.target.classList.add('active');
            
            const filter = e.target.dataset.filter;
            showFilteredPlaces(filter);
        });
    });
}

function showFilteredPlaces(filter) {
    const placesContainer = document.getElementById('filteredPlaces');
    
    const placesData = {
        restaurants: [
            { name: "Giovanni's Italian", type: "Italian Restaurant", rating: "4.5/5", distance: "0.3 miles" },
            { name: "Tokyo Sushi Bar", type: "Japanese Restaurant", rating: "4.7/5", distance: "0.5 miles" },
            { name: "Le Petit Bistro", type: "French Restaurant", rating: "4.3/5", distance: "0.7 miles" }
        ],
        food: [
            { name: "Street Food Market", type: "Food Court", rating: "4.2/5", distance: "0.2 miles" },
            { name: "Burger Junction", type: "Fast Food", rating: "4.1/5", distance: "0.4 miles" },
            { name: "Fresh Smoothie Bar", type: "Healthy Food", rating: "4.6/5", distance: "0.3 miles" }
        ],
        monuments: [
            { name: "Historical Cathedral", type: "Religious Monument", rating: "4.8/5", distance: "1.2 miles" },
            { name: "City Hall", type: "Government Building", rating: "4.0/5", distance: "0.8 miles" },
            { name: "Victory Monument", type: "War Memorial", rating: "4.4/5", distance: "1.5 miles" }
        ],
        events: [
            { name: "Local Art Gallery", type: "Art Exhibition", rating: "4.6/5", distance: "0.6 miles" },
            { name: "Cultural Center", type: "Music Concert", rating: "4.7/5", distance: "1.0 miles" },
            { name: "Theater District", type: "Theater Show", rating: "4.5/5", distance: "1.3 miles" }
        ]
    };
    
    const places = placesData[filter] || [];
    
    placesContainer.innerHTML = places.map(place => `
        <div class="place-item">
            <div class="place-info">
                <h4>${place.name}</h4>
                <p>${place.type} • ${place.distance}</p>
            </div>
            <div class="place-rating">⭐ ${place.rating}</div>
        </div>
    `).join('');
}

// CURRENCY CONVERTER FUNCTIONALITY
function initCurrency() {
    const convertBtn = document.getElementById('convertCurrency');
    
    if (convertBtn) {
        convertBtn.addEventListener('click', convertCurrency);
    }
}

function convertCurrency() {
    const amount = parseFloat(document.getElementById('amount').value);
    const fromCurrency = document.getElementById('fromCurrency').value;
    const toCurrency = document.getElementById('toCurrency').value;
    const resultContainer = document.getElementById('conversionResult');
    
    if (!amount || amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }
    
    // Dummy exchange rates
    const exchangeRates = {
        'USD': { 'EUR': 0.85, 'GBP': 0.73, 'JPY': 110.0, 'CAD': 1.25 },
        'EUR': { 'USD': 1.18, 'GBP': 0.86, 'JPY': 129.5, 'CAD': 1.47 },
        'GBP': { 'USD': 1.37, 'EUR': 1.16, 'JPY': 150.8, 'CAD': 1.71 },
        'JPY': { 'USD': 0.009, 'EUR': 0.008, 'GBP': 0.007, 'CAD': 0.011 },
        'CAD': { 'USD': 0.80, 'EUR': 0.68, 'GBP': 0.58, 'JPY': 88.0 }
    };
    
    if (fromCurrency === toCurrency) {
        resultContainer.innerHTML = `${amount.toFixed(2)} ${fromCurrency} = ${amount.toFixed(2)} ${toCurrency}`;
    } else {
        const rate = exchangeRates[fromCurrency][toCurrency];
        const convertedAmount = amount * rate;
        resultContainer.innerHTML = `${amount.toFixed(2)} ${fromCurrency} = ${convertedAmount.toFixed(2)} ${toCurrency}`;
    }
    
    resultContainer.classList.remove('hidden');
}

// FLIGHT INFO FUNCTIONALITY
function initFlight() {
    const checkFlightBtn = document.getElementById('checkFlight');
    
    if (checkFlightBtn) {
        checkFlightBtn.addEventListener('click', checkFlightStatus);
    }
}

function checkFlightStatus() {
    const flightNumber = document.getElementById('flightNumber').value.trim();
    const resultContainer = document.getElementById('flightResult');
    
    if (!flightNumber) {
        alert('Please enter a flight number');
        return;
    }
    
    // Simulate flight status
    const statuses = [
        { status: 'On Time', className: 'on-time', message: 'Flight is on schedule' },
        { status: 'Delayed', className: 'delayed', message: 'Flight delayed by 45 minutes' },
        { status: 'On Time', className: 'on-time', message: 'Boarding in 30 minutes' },
        { status: 'Delayed', className: 'delayed', message: 'Flight delayed by 1 hour' }
    ];
    
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
    
    resultContainer.innerHTML = `
        <strong>Flight ${flightNumber.toUpperCase()}</strong><br>
        Status: ${randomStatus.status}<br>
        ${randomStatus.message}
    `;
    
    resultContainer.className = `flight-result ${randomStatus.className}`;
    resultContainer.classList.remove('hidden');
    
    // Send notification if delayed
    if (randomStatus.className === 'delayed') {
        showNotification('✈️ Flight Update', `Flight ${flightNumber.toUpperCase()} is delayed`, '✈️');
    }
}

// TRANSPORT FUNCTIONALITY
function initTransport() {
    const getTransportBtn = document.getElementById('getTransport');
    
    if (getTransportBtn) {
        getTransportBtn.addEventListener('click', getTransportOptions);
    }
}

function getTransportOptions() {
    const destination = document.getElementById('destination').value.trim();
    const district = document.getElementById('district').value.trim();
    const state = document.getElementById('state').value.trim();
    const resultContainer = document.getElementById('transportResult');
    
    // Validate location inputs
    if (!destination) {
        alert('Please enter a destination');
        return;
    }
    
    // Generate enhanced transport options with location-based pricing
    const baseLocation = destination + (district ? `, ${district}` : '') + (state ? `, ${state}` : '');
    
    // Simulate distance-based pricing
    const distance = Math.floor(Math.random() * 20) + 1; // 1-20 km
    const duration = Math.floor(distance * 3) + Math.floor(Math.random() * 15); // Travel time in minutes
    
    const transportOptions = [
        { 
            name: 'Taxi',
            icon: '🚕',
            price: (distance * 2.5 + 5).toFixed(2),
            per: 'total',
            duration: `${duration} min`,
            route: baseLocation
        },
        { 
            name: 'Uber/Lyft',
            icon: '🚗',
            price: (distance * 2.2 + 3.5).toFixed(2),
            per: 'total',
            duration: `${duration - 2} min`,
            route: baseLocation
        },
        { 
            name: 'Metro/Subway',
            icon: '🚇',
            price: (2.50 + (distance > 10 ? 1.5 : 0)).toFixed(2),
            per: 'total',
            duration: `${Math.floor(duration * 0.8)} min`,
            route: `Via public transport to ${baseLocation}`
        },
        { 
            name: 'Bus',
            icon: '🚌',
            price: (1.75 + (distance > 15 ? 1 : 0)).toFixed(2),
            per: 'total',
            duration: `${Math.floor(duration * 1.2)} min`,
            route: `Bus route to ${baseLocation}`
        },
        { 
            name: 'Bike Share',
            icon: '🚲',
            price: (Math.min(distance * 0.3, 8)).toFixed(2),
            per: 'total',
            duration: `${Math.floor(duration * 2.5)} min`,
            route: `Bike path to ${baseLocation}`
        }
    ];
    
    resultContainer.innerHTML = transportOptions.map(option => `
        <div class="transport-option">
            <div class="transport-details">
                <div class="transport-name">${option.icon} ${option.name}</div>
                <div class="transport-route">${option.route}</div>
                <div class="transport-duration">⏱️ ${option.duration} • 📏 ${distance} km</div>
            </div>
            <div class="transport-price">
                <div class="price-amount">$${option.price}</div>
                <div class="price-per">${option.per}</div>
            </div>
        </div>
    `).join('');
    
    resultContainer.classList.remove('hidden');
}

// HELPLINES FUNCTIONALITY
function initHelplines() {
    const openHelplinesBtn = document.getElementById('openHelplines');
    const helplineModal = document.getElementById('helplineModal');
    const closeHelplineModalBtn = document.getElementById('closeHelplineModal');
    const callBtns = document.querySelectorAll('.call-btn');
    
    if (openHelplinesBtn) {
        openHelplinesBtn.addEventListener('click', () => {
            updateEmbassyNumber();
            helplineModal.classList.remove('hidden');
        });
    }
    
    if (closeHelplineModalBtn) {
        closeHelplineModalBtn.addEventListener('click', () => {
            helplineModal.classList.add('hidden');
        });
    }
    
    // Add event listeners to call buttons
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('call-btn')) {
            const helplineItem = e.target.closest('.helpline-item');
            const serviceName = helplineItem.querySelector('strong').textContent;
            const number = helplineItem.querySelector('p').textContent;
            
            showNotification('📞 Calling...', `Connecting to ${serviceName}: ${number}`, '📞');
        }
    });
}

function getEmbassyNumber() {
    const embassyNumbers = {
        'US': '+1-555-US-EMBASSY',
        'UK': '+44-555-UK-EMBASSY',
        'CA': '+1-555-CA-EMBASSY',
        'AU': '+61-555-AU-EMBASSY',
        'DE': '+49-555-DE-EMBASSY',
        'FR': '+33-555-FR-EMBASSY',
        'JP': '+81-555-JP-EMBASSY',
        'IN': '+91-555-IN-EMBASSY',
        'BR': '+55-555-BR-EMBASSY',
        'MX': '+52-555-MX-EMBASSY'
    };
    
    return embassyNumbers[userData.nationality] || '+1-555-EMBASSY';
}

function updateEmbassyNumber() {
    const embassyNumberElement = document.getElementById('embassyNumber');
    if (embassyNumberElement) {
        embassyNumberElement.textContent = getEmbassyNumber();
    }
}

// CHATBOT FUNCTIONALITY
function initChatbot() {
    const chatbotBtn = document.getElementById('chatbotButton');
    const chatModal = document.getElementById('chatModal');
    const closeChatModalBtn = document.getElementById('closeChatModal');
    const chatInput = document.getElementById('chatInput');
    const sendChatBtn = document.getElementById('sendChat');
    const quickQuestionBtns = document.querySelectorAll('.quick-question');
    
    if (chatbotBtn) {
        chatbotBtn.addEventListener('click', () => {
            chatModal.classList.remove('hidden');
        });
    }
    
    if (closeChatModalBtn) {
        closeChatModalBtn.addEventListener('click', () => {
            chatModal.classList.add('hidden');
        });
    }
    
    if (sendChatBtn) {
        sendChatBtn.addEventListener('click', sendChatMessage);
    }
    
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendChatMessage();
            }
        });
    }
    
    quickQuestionBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const question = e.target.dataset.question;
            handleQuickQuestion(question);
        });
    });
}

function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();
    
    if (!message) return;
    
    addChatMessage(message, 'user');
    chatInput.value = '';
    
    // Simulate bot response
    setTimeout(() => {
        const response = getBotResponse(message);
        addChatMessage(response, 'bot');
    }, 1000);
}

function addChatMessage(message, sender) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${sender}-message`;
    messageDiv.innerHTML = `<p>${message}</p>`;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function handleQuickQuestion(question) {
    const responses = {
        'sos': 'The SOS feature sends emergency alerts to local authorities and your saved emergency contacts with a 3-second countdown. Use it only in real emergencies.',
        'embassy': `Based on your nationality (${userData.nationality}), your embassy contact is: ${getEmbassyNumber()}. You can find it in the helplines section.`,
        'converter': 'The currency converter uses real-time exchange rates. Enter an amount, select currencies, and click convert for instant results.'
    };
    
    const response = responses[question] || 'I can help you with SOS alerts, embassy information, or currency conversion.';
    addChatMessage(response, 'bot');
}

function getBotResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('sos') || lowerMessage.includes('emergency')) {
        return 'The SOS button is for emergencies only. It alerts police, embassy, and your emergency contacts after a 3-second countdown.';
    } else if (lowerMessage.includes('weather')) {
        return 'Check the weather widget on your dashboard and click "Update" to get the latest weather information.';
    } else if (lowerMessage.includes('map') || lowerMessage.includes('places')) {
        return 'Use the map section to find nearby restaurants, food, monuments, and cultural events with filters.';
    } else if (lowerMessage.includes('currency') || lowerMessage.includes('money')) {
        return 'The currency converter helps you convert between different currencies using current exchange rates.';
    } else if (lowerMessage.includes('flight')) {
        return 'Enter your flight number in the flight status section to check if your flight is on time or delayed.';
    } else if (lowerMessage.includes('transport')) {
        return 'The transport section shows verified options like taxi, metro, and bus with price comparisons.';
    } else if (lowerMessage.includes('helpline') || lowerMessage.includes('emergency number')) {
        return 'Access emergency helplines for police, ambulance, fire department, and your embassy in the helplines section.';
    } else {
        return 'I can help you with SOS alerts, weather updates, finding places, currency conversion, flight status, transport options, and emergency helplines. What would you like to know?';
    }
}

// Modal close functionality for clicking outside
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.add('hidden');
        
        // Special handling for SOS modal
        if (e.target.id === 'sosModal') {
            cancelSOS();
        }
    }
});

// VIDEO CALL FUNCTIONALITY
function initVideoCall() {
    const startVideoCallBtn = document.getElementById('startVideoCall');
    const videoCallModal = document.getElementById('videoCallModal');
    const closeVideoModalBtn = document.getElementById('closeVideoModal');
    const toggleVideoBtn = document.getElementById('toggleVideo');
    const toggleAudioBtn = document.getElementById('toggleAudio');
    const endCallBtn = document.getElementById('endCall');
    
    let localStream = null;
    let isVideoEnabled = true;
    let isAudioEnabled = true;
    
    if (startVideoCallBtn) {
        startVideoCallBtn.addEventListener('click', startVideoCall);
    }
    
    if (closeVideoModalBtn || endCallBtn) {
        const closeButtons = [closeVideoModalBtn, endCallBtn].filter(btn => btn);
        closeButtons.forEach(btn => {
            btn.addEventListener('click', endVideoCall);
        });
    }
    
    if (toggleVideoBtn) {
        toggleVideoBtn.addEventListener('click', toggleVideo);
    }
    
    if (toggleAudioBtn) {
        toggleAudioBtn.addEventListener('click', toggleAudio);
    }
    
    async function startVideoCall() {
        const statusElement = document.getElementById('videoCallStatus');
        
        try {
            // Request camera and microphone access
            localStream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            });
            
            const localVideo = document.getElementById('localVideo');
            if (localVideo) {
                localVideo.srcObject = localStream;
            }
            
            videoCallModal.classList.remove('hidden');
            
            if (statusElement) {
                statusElement.innerHTML = '<p>✅ Video call connected to embassy!</p>';
                statusElement.classList.remove('hidden');
            }
            
            // Simulate embassy representative connection
            setTimeout(() => {
                const embassyInfo = document.querySelector('.embassy-info p');
                if (embassyInfo) {
                    embassyInfo.textContent = 'Connected to embassy representative - How can we assist you?';
                }
            }, 2000);
            
            showNotification('📹 Video Call Started', 'Connected to embassy representative', '📹');
            
        } catch (error) {
            alert('Unable to access camera/microphone. Please check your permissions.');
            console.error('Error accessing media devices:', error);
        }
    }
    
    function endVideoCall() {
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
            localStream = null;
        }
        
        videoCallModal.classList.add('hidden');
        
        const statusElement = document.getElementById('videoCallStatus');
        if (statusElement) {
            statusElement.classList.add('hidden');
        }
        
        showNotification('📹 Call Ended', 'Video call with embassy ended', '📹');
    }
    
    function toggleVideo() {
        if (localStream) {
            const videoTrack = localStream.getVideoTracks()[0];
            isVideoEnabled = !isVideoEnabled;
            videoTrack.enabled = isVideoEnabled;
            toggleVideoBtn.textContent = isVideoEnabled ? '📹' : '📹❌';
        }
    }
    
    function toggleAudio() {
        if (localStream) {
            const audioTrack = localStream.getAudioTracks()[0];
            isAudioEnabled = !isAudioEnabled;
            audioTrack.enabled = isAudioEnabled;
            toggleAudioBtn.textContent = isAudioEnabled ? '🎤' : '🎤❌';
        }
    }
}

// LANGUAGE TRANSLATOR FUNCTIONALITY
function initTranslator() {
    const translateBtn = document.getElementById('translateBtn');
    
    if (translateBtn) {
        translateBtn.addEventListener('click', translateText);
    }
}

function translateText() {
    const textToTranslate = document.getElementById('translateText').value.trim();
    const fromLang = document.getElementById('fromLanguage').value;
    const toLang = document.getElementById('toLanguage').value;
    const resultContainer = document.getElementById('translationResult');
    
    if (!textToTranslate) {
        alert('Please enter text to translate');
        return;
    }
    
    // Simulate translation with dummy translations
    const translations = {
        'en-es': {
            'hello': 'hola',
            'help': 'ayuda',
            'emergency': 'emergencia',
            'police': 'policía',
            'hospital': 'hospital',
            'where is': 'dónde está',
            'how much': 'cuánto cuesta',
            'thank you': 'gracias'
        },
        'en-fr': {
            'hello': 'bonjour',
            'help': 'aide',
            'emergency': 'urgence',
            'police': 'police',
            'hospital': 'hôpital',
            'where is': 'où est',
            'how much': 'combien',
            'thank you': 'merci'
        },
        'en-de': {
            'hello': 'hallo',
            'help': 'hilfe',
            'emergency': 'notfall',
            'police': 'polizei',
            'hospital': 'krankenhaus',
            'where is': 'wo ist',
            'how much': 'wie viel',
            'thank you': 'danke'
        }
    };
    
    // Simple translation lookup
    const langPair = `${fromLang}-${toLang}`;
    const lowerText = textToTranslate.toLowerCase();
    let translatedText = textToTranslate;
    
    if (translations[langPair]) {
        Object.keys(translations[langPair]).forEach(key => {
            if (lowerText.includes(key)) {
                translatedText = translatedText.replace(new RegExp(key, 'gi'), translations[langPair][key]);
            }
        });
    }
    
    // If no specific translation found, simulate a generic translation
    if (translatedText === textToTranslate && toLang !== fromLang) {
        translatedText = `[Translated to ${toLang.toUpperCase()}]: ${textToTranslate}`;
    }
    
    resultContainer.innerHTML = `
        <h4>Translation Result:</h4>
        <p><strong>Original (${fromLang.toUpperCase()}):</strong> ${textToTranslate}</p>
        <p><strong>Translated (${toLang.toUpperCase()}):</strong> ${translatedText}</p>
    `;
    
    resultContainer.classList.remove('hidden');
    
    showNotification('🌐 Translation Complete', `Text translated to ${toLang.toUpperCase()}`, '🌐');
}

// DOCUMENTS FUNCTIONALITY
let storedDocuments = [];

function initDocuments() {
    const uploadDocsBtn = document.getElementById('uploadDocs');
    const viewDocsBtn = document.getElementById('viewDocs');
    const docUpload = document.getElementById('docUpload');
    const documentsModal = document.getElementById('documentsModal');
    const closeDocumentsModalBtn = document.getElementById('closeDocumentsModal');
    
    // Load stored documents from localStorage
    storedDocuments = getFromStorage('TourZen_documents') || [];
    
    if (uploadDocsBtn) {
        uploadDocsBtn.addEventListener('click', () => {
            documentsModal.classList.remove('hidden');
        });
    }
    
    if (viewDocsBtn) {
        viewDocsBtn.addEventListener('click', () => {
            documentsModal.classList.remove('hidden');
            displayStoredDocuments();
        });
    }
    
    if (closeDocumentsModalBtn) {
        closeDocumentsModalBtn.addEventListener('click', () => {
            documentsModal.classList.add('hidden');
        });
    }
    
    if (docUpload) {
        docUpload.addEventListener('change', handleDocumentUpload);
    }
}

function handleDocumentUpload(event) {
    const files = event.target.files;
    
    if (files.length === 0) return;
    
    Array.from(files).forEach(file => {
        // Simulate document storage (in real app, would upload to secure server)
        const document = {
            id: Date.now() + Math.random(),
            name: file.name,
            size: (file.size / 1024).toFixed(2) + ' KB',
            type: file.type,
            uploadDate: new Date().toLocaleDateString()
        };
        
        storedDocuments.push(document);
    });
    
    // Save to localStorage
    saveToStorage('TourZen_documents', storedDocuments);
    
    showNotification('📄 Documents Uploaded', `${files.length} document(s) stored securely`, '📄');
    
    // Refresh the displayed list
    displayStoredDocuments();
    
    // Clear the input
    event.target.value = '';
}

function displayStoredDocuments() {
    const documentsGrid = document.getElementById('storedDocsList');
    
    if (storedDocuments.length === 0) {
        documentsGrid.innerHTML = '<p style="text-align: center; color: #666;">No documents stored yet. Upload some important documents to get started.</p>';
        return;
    }
    
    documentsGrid.innerHTML = storedDocuments.map(doc => `
        <div class="document-item">
            <span class="document-icon">${getDocumentIcon(doc.type)}</span>
            <div class="document-name">${doc.name}</div>
            <div class="document-size">${doc.size}</div>
            <div class="document-date">${doc.uploadDate}</div>
            <button onclick="removeDocument('${doc.id}')" class="btn-small" style="margin-top: 10px;">Remove</button>
        </div>
    `).join('');
}

function getDocumentIcon(type) {
    if (type.includes('pdf')) return '📄';
    if (type.includes('image')) return '🖼️';
    if (type.includes('doc')) return '📝';
    return '📎';
}

function removeDocument(docId) {
    storedDocuments = storedDocuments.filter(doc => doc.id != docId);
    saveToStorage('TourZen_documents', storedDocuments);
    displayStoredDocuments();
    showNotification('🗑️ Document Removed', 'Document removed from storage', '🗑️');
}

// LOCATION SHARING FUNCTIONALITY
let locationSharing = false;
let watchId = null;

function initLocationSharing() {
    const shareLocationBtn = document.getElementById('shareLocation');
    const stopSharingBtn = document.getElementById('stopSharing');
    
    if (shareLocationBtn) {
        shareLocationBtn.addEventListener('click', startLocationSharing);
    }
    
    if (stopSharingBtn) {
        stopSharingBtn.addEventListener('click', stopLocationSharing);
    }
}

function startLocationSharing() {
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by this browser');
        return;
    }
    
    const statusElement = document.getElementById('locationStatus');
    const shareBtn = document.getElementById('shareLocation');
    const stopBtn = document.getElementById('stopSharing');
    
    locationSharing = true;
    
    watchId = navigator.geolocation.watchPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            
            statusElement.innerHTML = `
                <p>📍 Location sharing active</p>
                <p>Coordinates: ${lat.toFixed(6)}, ${lon.toFixed(6)}</p>
                <p>Shared with ${companionData.emergencyContacts?.length || 0} emergency contacts</p>
            `;
            statusElement.className = 'location-status active';
            statusElement.classList.remove('hidden');
            
            shareBtn.classList.add('hidden');
            stopBtn.classList.remove('hidden');
            
            console.log('Location shared:', { lat, lon, contacts: companionData.emergencyContacts });
        },
        (error) => {
            console.error('Error getting location:', error);
            alert('Unable to get your location. Please check your permissions.');
            stopLocationSharing();
        },
        {
            enableHighAccuracy: true,
            maximumAge: 30000,
            timeout: 27000
        }
    );
    
    showNotification('📍 Location Sharing Started', 'Your location is being shared with emergency contacts', '📍');
}

function stopLocationSharing() {
    if (watchId) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
    }
    
    locationSharing = false;
    
    const statusElement = document.getElementById('locationStatus');
    const shareBtn = document.getElementById('shareLocation');
    const stopBtn = document.getElementById('stopSharing');
    
    statusElement.innerHTML = '<p>❌ Location sharing stopped</p>';
    statusElement.className = 'location-status inactive';
    
    shareBtn.classList.remove('hidden');
    stopBtn.classList.add('hidden');
    
    showNotification('📍 Location Sharing Stopped', 'Location sharing has been disabled', '📍');
}

// Page visibility handling for notifications
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('App is in background - notifications will be shown');
    } else {
        console.log('App is in foreground');
    }
});