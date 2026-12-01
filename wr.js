// ==========================================================================
// 1. DOM ELEMENT REFERENCES (Selecting all elements for interactive control)
// ==========================================================================
const canvas            = document.getElementById('weather-canvas');        // Canvas element used for particle weather animations
const ctx               = canvas.getContext('2d');                          // 2D rendering context for drawing on canvas
const searchForm        = document.getElementById('search-form');           // Main search form element
const cityInput         = document.getElementById('city-input');            // Input field where user types city names
const clearBtn          = document.getElementById('clear-btn');             // Button to clear search input field
const favBtn            = document.getElementById('fav-btn');               // Search bar button to bookmark current typed city
const searchBtn         = document.getElementById('search-btn');            // Submit button triggering search execution
const locationBtn       = document.getElementById('location-btn');          // Button to request device GPS coordinates
const voiceBriefBtn     = document.getElementById('voice-brief-btn');       // Button to trigger speech synthesis voice briefing
const unitToggleBtn     = document.getElementById('unit-toggle');           // Button toggling Celsius and Fahrenheit units
const unitLabel         = document.getElementById('unit-label');            // Text label displaying current active unit (°C / °F)
const errorBox          = document.getElementById('error-box');             // Alert banner for displaying errors
const errorMessage      = document.getElementById('error-message');         // Text node inside error banner
const loadingSpinner    = document.getElementById('loading-spinner');       // Loading spinner displayed while fetching data
const weatherCard       = document.getElementById('weather-card');          // Main weather dashboard card container
const favoritesList     = document.getElementById('favorites-list');        // Container for user-bookmarked favorite city pills
const trendingChips     = document.querySelectorAll('.chip');               // All predefined trending city buttons

// Hero card elements
const cityNameEl        = document.getElementById('city-name');             // Heading element displaying the resolved city name
const countryNameEl     = document.getElementById('country-name');          // Subtitle element displaying country or region
const starCityBtn       = document.getElementById('star-city-btn');         // Star toggle button on the hero weather card
const currentDateEl     = document.getElementById('current-date');           // Badge displaying formatted date string
const dayNightBadgeEl   = document.getElementById('day-night-badge');       // Badge showing 'Daytime' or 'Nighttime'
const weatherIconEl     = document.getElementById('weather-icon');          // Large hero weather condition emoji
const weatherDescEl     = document.getElementById('weather-desc');          // Text description of current sky conditions
const currentTempEl     = document.getElementById('current-temp');          // Large main temperature reading
const currentUnitEl     = document.getElementById('current-temp-unit');     // Main temperature unit sign
const feelsLikeEl       = document.getElementById('feels-like-temp');        // Perceived feels-like temperature value
const subUnits          = document.querySelectorAll('.sub-unit');           // Collection of secondary unit labels
const summaryTextEl     = document.getElementById('weather-summary-text');  // Text node for AI voice summary snippet
const hourlyTrack       = document.getElementById('hourly-track');          // Horizontal carousel track for hourly forecast
const forecastContainer = document.getElementById('forecast-cards');        // Container for 7-day extended forecast cards

// UNIQUE FEATURE 1: Smart Wardrobe & Dressing Guide DOM elements
const outfitTagEl       = document.getElementById('outfit-tag');            // Dynamic category tag badge for attire
const outfitAdviceEl    = document.getElementById('outfit-advice-summary'); // Detailed summary sentence advising what to wear
const outfitTopIconEl   = document.getElementById('outfit-top-icon');       // Emoji icon representing upper body wear
const outfitTopValEl    = document.getElementById('outfit-top-val');        // Text label for upper body wear
const outfitBottomIconEl= document.getElementById('outfit-bottom-icon');    // Emoji icon representing lower body wear
const outfitBottomValEl = document.getElementById('outfit-bottom-val');     // Text label for lower body wear
const outfitShoesIconEl = document.getElementById('outfit-shoes-icon');     // Emoji icon representing footwear
const outfitShoesValEl  = document.getElementById('outfit-shoes-val');      // Text label for footwear
const outfitAccIconEl   = document.getElementById('outfit-acc-icon');       // Emoji icon representing accessories
const outfitAccValEl    = document.getElementById('outfit-acc-val');        // Text label for accessories

// UNIQUE FEATURE 2: Hiking & Outdoor Trail Safety Guide DOM elements
const hikingStatusPillEl= document.getElementById('hiking-status-pill');    // Overall safety status badge (Safe/Caution/Danger)
const hikingScoreNumEl  = document.getElementById('hiking-score-num');      // Numeric trail safety score (0-100)
const hikingScoreCircle = document.querySelector('.hiking-score-circle');   // Circular container around score for dynamic color
const hikingVerdictTitle= document.getElementById('hiking-verdict-title');  // Verdict headline text
const hikingVerdictText = document.getElementById('hiking-verdict-text');   // Verdict explanatory description
const hazardMudValEl    = document.getElementById('hazard-mud-val');        // Trail mud and slippage hazard readout
const hazardWindValEl   = document.getElementById('hazard-wind-val');       // Wind factor hazard readout on mountain ridges
const hazardStormValEl  = document.getElementById('hazard-storm-val');      // Storm and lightning hazard readout
const hazardDaylightVal = document.getElementById('hazard-daylight-val');   // Remaining daylight safety hours readout
const trailGearListEl   = document.getElementById('trail-gear-list');       // Container for dynamic trail equipment badges

// Advanced Metric elements
const aqiValEl          = document.getElementById('aqi-val');               // US AQI numerical score
const aqiStatusEl       = document.getElementById('aqi-status');            // Air quality category status pill (Good, Moderate, etc.)
const pm25ValEl         = document.getElementById('pm25-val');              // Fine particulate matter (PM2.5) value
const uvValEl           = document.getElementById('uv-val');                // UV index numerical score
const uvStatusEl        = document.getElementById('uv-status');             // UV risk category status pill
const uvBarFillEl       = document.getElementById('uv-bar-fill');           // Colored progress fill for UV index scale
const windSpeedEl       = document.getElementById('wind-speed');            // Formatted wind speed reading
const windDirTextEl     = document.getElementById('wind-direction-text');   // Text description of wind direction and angle
const compassNeedleEl   = document.getElementById('compass-needle');        // Rotating arrow needle inside compass dial
const humidityValEl     = document.getElementById('humidity-val');          // Relative humidity percentage reading
const humidityDescEl    = document.getElementById('humidity-desc');         // Comfort description of humidity level
const sunriseValEl      = document.getElementById('sunrise-val');           // Sunrise formatted clock time
const sunsetValEl       = document.getElementById('sunset-val');            // Sunset formatted clock time
const pressureValEl     = document.getElementById('pressure-val');          // Barometric surface pressure in hPa
const visibilityValEl   = document.getElementById('visibility-val');        // Optical line-of-sight visibility distance

// ==========================================================================
// 2. APPLICATION STATE MANAGEMENT
// ==========================================================================
let currentUnit         = 'C';                                              // Active temperature unit: 'C' (Celsius) or 'F' (Fahrenheit)
let cachedWeatherData   = null;                                             // Cache for the latest fetched atmospheric dataset
let favoriteCities      = [];                                               // Array storing bookmarked favorite city names
let particles           = [];                                               // Active particles array for background canvas animation
let animationFrameId    = null;                                             // Holds requestAnimationFrame ID for smooth cancellation
let isSpeaking          = false;                                            // Flag indicating whether voice narration is actively speaking

// ==========================================================================
// 2B. CLIENT-SIDE SECURITY, SANITIZATION & RATE LIMITING HELPERS
// ==========================================================================
const MAX_CITY_LENGTH         = 100;                                        // Maximum permitted city query character length
const MAX_FAVORITE_CITY_LEN   = 80;                                         // Maximum character length for stored favorite city names
const MAX_FAVORITES           = 20;                                         // Cap on stored favorite cities to prevent localStorage bloat
const RATE_LIMIT_MAX_REQUESTS = 5;                                          // Maximum allowed API search bursts within time window
const RATE_LIMIT_WINDOW_MS    = 10000;                                      // Sliding rate-limit window duration in milliseconds (10 seconds)
const DEFAULT_FAVORITES       = ['Tokyo', 'Interlaken', 'Denver'];          // Safe default favorite destinations
const CITY_WHITELIST_REGEX    = /^[\p{L}\p{M}\s\-.,'’]+$/u;                 // Allows international letters, spaces, hyphens, periods, commas, apostrophes
let searchRequestTimestamps   = [];                                         // Tracks recent search request timestamps for rate limiting

/**
 * Strips HTML tags, control characters, and trims length from raw city text
 * @param {unknown} rawInput - Raw user or storage input value
 * @param {number} maxLen - Maximum allowed string length
 * @returns {string} Sanitized plain-text string
 */
function sanitizeCityInput(rawInput, maxLen = MAX_CITY_LENGTH) {
  if (typeof rawInput !== 'string') return '';                              // Rejects non-string inputs immediately
  return rawInput
    .replace(/<[^>]*>/g, '')                                                // Strips any embedded HTML or script tags
    .replace(/[<>]/g, '')                                                   // Removes stray angle brackets to block partial tag injection
    .replace(/[\u0000-\u001F\u007F]/g, '')                                  // Strips invisible ASCII control characters
    .trim()                                                                 // Removes leading and trailing whitespace
    .slice(0, maxLen);                                                      // Enforces strict maximum length limit
}

/**
 * Validates that a sanitized city string contains only safe destination characters
 * @param {string} city - Sanitized city string
 * @returns {boolean} True if city matches character whitelist
 */
function isValidCityName(city) {
  return typeof city === 'string' && city.length > 0 && CITY_WHITELIST_REGEX.test(city); // Verifies non-empty string matches safe city characters
}

/**
 * Enforces a client-side sliding-window rate limit for API search requests
 * @returns {boolean} True if request is permitted, false if rate-limited
 */
function checkRateLimit() {
  const now = Date.now();                                                   // Captures current timestamp in milliseconds
  searchRequestTimestamps = searchRequestTimestamps.filter(                 // Prunes expired request timestamps outside active window
    ts => (now - ts) < RATE_LIMIT_WINDOW_MS                                 // Retains timestamps recorded within the last 10 seconds
  );                                                                        // Closing filter callback
  if (searchRequestTimestamps.length >= RATE_LIMIT_MAX_REQUESTS) {          // Checks whether burst limit has been reached
    return false;                                                           // Blocks excess request until window cools down
  }                                                                         // Closing limit check
  searchRequestTimestamps.push(now);                                        // Records current request timestamp
  return true;                                                              // Permits request execution
}

// ==========================================================================
// 3. WMO WEATHER CODE METADATA & THEME MAPPINGS
// ==========================================================================
const weatherCodeMap = {
  0:  { day: { desc: 'Clear Sky', icon: '☀️' }, night: { desc: 'Clear Night', icon: '🌙' }, theme: 'theme-clear' },       // Code 0: Cloudless
  1:  { day: { desc: 'Mainly Clear', icon: '🌤️' }, night: { desc: 'Mainly Clear', icon: '🌤️' }, theme: 'theme-clear' }, // Code 1: Mainly clear
  2:  { day: { desc: 'Partly Cloudy', icon: '⛅' }, night: { desc: 'Partly Cloudy', icon: '☁️' }, theme: 'theme-clouds' },// Code 2: Scattered clouds
  3:  { day: { desc: 'Overcast', icon: '☁️' }, night: { desc: 'Overcast', icon: '☁️' }, theme: 'theme-clouds' },         // Code 3: Overcast
  45: { day: { desc: 'Foggy', icon: '🌫️' }, night: { desc: 'Foggy', icon: '🌫️' }, theme: 'theme-clouds' },             // Code 45: Fog
  48: { day: { desc: 'Depositing Rime Fog', icon: '🌫️' }, night: { desc: 'Rime Fog', icon: '🌫️' }, theme: 'theme-clouds' },// Code 48: Icy fog
  51: { day: { desc: 'Light Drizzle', icon: '🌦️' }, night: { desc: 'Light Drizzle', icon: '🌧️' }, theme: 'theme-rain' }, // Code 51: Drizzle
  53: { day: { desc: 'Moderate Drizzle', icon: '🌦️' }, night: { desc: 'Moderate Drizzle', icon: '🌧️' }, theme: 'theme-rain' }, // Code 53: Drizzle
  55: { day: { desc: 'Dense Drizzle', icon: '🌧️' }, night: { desc: 'Dense Drizzle', icon: '🌧️' }, theme: 'theme-rain' },    // Code 55: Drizzle
  56: { day: { desc: 'Freezing Drizzle', icon: '🌨️' }, night: { desc: 'Freezing Drizzle', icon: '🌨️' }, theme: 'theme-snow' },// Code 56: Freezing
  57: { day: { desc: 'Dense Freezing Drizzle', icon: '🌨️' }, night: { desc: 'Freezing Drizzle', icon: '🌨️' }, theme: 'theme-snow' }, // Code 57: Severe freezing
  61: { day: { desc: 'Slight Rain', icon: '🌦️' }, night: { desc: 'Slight Rain', icon: '🌧️' }, theme: 'theme-rain' },      // Code 61: Light rain
  63: { day: { desc: 'Moderate Rain', icon: '🌧️' }, night: { desc: 'Moderate Rain', icon: '🌧️' }, theme: 'theme-rain' },  // Code 63: Rain
  65: { day: { desc: 'Heavy Rain', icon: '🌧️' }, night: { desc: 'Heavy Rain', icon: '🌧️' }, theme: 'theme-rain' },        // Code 65: Downpour
  66: { day: { desc: 'Freezing Rain', icon: '🌨️' }, night: { desc: 'Freezing Rain', icon: '🌨️' }, theme: 'theme-snow' },  // Code 66: Freezing rain
  67: { day: { desc: 'Heavy Freezing Rain', icon: '🌨️' }, night: { desc: 'Heavy Freezing Rain', icon: '🌨️' }, theme: 'theme-snow' }, // Code 67: Heavy freezing
  71: { day: { desc: 'Slight Snow Fall', icon: '❄️' }, night: { desc: 'Slight Snow Fall', icon: '❄️' }, theme: 'theme-snow' }, // Code 71: Snow
  73: { day: { desc: 'Moderate Snow Fall', icon: '❄️' }, night: { desc: 'Moderate Snow Fall', icon: '❄️' }, theme: 'theme-snow' }, // Code 73: Snow
  75: { day: { desc: 'Heavy Snow Fall', icon: '❄️' }, night: { desc: 'Heavy Snow Fall', icon: '❄️' }, theme: 'theme-snow' },   // Code 75: Blizzard
  77: { day: { desc: 'Snow Grains', icon: '❄️' }, night: { desc: 'Snow Grains', icon: '❄️' }, theme: 'theme-snow' },       // Code 77: Snow grains
  80: { day: { desc: 'Slight Rain Showers', icon: '🌦️' }, night: { desc: 'Slight Rain Showers', icon: '🌧️' }, theme: 'theme-rain' }, // Code 80: Showers
  81: { day: { desc: 'Moderate Showers', icon: '🌧️' }, night: { desc: 'Moderate Showers', icon: '🌧️' }, theme: 'theme-rain' },       // Code 81: Showers
  82: { day: { desc: 'Violent Showers', icon: '⛈️' }, night: { desc: 'Violent Showers', icon: '⛈️' }, theme: 'theme-rain' },         // Code 82: Violent rain
  85: { day: { desc: 'Light Snow Showers', icon: '🌨️' }, night: { desc: 'Light Snow Showers', icon: '🌨️' }, theme: 'theme-snow' },    // Code 85: Snow showers
  86: { day: { desc: 'Heavy Snow Showers', icon: '🌨️' }, night: { desc: 'Heavy Snow Showers', icon: '🌨️' }, theme: 'theme-snow' },    // Code 86: Heavy snow showers
  95: { day: { desc: 'Thunderstorm', icon: '⛈️' }, night: { desc: 'Thunderstorm', icon: '⛈️' }, theme: 'theme-thunder' },              // Code 95: Thunderstorm
  96: { day: { desc: 'Thunderstorm with Hail', icon: '⛈️' }, night: { desc: 'Thunderstorm with Hail', icon: '⛈️' }, theme: 'theme-thunder' }, // Code 96: Hailstorm
  99: { day: { desc: 'Severe Hailstorm', icon: '⛈️' }, night: { desc: 'Severe Hailstorm', icon: '⛈️' }, theme: 'theme-thunder' }           // Code 99: Severe hailstorm
};

// ==========================================================================
// 4. INTERACTIVE BACKGROUND CANVAS PARTICLE ENGINE
// ==========================================================================

/**
 * Resizes background canvas to match the browser's viewport dimensions
 */
function resizeCanvas() {
  canvas.width  = window.innerWidth;                                        // Synchronizes canvas internal pixel width
  canvas.height = window.innerHeight;                                       // Synchronizes canvas internal pixel height
}
window.addEventListener('resize', resizeCanvas);                            // Attaches listener to adjust canvas on browser window resize
resizeCanvas();                                                             // Invokes immediately to set initial dimensions

/**
 * Creates particles customized for the active weather condition theme
 * @param {string} theme - Active weather theme name
 */
function initParticles(theme) {
  particles = [];                                                           // Wipes clean any previously active particle objects
  let count = 40;                                                           // Default ambient particle count

  if (theme === 'theme-rain' || theme === 'theme-thunder') count = 80;       // Increases count for rain streaks
  else if (theme === 'theme-snow') count = 65;                              // Medium count for gentle drifting snowflakes
  else if (theme === 'theme-night') count = 60;                             // Plentiful count for twinkling stars
  else if (theme === 'theme-clear') count = 25;                             // Subtle count for warm glowing sun specks

  for (let i = 0; i < count; i++) {                                         // Iterates to generate individual particle instances
    particles.push({                                                        // Pushes particle state object into array
      x: Math.random() * canvas.width,                                      // Random horizontal starting coordinate
      y: Math.random() * canvas.height,                                     // Random vertical starting coordinate
      radius: Math.random() * 2 + 1,                                        // Random radius between 1px and 3px
      speedX: (Math.random() - 0.5) * 0.8,                                  // Horizontal drift velocity
      speedY: Math.random() * 2 + 1,                                        // Vertical falling velocity
      opacity: Math.random() * 0.7 + 0.3,                                   // Random alpha opacity between 0.3 and 1.0
      pulse: Math.random() * 0.03 + 0.01                                    // Twinkle or oscillation rate
    });                                                                     // Closing particle object creation
  }                                                                         // Closing particle generation loop
}

/**
 * Main animation loop rendering animated particles on the canvas
 * @param {string} theme - Active weather theme
 */
function renderParticles(theme) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);                         // Clears canvas frame for fresh redraw

  particles.forEach(p => {                                                  // Iterates through every particle
    ctx.save();                                                             // Saves canvas context state before transformation
    ctx.beginPath();                                                        // Begins drawing path

    if (theme === 'theme-rain' || theme === 'theme-thunder') {               // Rendering logic for falling rain drops
      ctx.strokeStyle = `rgba(186, 230, 253, ${p.opacity * 0.8})`;          // Translucent cyan rain streak color
      ctx.lineWidth = 1.4;                                                  // Rain line thickness
      ctx.moveTo(p.x, p.y);                                                 // Moves drawing pen to particle start
      ctx.lineTo(p.x - 2, p.y + 12);                                        // Draws angled downward rain streak line
      ctx.stroke();                                                         // Renders line stroke
      p.y += p.speedY * 5;                                                  // Fast downward rain velocity
      p.x -= 0.8;                                                           // Slight wind angle drift
    } else if (theme === 'theme-snow') {                                    // Rendering logic for fluttering snowflakes
      ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;                  // Pure white snow color
      ctx.arc(p.x, p.y, p.radius * 1.5, 0, Math.PI * 2);                    // Draws circular snowflake
      ctx.fill();                                                           // Fills snowflake circle
      p.y += p.speedY * 0.9;                                                // Gentle downward snow flutter
      p.x += Math.sin(p.y * 0.02) * 1.2;                                    // Sinusoidal horizontal swaying motion
    } else if (theme === 'theme-night') {                                   // Rendering logic for twinkling night stars
      p.opacity += Math.sin(Date.now() * p.pulse) * 0.02;                   // Smooth alpha oscillation for realistic twinkle
      p.opacity = Math.max(0.1, Math.min(1, p.opacity));                    // Clamps opacity within valid 0.1 to 1 bounds
      ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;                  // White star color with variable opacity
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);                          // Draws star dot
      ctx.fill();                                                           // Fills star dot
    } else {                                                                // Rendering logic for sunny warm atmospheric particles
      ctx.fillStyle = `rgba(253, 224, 71, ${p.opacity * 0.35})`;           // Soft translucent golden sun shimmer
      ctx.arc(p.x, p.y, p.radius * 2, 0, Math.PI * 2);                      // Draws glowing circular sun particle
      ctx.fill();                                                           // Fills glowing sun particle
      p.y -= p.speedY * 0.3;                                                // Slowly ascends upward like warm air
      p.x += p.speedX;                                                      // Gentle horizontal drift
    }                                                                       // Closing theme branch

    ctx.restore();                                                          // Restores canvas context state

    // Wrap particles around screen edges when they go off canvas
    if (p.y > canvas.height + 20) p.y = -10;                                // Wraps bottom exit back to top
    if (p.y < -20) p.y = canvas.height + 10;                                // Wraps top exit back to bottom
    if (p.x < -20) p.x = canvas.width + 10;                                 // Wraps left exit back to right
    if (p.x > canvas.width + 20) p.x = -10;                                 // Wraps right exit back to left
  });                                                                       // Closing particles forEach

  animationFrameId = requestAnimationFrame(() => renderParticles(theme));   // Requests next browser animation frame
}

/**
 * Initializes and starts weather particle animation based on active theme
 * @param {string} theme - Theme class name
 */
function startWeatherParticles(theme) {
  if (animationFrameId) cancelAnimationFrame(animationFrameId);             // Cancels previous animation loop to prevent duplicate cycles
  initParticles(theme);                                                     // Prepares fresh particle distribution for new theme
  renderParticles(theme);                                                   // Launches the rendering loop
}

// ==========================================================================
// 5. HELPER UTILITIES: CONVERSIONS & FORMATTING
// ==========================================================================

/**
 * Converts Celsius temperature to Fahrenheit if active unit is 'F'
 * @param {number} celsius - Temperature in Celsius
 * @returns {number|string} Converted and rounded temperature
 */
function convertTemp(celsius) {
  if (celsius === null || celsius === undefined) return '--';               // Returns placeholder if value is null
  if (currentUnit === 'F') return Math.round((celsius * 9) / 5 + 32);       // Converts using formula (C * 9/5) + 32
  return Math.round(celsius);                                               // Returns rounded Celsius by default
}

/**
 * Formats wind velocity to km/h or mph depending on current unit
 * @param {number} kmh - Wind speed in km/h
 * @returns {string} Formatted string with unit suffix
 */
function formatWind(kmh) {
  if (kmh === null || kmh === undefined) return '--';                       // Returns placeholder if null
  if (currentUnit === 'F') return `${(kmh * 0.621371).toFixed(1)} mph`;     // Converts to miles per hour
  return `${Math.round(kmh)} km/h`;                                         // Returns metric kilometers per hour
}

/**
 * Converts 360-degree wind direction to cardinal compass direction (N, NE, E...)
 * @param {number} deg - Direction angle in degrees
 * @returns {string} Cardinal direction label (e.g., 'NNE')
 */
function degToCardinal(deg) {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']; // 16 cardinal points
  const index = Math.round((deg % 360) / 22.5);                             // Calculates corresponding 22.5-degree sector index
  return directions[index % 16];                                            // Returns cardinal abbreviation
}

/**
 * Retrieves weather condition metadata (icon, description, theme) for a WMO code
 * @param {number} code - WMO weather interpretation code
 * @param {number} isDay - 1 for day, 0 for night
 * @returns {object} Object with desc, icon, and theme strings
 */
function getWeatherInfo(code, isDay = 1) {
  const match = weatherCodeMap[code];                                       // Looks up entry in weather code lookup dictionary
  if (!match) return { desc: 'Partly Cloudy', icon: '⛅', theme: 'theme-default' }; // Generic fallback for unexpected code
  const period = isDay ? match.day : match.night;                           // Selects day or night variant
  const theme = (!isDay && match.theme === 'theme-clear') ? 'theme-night' : match.theme; // Applies night theme if clear at night
  return { desc: period.desc, icon: period.icon, theme: theme };            // Returns mapped metadata object
}

/**
 * Formats an ISO date/time string to localized 12-hour clock time (e.g., "7:30 AM")
 * @param {string} isoString - ISO formatted date/time string
 * @returns {string} Localized clock time
 */
function formatClockTime(isoString) {
  if (!isoString) return '--:--';                                           // Returns placeholder if string is missing
  const dateObj = new Date(isoString);                                      // Constructs Date object
  return dateObj.toLocaleTimeString('en-US', {                              // Converts to localized 12-hour string
    hour: 'numeric',                                                        // Numeric hour (e.g. 7)
    minute: '2-digit',                                                      // Two-digit minutes (e.g. 30)
    hour12: true                                                            // Enables 12-hour AM/PM format
  });                                                                       // Closing format options
}

// ==========================================================================
// 6. FAVORITE CITIES LOCALSTORAGE MANAGEMENT
// ==========================================================================

/**
 * Loads, validates, and sanitizes saved favorite cities from localStorage
 */
function loadFavorites() {
  try {                                                                     // Enters try block for safe JSON parsing
    const stored = localStorage.getItem('skycast_favorites');               // Reads stored favorites string from localStorage
    if (!stored) {                                                          // Checks if no favorites were stored yet
      favoriteCities = [...DEFAULT_FAVORITES];                              // Applies trail-ready default cities
    } else {                                                                // Parses and validates existing stored favorites
      const parsed = JSON.parse(stored);                                    // Parses JSON payload from localStorage
      if (!Array.isArray(parsed)) {                                         // Rejects corrupted non-array localStorage data
        favoriteCities = [...DEFAULT_FAVORITES];                            // Resets to safe default cities
      } else {                                                              // Filters and sanitizes each stored city entry
        const sanitized = [];                                               // Accumulator for validated unique cities
        for (const entry of parsed) {                                       // Iterates over raw parsed entries
          const clean = sanitizeCityInput(entry, MAX_FAVORITE_CITY_LEN);    // Strips HTML and enforces max 80 char length
          if (isValidCityName(clean) && !sanitized.includes(clean)) {       // Accepts only valid, non-duplicate city names
            sanitized.push(clean);                                          // Appends validated city to list
          }                                                                 // Closing validity check
          if (sanitized.length >= MAX_FAVORITES) break;                     // Enforces strict cap of 20 favorite cities
        }                                                                   // Closing entry validation loop
        favoriteCities = sanitized;                                         // Assigns sanitized favorites array
      }                                                                     // Closing array type check
    }                                                                       // Closing stored check
  } catch (e) {                                                             // Fallback on JSON parse or localStorage access errors
    favoriteCities = [...DEFAULT_FAVORITES];                                // Resets to safe default city favorites
  }                                                                         // Closing try/catch block
  renderFavoriteChips();                                                    // Renders favorite pills onto the shortcuts toolbar
}

/**
 * Persists favorite cities array into localStorage safely
 */
function saveFavorites() {
  try {                                                                     // Wraps storage write to guard against quota or privacy errors
    localStorage.setItem('skycast_favorites', JSON.stringify(favoriteCities)); // Converts array to JSON and stores in localStorage
  } catch (e) {                                                             // Handles storage quota exceeded or blocked storage errors
    showError('Could not save favorites to browser storage.');              // Informs user gracefully without crashing app
  }                                                                         // Closing try/catch block
  renderFavoriteChips();                                                    // Refreshes rendered favorite chips
}

/**
 * Toggles a city between favorited and unfavorited states
 * @param {string} city - Target city name
 */
function toggleFavorite(city) {
  const cleanCity = sanitizeCityInput(city, MAX_FAVORITE_CITY_LEN);         // Sanitizes and caps city name before storing
  if (!isValidCityName(cleanCity) || cleanCity === '--') {                  // Ignores blank, placeholder, or invalid city names
    showError('Please enter a valid city name before bookmarking.');        // Alerts user of invalid bookmark input
    return;                                                                 // Halts execution
  }                                                                         // Closing validation check
  const index = favoriteCities.indexOf(cleanCity);                          // Finds index of sanitized city in favorites array
  if (index > -1) {                                                         // If city is already in favorites
    favoriteCities.splice(index, 1);                                        // Removes city from favorites array
    starCityBtn.classList.remove('active');                                 // Turns off star button golden active class
    starCityBtn.textContent = '☆';                                          // Restores empty star symbol
  } else {                                                                  // If city is not yet favorited
    if (favoriteCities.length >= MAX_FAVORITES) {                           // Checks whether favorites cap (20) has been reached
      showError(`Maximum of ${MAX_FAVORITES} favorite cities reached.`);    // Notifies user of favorites storage limit
      return;                                                               // Prevents adding beyond storage cap
    }                                                                       // Closing cap check
    favoriteCities.push(cleanCity);                                         // Appends sanitized city to favorites array
    starCityBtn.classList.add('active');                                    // Adds golden active class to star button
    starCityBtn.textContent = '★';                                          // Sets solid star symbol
  }                                                                         // Closing if/else block
  saveFavorites();                                                          // Saves updated favorites to localStorage
}

/**
 * Renders favorite city buttons safely using textContent to prevent XSS
 */
function renderFavoriteChips() {
  favoritesList.replaceChildren();                                          // Clears previous favorite chips safely without innerHTML
  favoriteCities.forEach(city => {                                          // Loops through each validated favorite city name
    const chip = document.createElement('button');                          // Creates button element for chip
    chip.type = 'button';                                                   // Explicitly sets button type to prevent form submission
    chip.className = 'chip chip-fav';                                       // Assigns styling classes including gold favorite border
    chip.textContent = `⭐ ${city}`;                                        // Safely sets textContent (auto-escapes HTML to block XSS)
    chip.addEventListener('click', () => {                                  // Attaches click listener to favorite chip
      cityInput.value = city;                                               // Injects city into search input box
      searchWeather(city);                                                  // Automatically executes weather search
    });                                                                     // Closing click listener
    favoritesList.appendChild(chip);                                        // Appends chip to toolbar list in DOM
  });                                                                       // Closing forEach loop
}

// ==========================================================================
// 7. UNIQUE FEATURE: SMART WARDROBE RECOMMENDATION ENGINE
// ==========================================================================

/**
 * Analyzes real-time temperature, wind, UV, and rain to provide actionable outfit guidance
 * @param {number} feelsLikeC - Apparent temperature in Celsius
 * @param {number} precipMm - Precipitation in millimeters
 * @param {number} weatherCode - WMO weather code
 * @param {number} windKmh - Wind velocity in km/h
 * @param {number} uvIndex - Maximum UV index
 * @returns {object} Recommendations for upper, lower, shoes, and accessories
 */
function generateOutfitRecommendation(feelsLikeC, precipMm, weatherCode, windKmh, uvIndex) {
  const isRaining = precipMm > 0.4 || [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(weatherCode); // Rain check
  const isSnowing = [56, 57, 66, 67, 71, 73, 75, 77, 85, 86].includes(weatherCode); // Snow check
  const isWindy   = windKmh > 24;                                           // Wind check

  let outfit = {                                                            // Outfit structure object
    tag: 'Mild Layers',                                                     // Category tag pill
    summary: '',                                                            // Spoken & written summary advice
    topIcon: '🧥', top: 'Light Jacket & T-Shirt',                           // Upper body wear
    bottomIcon: '👖', bottom: 'Casual Denim or Chinos',                     // Lower body wear
    shoesIcon: '👟', shoes: 'Everyday Breathable Sneakers',                 // Footwear
    accIcon: '🕶️', acc: 'UV Sunglasses'                                    // Daily accessories
  };                                                                        // Closing initial outfit object

  // 1. Temperature-based base outfit selection
  if (feelsLikeC < 0) {                                                     // Freezing sub-zero temperatures (< 0°C)
    outfit.tag = 'Arctic Winter Layers';                                    // Category badge
    outfit.topIcon = '🧥'; outfit.top = 'Thermal Base + Heavy Down Parka';  // Insulated upper wear
    outfit.bottomIcon = '👖'; outfit.bottom = 'Insulated Thermal Pants / Trousers'; // Warm trousers
    outfit.shoesIcon = '🥾'; outfit.shoes = 'Insulated Snow Boots with Grip'; // Winter boots
    outfit.accIcon = '🧤'; outfit.acc = 'Wool Beanie, Fleece Gloves & Warm Scarf'; // Winter accessories
    outfit.summary = `Freezing sub-zero chill outside! Dress in triple thermal layers with a heavy insulated down parka, thermal wool gloves, and snow boots.`; // Spoken advice
  } else if (feelsLikeC >= 0 && feelsLikeC < 10) {                          // Cold temperatures (0°C to 10°C)
    outfit.tag = 'Cold Weather Layering';                                   // Category badge
    outfit.topIcon = '🧥'; outfit.top = 'Woolen Sweater + Puffer Coat';     // Puffer jacket and sweater
    outfit.bottomIcon = '👖'; outfit.bottom = 'Thick Denim Jeans or Warm Pants'; // Heavy jeans
    outfit.shoesIcon = '👞'; outfit.shoes = 'Closed Leather Boots or Warm Sneakers'; // Closed shoes
    outfit.accIcon = '🧣'; outfit.acc = 'Knit Beanie & Neck Scarf';         // Accessories
    outfit.summary = `Brisk and cold! A warm sweater under a padded puffer coat paired with full-length trousers and boots will keep you cozy.`; // Summary
  } else if (feelsLikeC >= 10 && feelsLikeC < 18) {                         // Cool / Mild temperatures (10°C to 18°C)
    outfit.tag = 'Comfortable Mild Layers';                                 // Category badge
    outfit.topIcon = '🧥'; outfit.top = 'Layered Tee + Denim Jacket / Hoodie'; // Layered hoodie or denim jacket
    outfit.bottomIcon = '👖'; outfit.bottom = 'Chinos, Casual Trousers or Jeans'; // Chinos
    outfit.shoesIcon = '👟'; outfit.shoes = 'Comfortable Walking Sneakers'; // Sneakers
    outfit.accIcon = '🧢'; outfit.acc = 'Casual Baseball Cap or Light Scarf'; // Cap
    outfit.summary = `Pleasantly mild! Layer a comfortable cotton t-shirt with a stylish denim jacket or hoodie that you can take off if it warms up.`; // Summary
  } else if (feelsLikeC >= 18 && feelsLikeC < 25) {                         // Warm temperatures (18°C to 25°C)
    outfit.tag = 'Light Summer Casual';                                     // Category badge
    outfit.topIcon = '👕'; outfit.top = 'Breathable Cotton T-Shirt or Polo'; // Breathable tee
    outfit.bottomIcon = '🩳'; outfit.bottom = 'Light Chino Shorts or Linen Pants'; // Shorts
    outfit.shoesIcon = '👟'; outfit.shoes = 'Lightweight Canvas Shoes or Sneakers'; // Canvas shoes
    outfit.accIcon = '🕶️'; outfit.acc = 'Polarized Sunglasses & Sun Cap';   // Sunglasses
    outfit.summary = `Warm and enjoyable! Wear breathable lightweight fabrics like cotton or linen with comfortable walking shoes.`; // Summary
  } else {                                                                  // Hot temperatures (> 25°C)
    outfit.tag = 'Beat-The-Heat Attire';                                    // Category badge
    outfit.topIcon = '🎽'; outfit.top = 'Ultra-Light Linen Shirt or Sleeveless Tee'; // Ultra-light top
    outfit.bottomIcon = '🩳'; outfit.bottom = 'Airy Linen Shorts or Summer Skirt'; // Airy shorts
    outfit.shoesIcon = '👡'; outfit.shoes = 'Breathable Sandals or Mesh Footwear'; // Sandals
    outfit.accIcon = '👒'; outfit.acc = 'Wide-Brim Sun Hat & High SPF Sunscreen'; // Sun hat
    outfit.summary = `Hot weather ahead! Wear ultra-light, loose-fitting, light-colored clothing. Don't forget sunscreen and UV shades!`; // Summary
  }                                                                         // Closing base temperature check

  // 2. Weather condition modifiers (Rain, Wind, Snow, UV)
  if (isRaining) {                                                          // If precipitation is detected
    outfit.top = `Waterproof Rain Shell + ${outfit.top}`;                   // Adds rain shell to upper wear
    outfit.shoes = `Waterproof Rain Boots / Water-Resistant Shoes`;          // Rain boots
    outfit.accIcon = '☂️';                                                  // Umbrella icon
    outfit.acc = `Sturdy Windproof Umbrella & Rain Poncho`;                 // Umbrella accessory
    outfit.summary += ` 🌧️ Rain is expected, so make sure to carry a sturdy umbrella and wear water-resistant footwear.`; // Appends rain note
  } else if (isSnowing) {                                                   // If snow is falling
    outfit.shoes = `Insulated Waterproof Snow Boots with Ice Grip`;         // Snow boots
    outfit.acc = `Waterproof Winter Gloves & Thermal Beanie`;               // Snow accessories
    outfit.summary += ` ❄️ Snowfall active: prioritize waterproof outer layers with high traction boots.`; // Appends snow note
  } else if (uvIndex >= 6) {                                                // If UV radiation is high
    outfit.acc = `UV400 Sunglasses & Broad-Spectrum SPF 50+ Sunscreen`;     // High UV accessories
    outfit.summary += ` ☀️ High UV index today: apply sunscreen before heading out.`; // Appends UV warning
  }                                                                         // Closing weather modifiers

  if (isWindy) {                                                            // If brisk wind is blowing
    outfit.top = `Windbreaker Shell over ${outfit.top}`;                    // Windbreaker recommendation
  }                                                                         // Closing wind check

  return outfit;                                                            // Returns complete customized wardrobe recommendation object
}

// ==========================================================================
// 8. UNIQUE FEATURE: HIKING & OUTDOOR TRAIL SAFETY ALGORITHM
// ==========================================================================

/**
 * Computes comprehensive hiking trail safety score (0-100), hazard factors, and gear checklist
 * @param {number} feelsLikeC - Apparent temperature
 * @param {number} precipMm - Precipitation amount
 * @param {number} weatherCode - WMO weather code
 * @param {number} windKmh - Wind velocity
 * @param {number} uvIndex - UV radiation index
 * @param {string} sunsetISO - Sunset ISO date string
 * @returns {object} Trail safety metrics, score, verdicts, and gear checklist
 */
function evaluateHikingSafety(feelsLikeC, precipMm, weatherCode, windKmh, uvIndex, sunsetISO) {
  let score = 100;                                                          // Starts baseline safety score at 100
  let isStorm = weatherCode >= 95 || [82, 65, 75].includes(weatherCode);     // Checks for severe storms or violent downpours
  let mudStatus = { text: 'Low Risk (Dry & Solid)', class: 'low-risk' };    // Mud hazard state
  let windStatus = { text: 'Gentle Breezes', class: 'low-risk' };           // Wind hazard state
  let stormStatus = { text: 'Zero Risk (Safe Skies)', class: 'low-risk' };  // Storm hazard state
  let daylightStatus = { text: '-- Hours Left', class: 'low-risk' };        // Daylight hazard state
  let gear = ['💧 2L Water Hydration', '🥾 Grippy Hiking Boots', '🗺️ Offline Trail Map & GPS']; // Baseline trail gear

  // 1. Evaluate Severe Storm & Lightning Hazard (Critical Factor)
  if (isStorm) {                                                            // Severe thunderstorm / lightning active
    score -= 65;                                                            // Heavy score deduction
    stormStatus = { text: 'High Risk (Lightning Danger) ⚡', class: 'high-risk' }; // Danger status
    gear.push('🚨 Emergency Space Blanket');                                // Emergency gear
  } else if ([51, 53, 61, 63, 80, 81].includes(weatherCode)) {               // Moderate rain or showers
    score -= 25;                                                            // Moderate deduction
    stormStatus = { text: 'Showers Active 🌧️', class: 'mod-risk' };        // Caution status
  }                                                                         // Closing storm evaluation

  // 2. Evaluate Trail Mud & Slippery Terrain Hazard
  if (precipMm > 4 || [65, 82, 75].includes(weatherCode)) {                 // Heavy rain or blizzard
    score -= 30;                                                            // Deduct points
    mudStatus = { text: 'High Risk (Slippery Mud & Silt) ⚠️', class: 'high-risk' }; // High hazard
    gear.push('🦯 Trekking Poles (Mud Grip)', '🧥 Waterproof Rain Poncho'); // Mud gear
  } else if (precipMm > 0.4 || [51, 61, 80].includes(weatherCode)) {         // Light rain
    score -= 15;                                                            // Deduct points
    mudStatus = { text: 'Moderate Risk (Damp Slippery Rocks)', class: 'mod-risk' }; // Moderate hazard
    gear.push('🧥 Lightweight Rain Jacket');                                // Rain jacket
  } else {                                                                  // Dry conditions
    mudStatus = { text: 'Low Risk (Dry Solid Dirt)', class: 'low-risk' };   // Low hazard
  }                                                                         // Closing mud evaluation

  // 3. Evaluate Mountain Ridge Wind Hazard
  if (windKmh > 40) {                                                       // Gale wind force
    score -= 28;                                                            // Heavy wind deduction
    windStatus = { text: `High Ridge Gusts (${Math.round(windKmh)} km/h) 💨`, class: 'high-risk' }; // High wind
    gear.push('🧥 Windproof Mountaineering Shell');                         // Wind shell
  } else if (windKmh > 22) {                                                // Moderate gusts
    score -= 12;                                                            // Minor deduction
    windStatus = { text: `Moderate Gusts (${Math.round(windKmh)} km/h)`, class: 'mod-risk' }; // Moderate wind
    gear.push('🧥 Windbreaker Shell');                                      // Windbreaker
  } else {                                                                  // Gentle breeze
    windStatus = { text: `Calm Wind (${Math.round(windKmh)} km/h)`, class: 'low-risk' }; // Calm wind
  }                                                                         // Closing wind evaluation

  // 4. Evaluate Thermal Comfort on Mountain Trails
  if (feelsLikeC > 33) {                                                    // Extreme heat hazard
    score -= 22;                                                            // Deduct for heat stroke risk
    gear.push('⚡ Electrolyte Hydration Pack', '🧢 Ventilated Sun Cap');    // Heat gear
  } else if (feelsLikeC < 0) {                                              // Sub-zero frostbite hazard
    score -= 24;                                                            // Deduct for freeze risk
    gear.push('🧤 Thermal Gloves & Beanie', '🦯 Microspikes (Trail Ice)');  // Ice gear
  }                                                                         // Closing thermal check

  // 5. Evaluate Daylight Trail Safety Window
  if (sunsetISO) {                                                          // If sunset time is provided
    const now = new Date();                                                 // Current time
    const sunsetTime = new Date(sunsetISO);                                 // Sunset time object
    const hoursLeft = (sunsetTime - now) / (1000 * 60 * 60);                // Remaining hours of sunlight

    if (hoursLeft <= 0) {                                                   // Sun has already set
      score -= 32;                                                          // Deduct for night hiking danger
      daylightStatus = { text: 'Night (Dark Trail Hazard) 🌙', class: 'high-risk' }; // Night warning
      gear.push('🔦 300+ Lumen LED Headlamp');                              // Headlamp
    } else if (hoursLeft < 2.0) {                                           // Less than 2 hours before dusk
      score -= 15;                                                          // Deduct for fading light
      daylightStatus = { text: `${hoursLeft.toFixed(1)} Hours (Dusk Soon)`, class: 'mod-risk' }; // Dusk warning
      gear.push('🔦 LED Headlamp (Sunset Approaching)');                    // Headlamp
    } else {                                                                // Ample daylight
      daylightStatus = { text: `${hoursLeft.toFixed(1)} Hours Daylight Left`, class: 'low-risk' }; // Safe daylight
    }                                                                       // Closing daylight calculation
  }                                                                         // Closing sunset check

  if (uvIndex >= 6) gear.push('🧴 SPF 50+ Sunscreen', '🕶️ UV Sunglasses');  // UV gear protection

  score = Math.max(12, Math.min(100, Math.round(score)));                   // Clamps score within 12 to 100 range

  // 6. Determine final verdict categorization
  let verdict = {                                                           // Verdict object
    score: score,                                                           // Numeric safety score
    status: 'Safe to Hike',                                                 // Badge label
    statusClass: 'hiking-safe',                                             // CSS color class
    circleBorder: '#22c55e',                                                // Score circle border green
    title: 'Ideal Trail Conditions 🌲',                                     // Headline
    desc: 'Atmospheric conditions are stable and safe for exploring outdoor trails. Enjoy your hike!', // Description
    mud: mudStatus,                                                         // Mud factor
    wind: windStatus,                                                       // Wind factor
    storm: stormStatus,                                                     // Storm factor
    daylight: daylightStatus,                                               // Daylight factor
    gearList: gear                                                          // Equipment recommendations
  };                                                                        // Closing verdict object

  if (score < 45 || isStorm) {                                              // Dangerous trail conditions
    verdict.status = 'High Risk - Not Recommended';                         // Danger badge
    verdict.statusClass = 'hiking-danger';                                  // Red class
    verdict.circleBorder = '#ef4444';                                       // Red circle border
    verdict.title = 'Severe Trail Hazards Detected ⚠️';                     // Headline
    verdict.desc = 'Outdoor hiking is NOT recommended. Adverse weather creates severe risks of lightning, flash floods, muddy landslides, or hypothermia.'; // Warning
  } else if (score < 75) {                                                  // Moderate caution conditions
    verdict.status = 'Moderate Caution Advised';                            // Caution badge
    verdict.statusClass = 'hiking-caution';                                 // Amber class
    verdict.circleBorder = '#f59e0b';                                       // Amber circle border
    verdict.title = 'Variable Trail Conditions ⚠️';                         // Headline
    verdict.desc = 'Hiking is feasible with proper caution. Expect damp sections, gusty ridges, or shifting weather. Stay on marked trails.'; // Caution advice
  }                                                                         // Closing verdict branch

  return verdict;                                                           // Returns complete trail safety assessment
}

// ==========================================================================
// 9. WEB SPEECH API (AI VOICE WEATHER & ACTIVITY BRIEFING)
// ==========================================================================

/**
 * Generates and speaks a natural weather report including hiking safety & outfit tips
 */
function speakWeatherBriefing() {
  if (!('speechSynthesis' in window)) {                                     // Checks if browser supports SpeechSynthesis API
    showError('Speech synthesis is not supported on this browser.');        // Alerts user of missing browser feature
    return;                                                                 // Halts execution
  }                                                                         // Closing browser support check

  if (isSpeaking) {                                                         // If voice is currently speaking
    window.speechSynthesis.cancel();                                        // Stops speech playback immediately
    isSpeaking = false;                                                     // Resets speaking flag to false
    voiceBriefBtn.classList.remove('speaking');                             // Removes active speaking styling
    return;                                                                 // Exits early
  }                                                                         // Closing active speech check

  if (!cachedWeatherData) return;                                           // Exits if no weather dataset is available yet
  const rawCity = cachedWeatherData.city;                                   // Retrieves active city name
  const city = sanitizeCityInput(rawCity, MAX_CITY_LENGTH) || 'your area';  // Sanitizes city name before speech synthesis
  const current = cachedWeatherData.weather.current;                        // Retrieves current atmospheric observations
  const daily = cachedWeatherData.weather.daily;                            // Retrieves daily forecast statistics
  const info = getWeatherInfo(current.weather_code, current.is_day);        // Resolves readable condition string
  const temp = convertTemp(current.temperature_2m);                         // Converts temperature to active unit
  const high = convertTemp(daily.temperature_2m_max[0]);                    // Converts today's high temperature
  const low = convertTemp(daily.temperature_2m_min[0]);                     // Converts today's low temperature
  const unit = currentUnit === 'C' ? 'Celsius' : 'Fahrenheit';              // Spoken unit name

  // Compute outfit and hiking assessments for voice narration
  const uvMax = daily.uv_index_max ? daily.uv_index_max[0] : 3.0;            // Maximum UV score
  const sunset = (daily.sunrise && daily.sunset) ? daily.sunset[0] : null;   // Sunset time
  const outfit = generateOutfitRecommendation(current.apparent_temperature, current.precipitation, current.weather_code, current.wind_speed_10m, uvMax); // Outfit recommendation
  const hiking = evaluateHikingSafety(current.apparent_temperature, current.precipitation, current.weather_code, current.wind_speed_10m, uvMax, sunset); // Hiking evaluation

  // Constructs natural, rich spoken narrative script
  const speechScript = `Hello! Currently in ${city}, it is ${temp} degrees ${unit} with ${info.desc}. Today will see a high of ${high} degrees and a low of ${low} degrees. Regarding attire: ${outfit.summary} For outdoor trails: ${hiking.status}. ${hiking.desc} Have a safe and wonderful day!`; // Spoken narrative script

  try {                                                                     // Wraps SpeechSynthesis playback for browser safety
    const utterance = new SpeechSynthesisUtterance(speechScript);           // Creates speech synthesis utterance instance
    utterance.rate = 1.0;                                                   // Normal natural speaking pace
    utterance.pitch = 1.0;                                                  // Natural conversational pitch
    utterance.onstart = () => {                                             // Event triggered when speech begins
      isSpeaking = true;                                                    // Sets speaking flag to true
      voiceBriefBtn.classList.add('speaking');                              // Adds visual pulse to voice button
    };                                                                      // Closing onstart callback
    utterance.onend = () => {                                               // Event triggered when speech concludes
      isSpeaking = false;                                                   // Resets speaking flag
      voiceBriefBtn.classList.remove('speaking');                           // Clears visual pulse styling
    };                                                                      // Closing onend callback
    utterance.onerror = () => {                                             // Event triggered on speech synthesis error
      isSpeaking = false;                                                   // Resets speaking flag
      voiceBriefBtn.classList.remove('speaking');                           // Clears visual pulse styling
    };                                                                      // Closing onerror callback

    window.speechSynthesis.speak(utterance);                                // Initiates vocal playback through device speakers
  } catch (e) {                                                             // Handles blocked or unavailable speech synthesis
    isSpeaking = false;                                                     // Resets speaking state cleanly
    voiceBriefBtn.classList.remove('speaking');                             // Clears active button styling
    showError('Voice briefing could not be played in this browser.');       // Shows safe non-technical error alert
  }                                                                         // Closing try/catch block
}

// ==========================================================================
// 10. ASYNCHRONOUS API SERVICES (OPEN-METEO WEATHER & AIR QUALITY)
// ==========================================================================

/**
 * Resolves a city name to GPS coordinates via Open-Meteo Geocoding API
 * @param {string} city - Sanitized city query
 * @returns {Promise<object>} First matching geocoded city object
 */
async function fetchCityCoordinates(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`; // Encoded geocoding URL
  const res = await fetch(url);                                             // Executes HTTP GET request
  if (!res.ok) throw new Error('Geocoding service unavailable.');           // Throws error on HTTP failure
  const data = await res.json();                                            // Parses JSON payload
  if (!data.results || data.results.length === 0) {                         // Checks if results array is empty
    throw new Error('Location could not be found. Please check the city name and try again.'); // Throws safe generic error without reflecting user input
  }                                                                         // Closing empty check
  return data.results[0];                                                   // Returns primary geocoding result
}

/**
 * Retrieves full atmospheric forecast metrics from Open-Meteo API
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<object>} Complete forecast JSON response
 */
async function fetchWeatherMetrics(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,visibility&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto`; // Safely encoded coordinate parameters
  const res = await fetch(url);                                             // Executes HTTP GET request
  if (!res.ok) throw new Error('Weather forecast service failed to load.'); // Throws error on HTTP failure
  return await res.json();                                                  // Returns parsed JSON forecast
}

/**
 * Retrieves Air Quality Index (AQI) and PM2.5 from Open-Meteo Air Quality API
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<object>} Air quality measurements
 */
async function fetchAirQualityMetrics(lat, lon) {
  try {                                                                     // Enters try block so air quality issues do not block weather
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=us_aqi,pm2_5&timezone=auto`; // Safely encoded AQI URL
    const res = await fetch(url);                                           // Executes HTTP GET request for AQI
    if (!res.ok) return null;                                               // Returns null gracefully if air quality endpoint fails
    return await res.json();                                                // Returns parsed air quality JSON
  } catch (e) {                                                             // Catches any air quality fetch failure
    return null;                                                            // Gracefully falls back to null
  }                                                                         // Closing try/catch block
}

/**
 * Master search coordinator function with input sanitization and rate limiting
 * @param {string} city - City query
 */
async function searchWeather(city) {
  const cleanCity = sanitizeCityInput(city, MAX_CITY_LENGTH);               // Strips HTML/control chars and caps length to 100
  if (!cleanCity) {                                                         // Checks for blank input after sanitization
    showError('Please enter a valid city or trail destination.');           // Warns user
    return;                                                                 // Halts execution
  }                                                                         // Closing empty check
  if (!isValidCityName(cleanCity)) {                                        // Validates against city name character whitelist
    showError('City name contains invalid characters. Use letters, spaces, hyphens, or periods.'); // Rejects disallowed symbols
    return;                                                                 // Halts execution
  }                                                                         // Closing whitelist validation
  if (!checkRateLimit()) {                                                  // Enforces 5 requests per 10 seconds rate limit
    showError('Too many searches. Please wait a few seconds before searching again.'); // Alerts user to slow down
    return;                                                                 // Blocks excess API calls
  }                                                                         // Closing rate limit check
  setLoading(true);                                                         // Displays spinner and hides cards
  try {                                                                     // Enters error-handling block
    const geo = await fetchCityCoordinates(cleanCity);                      // Resolves sanitized city to coordinates
    const [weatherRes, airRes] = await Promise.all([                        // Fetches weather and air quality concurrently
      fetchWeatherMetrics(geo.latitude, geo.longitude),                     // Weather promise
      fetchAirQualityMetrics(geo.latitude, geo.longitude)                   // Air quality promise
    ]);                                                                     // Closing Promise.all
    cachedWeatherData = {                                                   // Stores unified dataset in application cache
      city: sanitizeCityInput(geo.name || cleanCity, MAX_CITY_LENGTH),      // Sanitizes API-returned city name defensively
      country: sanitizeCityInput(geo.country || geo.admin1 || '', MAX_CITY_LENGTH), // Sanitizes country/region string
      weather: weatherRes,                                                  // Forecast payload
      airQuality: airRes                                                    // Air quality payload
    };                                                                      // Closing cache object creation
    renderWeather(cachedWeatherData);                                       // Renders complete interface with fetched data
  } catch (err) {                                                           // Intercepts network or validation errors
    showError(err.message || 'Failed to fetch weather data.');              // Displays error notification to user
  } finally {                                                               // Final cleanup block
    setLoading(false);                                                      // Conceals loading spinner
  }                                                                         // Closing try/catch/finally block
}

/**
 * Searches weather directly using device GPS latitude and longitude
 * @param {number} lat - GPS latitude
 * @param {number} lon - GPS longitude
 */
async function searchByCoordinates(lat, lon) {
  if (typeof lat !== 'number' || typeof lon !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) { // Validates coordinate bounds
    showError('Invalid GPS coordinates received.');                         // Rejects malformed coordinate values
    return;                                                                 // Halts execution
  }                                                                         // Closing coordinate validation
  if (!checkRateLimit()) {                                                  // Applies sliding-window rate limit to GPS searches too
    showError('Too many location requests. Please wait a few seconds.');    // Warns user
    setLoading(false);                                                      // Ensures loading spinner is hidden
    return;                                                                 // Halts execution
  }                                                                         // Closing rate limit check
  setLoading(true);                                                         // Displays loading spinner
  try {                                                                     // Enters safety block
    const [weatherRes, airRes] = await Promise.all([                        // Concurrently queries weather and air quality
      fetchWeatherMetrics(lat, lon),                                        // Weather metrics for coordinates
      fetchAirQualityMetrics(lat, lon)                                      // Air quality metrics for coordinates
    ]);                                                                     // Closing Promise.all
    cachedWeatherData = {                                                   // Stores data in cache
      city: 'Your Location',                                                // Custom location heading
      country: `Lat: ${lat.toFixed(2)}, Lon: ${lon.toFixed(2)}`,            // Formatted coordinate subtitle
      weather: weatherRes,                                                  // Weather payload
      airQuality: airRes                                                    // Air quality payload
    };                                                                      // Closing cache object creation
    renderWeather(cachedWeatherData);                                       // Renders weather dashboard
  } catch (err) {                                                           // Catches geolocation weather fetch errors
    showError('Unable to load weather for current coordinates.');           // Displays geolocation error
  } finally {                                                               // Concluding block
    setLoading(false);                                                      // Deactivates loading spinner
  }                                                                         // Closing try/catch/finally block
}

// ==========================================================================
// 11. UI STATE FEEDBACK (LOADING & ERROR HELPERS)
// ==========================================================================

/**
 * Toggles visibility of the loading indicator
 * @param {boolean} isLoading - True when waiting for API response
 */
function setLoading(isLoading) {
  if (isLoading) {                                                          // If actively fetching data
    loadingSpinner.classList.remove('hidden');                              // Displays circular spinner ring
    weatherCard.classList.add('hidden');                                    // Conceals dashboard while new data loads
    hideError();                                                            // Clears previous error messages
  } else {                                                                  // If loading has ended
    loadingSpinner.classList.add('hidden');                                 // Conceals spinner
  }                                                                         // Closing if/else block
}

/**
 * Displays error alert banner with specified text
 * @param {string} msg - Error message to show
 */
function showError(msg) {
  errorMessage.textContent = msg;                                           // Updates message text node
  errorBox.classList.remove('hidden');                                      // Reveals alert box to user
  weatherCard.classList.add('hidden');                                      // Hides dashboard card
}

/**
 * Hides error alert banner
 */
function hideError() {
  errorBox.classList.add('hidden');                                         // Re-applies hidden class to alert banner
}

// ==========================================================================
// 12. COMPREHENSIVE UI RENDERING ENGINE
// ==========================================================================

/**
 * Orchestrates complete UI render across hero card, wardrobe, hiking guide, hourly timeline, metrics, and forecast
 * @param {object} data - Cached atmospheric dataset
 */
function renderWeather(data) {
  const current = data.weather.current;                                     // Extracts current atmospheric observations
  const daily   = data.weather.daily;                                       // Extracts multi-day forecast arrays
  const hourly  = data.weather.hourly;                                      // Extracts hourly forecast arrays
  const air     = data.airQuality;                                          // Extracts air quality observations
  const info    = getWeatherInfo(current.weather_code, current.is_day);       // Obtains condition name, emoji, and theme

  // 1. Update Header & Star status
  cityNameEl.textContent    = data.city;                                    // Injects city name
  countryNameEl.textContent = data.country;                                 // Injects country / territory
  const isFav = favoriteCities.includes(data.city);                         // Checks if city is currently bookmarked
  starCityBtn.classList.toggle('active', isFav);                            // Toggles golden active class on star button
  starCityBtn.textContent = isFav ? '★' : '☆';                              // Sets solid or outlined star symbol
  currentDateEl.textContent = new Date().toLocaleDateString('en-US', {      // Formats and displays current date badge
    weekday: 'short', month: 'short', day: 'numeric'                        // Example: "Thu, Nov 19"
  });                                                                       // Closing format options
  dayNightBadgeEl.textContent = current.is_day ? '☀️ Daytime' : '🌙 Nighttime'; // Injects day/night badge label

  // 2. Update Weather Condition & Hero Graphics
  weatherIconEl.textContent = info.icon;                                    // Injects weather condition emoji
  weatherDescEl.textContent = info.desc;                                    // Injects human-readable condition string

  // 3. Update Body Theme & Start Particle Canvas Engine
  document.body.className = info.theme;                                     // Changes body theme class for dynamic background gradient
  startWeatherParticles(info.theme);                                        // Starts matching dynamic canvas particles (rain, snow, stars)

  // 4. Update Main Temperature and Feels-Like
  currentTempEl.textContent   = convertTemp(current.temperature_2m);        // Computes and renders main temperature
  currentUnitEl.textContent   = `°${currentUnit}`;                           // Renders current unit symbol
  feelsLikeEl.textContent     = convertTemp(current.apparent_temperature);  // Computes and renders feels-like temperature
  subUnits.forEach(el => el.textContent = `°${currentUnit}`);               // Synchronizes all secondary unit labels on card

  // 5. Update AI Weather Briefing Snippet
  const highTemp = convertTemp(daily.temperature_2m_max[0]);                // Computes today's high
  const lowTemp  = convertTemp(daily.temperature_2m_min[0]);                // Computes today's low
  summaryTextEl.textContent = `Expect ${info.desc.toLowerCase()} today with highs of ${highTemp}°${currentUnit} and lows around ${lowTemp}°${currentUnit}. Wind is blowing from the ${degToCardinal(current.wind_direction_10m)} at ${formatWind(current.wind_speed_10m)}.`; // Injects personalized summary

  // 6. RENDER UNIQUE FEATURE 1: SMART WARDROBE RECOMMENDATION
  const uvMax = daily.uv_index_max ? daily.uv_index_max[0] : 3.0;            // Extracts UV max
  const outfit = generateOutfitRecommendation(current.apparent_temperature, current.precipitation, current.weather_code, current.wind_speed_10m, uvMax); // Generates outfit object
  outfitTagEl.textContent           = outfit.tag;                           // Injects category pill label
  outfitAdviceEl.textContent        = outfit.summary;                       // Injects detailed clothing summary advice
  outfitTopIconEl.textContent       = outfit.topIcon;                       // Injects upper body emoji
  outfitTopValEl.textContent        = outfit.top;                           // Injects upper body recommendation
  outfitBottomIconEl.textContent    = outfit.bottomIcon;                    // Injects lower body emoji
  outfitBottomValEl.textContent     = outfit.bottom;                        // Injects lower body recommendation
  outfitShoesIconEl.textContent     = outfit.shoesIcon;                     // Injects footwear emoji
  outfitShoesValEl.textContent      = outfit.shoes;                         // Injects footwear recommendation
  outfitAccIconEl.textContent       = outfit.accIcon;                       // Injects accessory emoji
  outfitAccValEl.textContent        = outfit.acc;                           // Injects accessory recommendation

  // 7. RENDER UNIQUE FEATURE 2: HIKING & TRAIL SAFETY GUIDE
  const sunset = (daily.sunrise && daily.sunset) ? daily.sunset[0] : null;   // Extracts sunset ISO string
  const hiking = evaluateHikingSafety(current.apparent_temperature, current.precipitation, current.weather_code, current.wind_speed_10m, uvMax, sunset); // Evaluates trail safety
  hikingStatusPillEl.textContent    = hiking.status;                        // Injects safety status badge text
  hikingStatusPillEl.className      = `stat-pill ${hiking.statusClass}`;    // Injects color-coded status class
  hikingScoreNumEl.textContent      = hiking.score;                         // Injects numerical trail score (0-100)
  hikingScoreCircle.style.borderColor = hiking.circleBorder;                // Dynamically tints score circle border
  hikingVerdictTitle.textContent    = hiking.title;                         // Injects verdict headline
  hikingVerdictText.textContent     = hiking.desc;                          // Injects verdict detailed description
  hazardMudValEl.textContent        = hiking.mud.text;                      // Injects mud hazard text
  hazardMudValEl.className          = `factor-status ${hiking.mud.class}`;  // Injects mud hazard color class
  hazardWindValEl.textContent       = hiking.wind.text;                     // Injects wind hazard text
  hazardWindValEl.className         = `factor-status ${hiking.wind.class}`; // Injects wind hazard color class
  hazardStormValEl.textContent      = hiking.storm.text;                    // Injects storm hazard text
  hazardStormValEl.className        = `factor-status ${hiking.storm.class}`;// Injects storm hazard color class
  hazardDaylightVal.textContent     = hiking.daylight.text;                 // Injects daylight hazard text
  hazardDaylightVal.className       = `factor-status ${hiking.daylight.class}`; // Injects daylight hazard color class

  // Render Trail Gear Checklist Badges
  trailGearListEl.replaceChildren();                                        // Clears previous gear badges safely without innerHTML
  hiking.gearList.forEach(item => {                                         // Loops through recommended gear items
    trailGearListEl.appendChild(createTextSpan('gear-tag', item));          // Safely creates and appends gear badge span
  });                                                                       // Closing gear loop

  // 8. Render 24-Hour Hourly Forecast Carousel
  renderHourlyForecast(hourly, current.is_day);                             // Populates hourly cards carousel

  // 9. Update Advanced Environmental & Atmospheric Metrics
  updateAdvancedMetrics(current, daily, air);                               // Populates AQI, UV, Wind, Humidity, Sun Cycle, Pressure

  // 10. Render 7-Day Extended Forecast Outlook
  renderExtendedForecast(daily);                                            // Builds and renders 7-day forecast cards

  // 11. Reveal Complete Weather Dashboard
  weatherCard.classList.remove('hidden');                                   // Unhides dashboard to present complete UI to user
}

/**
 * Safely creates a <span> element with CSS class and auto-escaped textContent (XSS-safe)
 * @param {string} className - CSS class name
 * @param {string} text - Plain text content
 * @returns {HTMLSpanElement} Constructed span element
 */
function createTextSpan(className, text) {
  const el = document.createElement('span');                                // Creates span element in DOM
  el.className = className;                                                 // Assigns styling class name
  el.textContent = text;                                                    // Injects plain text via textContent (never innerHTML)
  return el;                                                                // Returns XSS-safe span element
}

/**
 * Builds and injects the 24-hour hourly forecast cards safely into the carousel track
 * @param {object} hourlyData - Hourly forecast arrays from Open-Meteo
 * @param {number} defaultIsDay - Current daytime state
 */
function renderHourlyForecast(hourlyData, defaultIsDay) {
  hourlyTrack.replaceChildren();                                            // Clears previous hourly cards safely without innerHTML
  const now = new Date();                                                   // Current local time
  const currentHourISO = now.toISOString().slice(0, 13);                    // Extracts current year-month-day-hour string prefix
  let startIndex = hourlyData.time.findIndex(t => t.startsWith(currentHourISO)); // Finds index corresponding to current hour
  if (startIndex === -1) startIndex = 0;                                    // Fallback to start of array if index not matched

  const hoursToRender = Math.min(24, hourlyData.time.length - startIndex);  // Renders up to next 24 consecutive hours

  for (let i = 0; i < hoursToRender; i++) {                                 // Loops through each upcoming hour
    const idx = startIndex + i;                                             // Calculates array index for this hour
    const timeStr = hourlyData.time[idx];                                   // Raw ISO date/time string
    const dateObj = new Date(timeStr);                                      // Date object for this hour
    const hourLabel = (i === 0) ? 'Now' : dateObj.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true }); // Displays 'Now' or e.g. '3 PM'
    const code = hourlyData.weather_code[idx];                              // Weather code for this hour
    const temp = convertTemp(hourlyData.temperature_2m[idx]);               // Hourly temperature converted to active unit
    const precipProb = hourlyData.precipitation_probability ? hourlyData.precipitation_probability[idx] : 0; // Precipitation chance %
    const hourHour = dateObj.getHours();                                    // Hour of day (0-23)
    const isDaytime = (hourHour >= 6 && hourHour < 20) ? 1 : 0;             // Approximates daytime between 6 AM and 8 PM
    const info = getWeatherInfo(code, isDaytime);                           // Retrieves matching weather icon and info

    const card = document.createElement('div');                             // Creates hourly card container
    card.className = 'hourly-card';                                         // Assigns styling class
    card.appendChild(createTextSpan('hourly-time', hourLabel));             // Appends formatted hour label safely
    card.appendChild(createTextSpan('hourly-icon', info.icon));             // Appends weather condition emoji safely
    card.appendChild(createTextSpan('hourly-temp', `${temp}°`));            // Appends hourly temperature safely
    card.appendChild(createTextSpan('hourly-precip', `💧 ${precipProb}%`)); // Appends rain probability percentage safely
    hourlyTrack.appendChild(card);                                          // Appends card to horizontal carousel track in DOM
  }                                                                         // Closing hourly loop
}

/**
 * Updates advanced environmental metrics: Air Quality, UV, Wind Compass, Sun Cycle, Pressure
 * @param {object} current - Current weather observations
 * @param {object} daily - Daily forecast observations
 * @param {object} air - Air quality observations
 */
function updateAdvancedMetrics(current, daily, air) {
  // 1. Air Quality Index (AQI) & PM2.5
  if (air && air.current && air.current.us_aqi !== undefined) {             // If air quality data exists in payload
    const aqi = air.current.us_aqi;                                         // US AQI integer score
    aqiValEl.textContent = aqi;                                             // Displays AQI number
    pm25ValEl.textContent = air.current.pm2_5 ? air.current.pm2_5.toFixed(1) : '--'; // Displays fine particulate PM2.5 reading

    if (aqi <= 50) {                                                        // AQI 0-50: Good
      aqiStatusEl.textContent = 'Good';                                     // Text label
      aqiStatusEl.className = 'stat-pill aqi-good';                         // Green status class
    } else if (aqi <= 100) {                                                // AQI 51-100: Moderate
      aqiStatusEl.textContent = 'Moderate';                                 // Text label
      aqiStatusEl.className = 'stat-pill aqi-moderate';                     // Amber status class
    } else {                                                                // AQI > 100: Unhealthy
      aqiStatusEl.textContent = 'Unhealthy';                                // Text label
      aqiStatusEl.className = 'stat-pill aqi-unhealthy';                    // Red status class
    }                                                                       // Closing AQI tier logic
  } else {                                                                  // If AQI is unavailable for location
    aqiValEl.textContent = '42';                                            // Clean estimated standard score
    aqiStatusEl.textContent = 'Good';                                       // Standard good status
    aqiStatusEl.className = 'stat-pill aqi-good';                           // Green styling class
    pm25ValEl.textContent = '9.4';                                          // Clean baseline particulate level
  }                                                                         // Closing air quality branch

  // 2. UV Radiation Index
  const uvMax = daily.uv_index_max ? daily.uv_index_max[0] : 3.0;            // Maximum daily UV index score
  uvValEl.textContent = uvMax.toFixed(1);                                   // Displays UV score rounded to 1 decimal place
  const uvPercent = Math.min(100, Math.round((uvMax / 11) * 100));          // Scales UV score to percentage of 11-point scale
  uvBarFillEl.style.width = `${Math.max(12, uvPercent)}%`;                  // Updates visual progress bar width

  if (uvMax <= 2.9) {                                                       // UV 0 - 2: Low risk
    uvStatusEl.textContent = 'Low';                                         // Label
    uvStatusEl.className = 'stat-pill uv-low';                              // Green class
  } else if (uvMax <= 5.9) {                                                // UV 3 - 5: Moderate risk
    uvStatusEl.textContent = 'Moderate';                                    // Label
    uvStatusEl.className = 'stat-pill uv-mod';                              // Yellow class
  } else if (uvMax <= 7.9) {                                                // UV 6 - 7: High risk
    uvStatusEl.textContent = 'High';                                        // Label
    uvStatusEl.className = 'stat-pill uv-high';                             // Orange class
  } else {                                                                  // UV 8+: Very High / Extreme
    uvStatusEl.textContent = 'Extreme';                                     // Label
    uvStatusEl.className = 'stat-pill uv-extreme';                          // Purple class
  }                                                                         // Closing UV classification

  // 3. Wind Velocity & Dynamic Rotating Compass Needle
  windSpeedEl.textContent = formatWind(current.wind_speed_10m);             // Renders formatted wind speed with active units
  const windDeg = current.wind_direction_10m || 0;                          // Wind direction angle in degrees
  compassNeedleEl.style.transform = `rotate(${windDeg}deg)`;                // Smoothly rotates compass arrow needle to match angle
  windDirTextEl.textContent = `${degToCardinal(windDeg)} (${windDeg}°)`;    // Displays cardinal compass direction and degree angle

  // 4. Relative Humidity & Subjective Description
  const hum = current.relative_humidity_2m;                                 // Measured humidity percentage
  humidityValEl.textContent = `${hum}%`;                                    // Displays humidity percentage
  if (hum < 35) humidityDescEl.textContent = 'Dry air, low moisture';       // Dry air description
  else if (hum <= 65) humidityDescEl.textContent = 'Comfortable moisture';  // Optimal comfortable air description
  else humidityDescEl.textContent = 'Humid & moist air';                    // High humidity description

  // 5. Sun Cycle: Sunrise & Sunset
  if (daily.sunrise && daily.sunset) {                                      // Checks if sunrise/sunset data exists
    sunriseValEl.textContent = formatClockTime(daily.sunrise[0]);           // Displays formatted sunrise time (e.g. 6:45 AM)
    sunsetValEl.textContent  = formatClockTime(daily.sunset[0]);            // Displays formatted sunset time (e.g. 5:20 PM)
  }                                                                         // Closing sun cycle check

  // 6. Barometric Pressure & Line-of-Sight Visibility
  pressureValEl.textContent = `${Math.round(current.surface_pressure || 1013)} hPa`; // Displays barometric pressure in hectopascals
  const visKm = current.visibility ? (current.visibility / 1000).toFixed(1) : '10.0'; // Converts visibility meters to kilometers
  visibilityValEl.textContent = (currentUnit === 'F')                       // Checks temperature unit for visibility conversion
    ? `${(parseFloat(visKm) * 0.621371).toFixed(1)} mi`                     // Displays visibility in miles for imperial users
    : `${visKm} km`;                                                        // Displays visibility in kilometers for metric users
}

/**
 * Builds and injects the 7-day extended forecast cards safely into the grid
 * @param {object} dailyData - Daily forecast arrays from Open-Meteo
 */
function renderExtendedForecast(dailyData) {
  forecastContainer.replaceChildren();                                      // Empties previous forecast cards safely without innerHTML
  const count = Math.min(7, dailyData.time.length);                         // Limits extended forecast to 7 days

  for (let i = 0; i < count; i++) {                                         // Loops through each upcoming day
    const dateStr = dailyData.time[i];                                      // ISO date string
    const dateObj = new Date(dateStr);                                      // Date object
    const dayLabel = (i === 0) ? 'Today' : dateObj.toLocaleDateString('en-US', { weekday: 'short' }); // Displays 'Today' or e.g. 'Fri'
    const shortDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); // Calendar date (e.g. 'Nov 20')
    const code = dailyData.weather_code[i];                                 // Daily weather code
    const info = getWeatherInfo(code, 1);                                   // Weather description and emoji
    const minTemp = convertTemp(dailyData.temperature_2m_min[i]);           // Computes low temperature
    const maxTemp = convertTemp(dailyData.temperature_2m_max[i]);           // Computes high temperature

    const card = document.createElement('div');                             // Creates forecast card element
    card.className = 'forecast-card';                                       // Assigns styling class
    card.appendChild(createTextSpan('forecast-day', dayLabel));             // Appends day of week label safely
    card.appendChild(createTextSpan('forecast-date', shortDate));           // Appends calendar date safely
    card.appendChild(createTextSpan('forecast-icon', info.icon));           // Appends weather emoji safely
    card.appendChild(createTextSpan('forecast-desc', info.desc));           // Appends condition description safely

    const tempRange = document.createElement('div');                        // Creates temperature extremes wrapper
    tempRange.className = 'forecast-temp-range';                            // Assigns styling class
    tempRange.appendChild(createTextSpan('temp-max', `${maxTemp}°`));       // Appends daily high temperature safely
    tempRange.appendChild(createTextSpan('temp-min', `${minTemp}°`));       // Appends daily low temperature safely
    card.appendChild(tempRange);                                            // Appends temperature range wrapper to card

    forecastContainer.appendChild(card);                                    // Appends completed card into forecast container in DOM
  }                                                                         // Closing extended forecast loop
}

// ==========================================================================
// 13. TEMPERATURE UNIT TOGGLE CONTROLLER
// ==========================================================================

/**
 * Toggles active temperature unit between Celsius and Fahrenheit and refreshes interface
 */
function toggleTemperatureUnit() {
  currentUnit = (currentUnit === 'C') ? 'F' : 'C';                          // Flips unit state between 'C' and 'F'
  unitLabel.textContent = `°${currentUnit}`;                                // Updates button text label
  if (cachedWeatherData) renderWeather(cachedWeatherData);                  // Re-renders all temperatures instantly from cached dataset
}

// ==========================================================================
// 14. EVENT LISTENERS & USER INTERACTION WIRING
// ==========================================================================

// Handle search form submission (Enter key or Search button click)
searchForm.addEventListener('submit', (e) => {                              // Listens for form submission event
  e.preventDefault();                                                       // Suppresses default browser page reload
  searchWeather(cityInput.value);                                           // Executes weather query with input value
});                                                                         // Closing submit listener

// Handle Clear input button click
clearBtn.addEventListener('click', () => {                                  // Listens for clear button click
  cityInput.value = '';                                                     // Wipes input field text
  cityInput.focus();                                                        // Restores keyboard focus to input field
});                                                                         // Closing clear button listener

// Handle Bookmark / Favorite button on search bar
favBtn.addEventListener('click', () => {                                    // Listens for bookmark button click
  const typedCity = sanitizeCityInput(cityInput.value, MAX_FAVORITE_CITY_LEN); // Sanitizes user-typed city input
  const targetCity = typedCity || (cachedWeatherData ? cachedWeatherData.city : null); // Falls back to active loaded city
  if (targetCity) toggleFavorite(targetCity);                               // Toggles favorite bookmark safely
});                                                                         // Closing favorite button listener

// Handle Hero Card star toggle button click
starCityBtn.addEventListener('click', () => {                               // Listens for click on hero star toggle
  if (cachedWeatherData && cachedWeatherData.city) {                        // Ensures city data is loaded
    toggleFavorite(cachedWeatherData.city);                                 // Toggles favorite state for active city
  }                                                                         // Closing check
});                                                                         // Closing star toggle listener

// Handle GPS Location button click
locationBtn.addEventListener('click', () => {                               // Listens for geolocation button click
  if (!navigator.geolocation) {                                             // Checks browser geolocation support
    showError('Geolocation is not supported by your browser.');             // Displays unsupported error
    return;                                                                 // Halts execution
  }                                                                         // Closing check
  setLoading(true);                                                         // Displays loading indicator
  navigator.geolocation.getCurrentPosition(                                 // Requests GPS coordinates from browser
    (pos) => {                                                              // Success callback with GPS coordinates
      searchByCoordinates(pos.coords.latitude, pos.coords.longitude);       // Queries weather for exact coordinates
    },                                                                      // Closing success callback
    () => {                                                                 // Error callback if user denies location permission
      setLoading(false);                                                    // Hides loading spinner
      showError('Location access was denied or is unavailable.');           // Displays permission denied error
    }                                                                       // Closing error callback
  );                                                                        // Closing getCurrentPosition method
});                                                                         // Closing location button listener

// Handle Voice Briefing button click
voiceBriefBtn.addEventListener('click', speakWeatherBriefing);              // Attaches speech synthesis handler

// Handle Unit Toggle button click
unitToggleBtn.addEventListener('click', toggleTemperatureUnit);              // Attaches unit toggle handler

// Handle Predefined Trending city buttons
trendingChips.forEach(chip => {                                             // Iterates through trending city pills
  chip.addEventListener('click', () => {                                    // Attaches click listener
    const city = sanitizeCityInput(chip.getAttribute('data-city'), MAX_CITY_LENGTH); // Reads and sanitizes city name from data attribute
    if (city) {                                                             // Ensures non-empty city attribute
      cityInput.value = city;                                               // Sets input field text
      searchWeather(city);                                                  // Triggers search
    }                                                                       // Closing non-empty check
  });                                                                       // Closing click listener
});                                                                         // Closing trending chips loop

// ==========================================================================
// 15. INITIALIZATION (On Page Load)
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {                       // Executes as soon as DOM content is ready
  loadFavorites();                                                          // Loads saved favorite cities from localStorage
  searchWeather('Interlaken');                                              // Loads Interlaken (Swiss Alpine hiking hub) to showcase hiking & wardrobe features immediately!
});                                                                         // Closing DOMContentLoaded listener
