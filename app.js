// Mock Data for Ride Comparison
const RIDE_OPTIONS = [
    {
        id: 'uber',
        name: 'Uber Go',
        provider: 'Uber',
        price: 345,
        originalPrice: 345,
        eta: '4 min',
        type: 'economy',
        badge: 'Fastest',
        surge: false
    },
    {
        id: 'ola',
        name: 'Ola Mini',
        provider: 'Ola',
        price: 320,
        originalPrice: 350,
        eta: '6 min',
        type: 'economy',
        badge: 'Cheapest',
        surge: false
    },
    {
        id: 'rapido',
        name: 'Rapido Auto',
        provider: 'Rapido',
        price: 180,
        originalPrice: 180,
        eta: '3 min',
        type: 'auto',
        badge: null,
        surge: true
    },
    {
        id: 'indrive',
        name: 'inDrive AC',
        provider: 'inDrive',
        price: 290,
        originalPrice: 290,
        eta: '8 min',
        type: 'economy',
        badge: null,
        surge: false
    }
];

class RideXApp {
    constructor() {
        this.currentView = 'splash-screen';
        this.map = null;
        this.compareMap = null;
        this.init();
    }

    init() {
        // Simulate loading
        setTimeout(() => {
            // Check if user is "logged in" (mock)
            const isGuest = localStorage.getItem('ridex_guest');
            if (isGuest) {
                this.navigate('home-screen');
                this.initMap('map');
                document.getElementById('bottom-nav').classList.remove('hidden');
            } else {
                this.navigate('auth-screen');
            }
        }, 2200);

        // Setup filter pills
        document.querySelectorAll('.pill').forEach(pill => {
            pill.addEventListener('click', (e) => {
                document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
                e.target.classList.add('active');
                const filter = e.target.innerText.toLowerCase();
                this.renderRides(filter);
            });
        });
    }

    navigate(viewId) {
        document.getElementById(this.currentView).classList.remove('active');
        
        setTimeout(() => {
            document.getElementById(this.currentView).classList.add('hidden');
            const nextView = document.getElementById(viewId);
            nextView.classList.remove('hidden');
            
            // Trigger reflow
            void nextView.offsetWidth;
            
            nextView.classList.add('active');
            this.currentView = viewId;

            // Handle specific view logic
            if (viewId === 'home-screen' && !this.map) {
                this.initMap('map');
            } else if (viewId === 'home-screen' && this.map) {
                this.map.invalidateSize();
            }

            if (viewId === 'compare-screen') {
                if (!this.compareMap) {
                    this.initMap('map-compare');
                } else {
                    this.compareMap.invalidateSize();
                }
                this.renderRides('all');
            }
        }, 300); // Wait for fade out
    }

    skipAuth() {
        localStorage.setItem('ridex_guest', 'true');
        this.navigate('home-screen');
        document.getElementById('bottom-nav').classList.remove('hidden');
    }

    requestOTP() {
        const phone = document.getElementById('phone-input').value;
        if (phone.length < 10) {
            alert("Please enter a valid phone number");
            return;
        }
        // Mock OTP Flow
        const btn = document.querySelector('.auth-card .primary-btn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Sending OTP...';
        
        setTimeout(() => {
            btn.innerHTML = originalText;
            this.skipAuth(); // Proceed to home for mock
        }, 1500);
    }

    initMap(containerId) {
        // Initialize Leaflet Map using dark theme tiles
        const mapElement = document.getElementById(containerId);
        if(!mapElement) return;

        const mapInstance = L.map(containerId, {
            zoomControl: false,
            attributionControl: false
        }).setView([28.6139, 77.2090], 13); // Default New Delhi

        // Using CartoDB Dark Matter tiles for a premium dark look
        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            subdomains: 'abcd',
            maxZoom: 19
        }).addTo(mapInstance);

        // Add dummy marker for current location
        const icon = L.divIcon({
            className: 'custom-div-icon',
            html: `<div style="background-color: #4A8C8C; width: 16px; height: 16px; border-radius: 50%; border: 3px solid #111315; box-shadow: 0 0 10px rgba(74, 140, 140, 0.8);"></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        });

        L.marker([28.6139, 77.2090], {icon: icon}).addTo(mapInstance);

        if (containerId === 'map') {
            this.map = mapInstance;
        } else {
            this.compareMap = mapInstance;
            // Draw a mock route for comparison screen
            const latlngs = [
                [28.6139, 77.2090],
                [28.5562, 77.1000] // IGI Airport
            ];
            const polyline = L.polyline(latlngs, {color: '#F5F5F0', weight: 4, opacity: 0.8, dashArray: '8, 8'}).addTo(mapInstance);
            mapInstance.fitBounds(polyline.getBounds(), {padding: [50, 50]});
        }
    }

    showComparison() {
        this.navigate('compare-screen');
        document.getElementById('bottom-nav').classList.add('hidden'); // Hide bottom nav
    }

    renderRides(filter) {
        const container = document.getElementById('rides-container');
        container.innerHTML = ''; // Clear

        let rides = [...RIDE_OPTIONS];

        if (filter === 'cheapest') {
            rides.sort((a, b) => a.price - b.price);
        } else if (filter === 'fastest') {
            rides.sort((a, b) => parseInt(a.eta) - parseInt(b.eta));
        }

        rides.forEach((ride, index) => {
            // Stagger animation
            setTimeout(() => {
                const badgeHtml = ride.badge ? `<span class="badge ${ride.badge.toLowerCase()}">${ride.badge}</span>` : '';
                const surgeHtml = ride.surge ? `<div class="surge-indicator"><i class="ri-arrow-up-line"></i> High demand</div>` : '';
                
                // Map provider to specific initial
                const initial = ride.provider.charAt(0);
                
                const card = document.createElement('div');
                card.className = 'ride-card';
                card.onclick = () => this.openRideDetails(ride);
                card.innerHTML = `
                    <div class="provider-logo">${initial}</div>
                    <div class="ride-info">
                        <div class="ride-name">
                            ${ride.name}
                            ${badgeHtml}
                        </div>
                        <div class="ride-meta">
                            <span><i class="ri-time-line"></i> ${ride.eta}</span>
                            <span><i class="ri-user-line"></i> 4</span>
                        </div>
                    </div>
                    <div class="ride-price">
                        <div class="price-val">₹${ride.price}</div>
                        ${surgeHtml}
                    </div>
                `;
                
                // Entrance animation
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                container.appendChild(card);
                
                // Trigger reflow
                void card.offsetWidth;
                card.style.transition = 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.1)';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    openRideDetails(ride) {
        const overlay = document.getElementById('ride-modal-overlay');
        const modal = document.getElementById('ride-modal');
        const content = document.getElementById('modal-content');

        content.innerHTML = `
            <div class="modal-header">
                <div class="provider-logo" style="width: 56px; height: 56px; font-size: 1.5rem;">${ride.provider.charAt(0)}</div>
                <div>
                    <h2>${ride.name}</h2>
                    <p style="color: var(--text-secondary);">${ride.eta} away</p>
                </div>
            </div>
            
            <div class="modal-price-details">
                <div class="price-row">
                    <span>Base Fare</span>
                    <span>₹${Math.round(ride.price * 0.8)}</span>
                </div>
                <div class="price-row">
                    <span>Taxes & Fees</span>
                    <span>₹${Math.round(ride.price * 0.2)}</span>
                </div>
                ${ride.surge ? `
                <div class="price-row" style="color: var(--badge-surge)">
                    <span>Surge Pricing</span>
                    <span>+₹40</span>
                </div>
                ` : ''}
                <div class="price-row total">
                    <span>Total Estimated</span>
                    <span>₹${ride.price}</span>
                </div>
            </div>

            <button class="primary-btn" onclick="app.deepLink('${ride.provider.toLowerCase()}')">
                Open ${ride.provider} App
            </button>
        `;

        overlay.classList.remove('hidden');
        modal.classList.remove('hidden');
        
        // Small delay for CSS transition
        setTimeout(() => {
            overlay.classList.add('active');
            modal.classList.add('active');
        }, 10);
    }

    closeModal() {
        const overlay = document.getElementById('ride-modal-overlay');
        const modal = document.getElementById('ride-modal');

        overlay.classList.remove('active');
        modal.classList.remove('active');

        setTimeout(() => {
            overlay.classList.add('hidden');
            modal.classList.add('hidden');
        }, 400); // Matches CSS transition duration
    }

    deepLink(provider) {
        // Mock deep linking
        const btn = document.querySelector('#modal-content .primary-btn');
        btn.innerHTML = `<i class="ri-loader-4-line ri-spin"></i> Redirecting...`;
        
        setTimeout(() => {
            alert(`In a real app, this would deep link to the ${provider} app with pre-filled coordinates using their respective URL schemes (e.g., uber://?client_id=YOUR_CLIENT_ID&action=setPickup&pickup=my_location&dropoff[latitude]=28.5562&dropoff[longitude]=77.1000).`);
            btn.innerHTML = `Open ${provider} App`;
        }, 800);
    }
}

// Initialize App
const app = new RideXApp();
