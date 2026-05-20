/* ==========================================================================
   SHAMASH & ADAD — APPLICATION ENGINE
   Includes: API Retrieval, Pantheon Mapping, Calendar Math, Particle Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // --- DOM Elements ---
  const searchInput = document.getElementById('city-search-input');
  const suggestionsList = document.getElementById('search-suggestions-list');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  const cityChips = document.querySelectorAll('.city-chip');
  
  // Dashboard Metrics
  const cityNameEl = document.getElementById('current-city-name');
  const countryNameEl = document.getElementById('current-country');
  const datetimeEl = document.getElementById('local-datetime');
  const temperatureEl = document.getElementById('current-temperature');
  const conditionTextEl = document.getElementById('current-condition-text');
  const deityLoreEl = document.getElementById('current-deity-lore');
  const deityNameEl = document.getElementById('current-deity-name');
  const deityAvatarEl = document.getElementById('deity-avatar-icon');
  
  const windValEl = document.getElementById('val-wind');
  const humidityValEl = document.getElementById('val-humidity');
  const uvValEl = document.getElementById('val-uv');
  const pressureValEl = document.getElementById('val-pressure');
  const cloudsValEl = document.getElementById('val-clouds');
  const rainChanceValEl = document.getElementById('val-rain-chance');
  
  // Forecast Containers
  const hourlyCarousel = document.getElementById('hourly-carousel');
  const dailyForecastList = document.getElementById('daily-forecast-list');
  
  // Lore & Calendar Cards
  const calendarTitleEl = document.getElementById('calendar-header-title');
  const babylonianMonthNameEl = document.getElementById('babylonian-month-name');
  const babylonianMonthDatesEl = document.getElementById('babylonian-month-dates');
  const loreCalendarTextEl = document.getElementById('lore-calendar-text');
  const loreProverbTextEl = document.getElementById('lore-proverb-text');
  
  // Particle Engine Properties
  const canvas = document.getElementById('weather-particles-canvas');
  const ctx = canvas.getContext('2d');
  
  // --- State Variables ---
  let currentCity = "Babylon";
  let activeTheme = "shamash";
  let searchDebounceTimeout = null;
  let particlesArray = [];
  let particleAnimationId = null;
  let currentSuggestions = [];
  let highlightedSuggestionIdx = -1;

  // --- 1. Ancient Mesopotamian Agricultural Calendar Data ---
  const babylonianCalendar = {
    0: {
      name: "Tebetu (Month of Mud)",
      dates: "Approx. December - January",
      lore: "As Tebetu begins, winter rainfall fills the canals. In ancient times, construction halted, and farmers huddled in clay dwellings. Tiamat's cold breath settles on the Mesopotamian plains, prompting offerings to the hearth fire.",
      proverb: "If a tenant farmer does not strengthen the dyke in Tebetu, the flood of the river will sweep his fields."
    },
    1: {
      name: "Shabatu (Month of Rain & Destruction)",
      dates: "Approx. January - February",
      lore: "Shabatu brings torrential downpours and cold winds. It is the peak season of Adad, Lord of Storms. The flooding river level fluctuates dramatically, and canals are guarded night and day to prevent mud collapse.",
      proverb: "When the storm of Adad rages, the clay tablet becomes a shield, but the warm hearth remains the best refuge."
    },
    2: {
      name: "Addaru (Month of Sowing & Barley)",
      dates: "Approx. February - March",
      lore: "Addaru is the month of intense agricultural preparation. Ploughs are polished and barley seeds sown in clay furrows. Farmers pray for gentle spring showers from Ashnan, the goddess of grain.",
      proverb: "May Ashnan fill thy barns with abundance, and may the seed sown in Addaru yield tenfold."
    },
    3: {
      name: "Nisanu (Month of Beginnings / Akitu)",
      dates: "Approx. March - April",
      lore: "The vernal equinox marks Nisanu and the grand Akitu festival! The Tigris and Euphrates swell with northern snowmelts. Babylonians celebrate the rejuvenation of Marduk and the rebirth of nature's calendar.",
      proverb: "At Akitu, let the waters flow, let the city rejoice, and let every heart praise the king of heaven."
    },
    4: {
      name: "Aiaru (Month of Flowers & Rising Rivers)",
      dates: "Approx. April - May",
      lore: "Aiaru sees the great rivers reach their peak flooding. Ancient floodgates are opened to channel the Euphrates into date orchards. The scorching heat of Shamash begins to stir, ending the spring bloom.",
      proverb: "Happy is the gardener who waters the palm shoots in Aiaru, for their sweetness will sustain him in winter."
    },
    5: {
      name: "Simanu (Month of Brickmaking)",
      dates: "Approx. May - June",
      lore: "As the sun grows fierce in Simanu, the river mud dries to the perfect consistency. Thousands of clay bricks are molded, dried under Shamash's blazing rays, and baked for temples and palaces.",
      proverb: "Mould the brick, dry it under Shamash's golden eyes, and build a house that will stand for a hundred generations."
    },
    6: {
      name: "Du'uzu (Month of Tammuz)",
      dates: "Approx. June - July",
      lore: "Named after the shepherd god Tammuz who descends to the underworld. Summer reaches an intense peak. Date palm irrigation is crucial, and dry winds sweep dust from the Syrian Desert.",
      proverb: "In the heat of Du'uzu, when the pastures dry, weep for Tammuz, but keep thy waters flowing to the roots."
    },
    7: {
      name: "Abu (Month of Fire & Heat)",
      dates: "Approx. July - August",
      lore: "Abu represents the absolute zenith of solar energy. The heat is described as 'the fire of Shamash.' The fields lie fallow, and citizens rest in shaded brick courtyards during the peak afternoon.",
      proverb: "He who works under the noon sun of Abu mocks his own life, yet he who sleeps in the shade grows rich in dreams."
    },
    8: {
      name: "Ululu (Month of Date Harvesting)",
      dates: "Approx. August - September",
      lore: "The date palms are heavy with golden-brown clusters. Date harvesting begins in earnest. Granaries are swept clean, and the first autumn winds blow, breaking the suffocating summer heat.",
      proverb: "Dates harvested in Ululu are sweeter than honey, a reward for the long days of fire and dust."
    },
    9: {
      name: "Tashritu (Month of New Foundations)",
      dates: "Approx. September - October",
      lore: "The autumn equinox initiates Tashritu, the month of second beginnings. Debts are cleared, trade agreements renewed, and farmers prepare the soil for the second autumn sowing of wheat.",
      proverb: "As the sun balances night and day in Tashritu, let thy scales be honest and thy speech upright."
    },
    10: {
      name: "Arahsamnu (Month of Laying Foundations)",
      dates: "Approx. October - November",
      lore: "The river levels drop to their lowest. Canal beds are cleared of silt and walls reinforced before the winter rains arrive. The first early autumn rains are welcomed as a blessing from Adad.",
      proverb: "Dig the canal when the river is low in Arahsamnu, lest the high winter flood make thee weep."
    },
    11: {
      name: "Kislimu (Month of the Canopy)",
      dates: "Approx. November - December",
      lore: "Cold weather arrives, and cold northern winds blow. Barley sowing is completed. Woolen garments are spun, and the sky is often covered by a thick canopy of winter clouds.",
      proverb: "Wrap thy shoulders in heavy wool in Kislimu, for the winds from the northern mountains spare no man."
    }
  };

  // --- 2. Weather Pantheon Mapping System ---
  const pantheonDeities = {
    shamash: {
      deity: "SHAMASH",
      avatar: "☀️",
      title: "Golden Solar Reign",
      lore: "Shamash, god of divine justice and the sun, sheds his radiant golden light, warming the clay brick ziggurats and blessing the fertile Mesopotamian plains."
    },
    adad: {
      deity: "ADAD",
      avatar: "⚡",
      title: "Mighty Storm Lord",
      lore: "Adad, lord of rain and storm, rides the roaring clouds. His thunder shakes the palm trees, bringing crucial agricultural rainfall but threatening floodwaters."
    },
    ashnan: {
      deity: "ASHNAN",
      avatar: "🌾",
      title: "Gentle Barley Harvest",
      lore: "Ashnan, the benevolent goddess of grain, drapes a soft veil of silver clouds across the sky, offering gentle drizzle and dew to nourish the date palms."
    },
    tiamat: {
      deity: "TIAMAT",
      avatar: "🌪️",
      title: "Desert Simoom",
      lore: "Tiamat's primordial wind stirs the desert. The howling sandstorm (Simoom) sweeps across the valleys, painting the atmosphere in terracotta sepia dust."
    },
    nanna: {
      deity: "NANNA",
      avatar: "🌙",
      title: "Nanna's Starry Veil",
      lore: "Nanna, the silver moon god, rides across the velvet night sky, guiding merchants through the desert sands under a celestial canopy of shimmering stars."
    }
  };

  // --- 3. WMO Weather Code Translator & Theme Setter ---
  function getDeityTheme(wmoCode, windSpeed, isNight) {
    // 1. Extreme wind triggers Tiamat (Sandstorm / Simoom) regardless of condition
    if (windSpeed > 28) {
      return "tiamat";
    }

    // 2. Night override for clear/partly cloudy conditions
    if (isNight && (wmoCode === 0 || wmoCode === 1 || wmoCode === 2)) {
      return "nanna";
    }

    // 3. General WMO code translation
    switch (wmoCode) {
      case 0:  // Clear
      case 1:  // Mainly clear
        return "shamash";
        
      case 2:  // Partly cloudy
      case 3:  // Overcast
      case 45: // Fog
      case 48: // Depositing rime fog
      case 51: // Light drizzle
      case 53: // Moderate drizzle
      case 55: // Dense drizzle
      case 56: // Light freezing drizzle
      case 57: // Dense freezing drizzle
        return "ashnan";
        
      case 61: // Slight rain
      case 63: // Moderate rain
      case 65: // Heavy rain
      case 66: // Light freezing rain
      case 67: // Heavy freezing rain
      case 80: // Slight rain showers
      case 81: // Moderate rain showers
      case 82: // Violent rain showers
      case 95: // Thunderstorm
      case 96: // Thunderstorm with slight hail
      case 99: // Thunderstorm with heavy hail
        return "adad";
        
      case 71: // Slight snow fall
      case 73: // Moderate snow fall
      case 75: // Heavy snow fall
      case 77: // Snow grains
      case 85: // Slight snow showers
      case 86: // Heavy snow showers
        // Snow is extremely rare in central/southern Iraq, treated as Tiamat's frozen rage
        return "tiamat";
        
      default:
        return "shamash";
    }
  }

  const weatherDescriptions = {
    0: "Shamash's Pure Radiance",
    1: "Breezy Clear Skies",
    2: "Partly Clouded Veil",
    3: "Thick Clay Clouds",
    45: "River Fog",
    48: "Frosty River Mist",
    51: "Ashnan's Soft Dew",
    53: "Ashnan's Muted Drizzle",
    55: "Dampening Grain Drizzle",
    56: "Chilling Mist",
    57: "Freezing Drizzle",
    61: "Adad's Light Rain",
    63: "Adad's Pouring Rain",
    65: "Adad's Deluge",
    66: "Chilled Rainfall",
    67: "Freezing Torrent",
    71: "Tiamat's Cold Flurry",
    73: "Tiamat's Snow Grains",
    75: "Deep Frozen Snow",
    77: "Icy Pellets",
    80: "Sudden Cloud Burst",
    81: "Sweeping Showers",
    82: "Violent Storm Burst",
    85: "Chilling Snow Shower",
    86: "Heavy Snow Storm",
    95: "Adad's Raging Thunder",
    96: "Hail Storm of the Heavens",
    99: "Cosmic Thunderstorm"
  };

  const weatherIcons = {
    shamash: "☀️",
    adad: "⛈️",
    ashnan: "⛅",
    tiamat: "🌪️",
    nanna: "🌙"
  };

  // --- 4. Main Weather Fetching Engine ---
  async function fetchWeatherData(lat, lon, cityName, countryName, isHistoricalName = "") {
    showLoading();
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,showers,snowfall,weather_code,pressure_msl,wind_speed_10m,cloud_cover&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max&timezone=auto`;
      
      const response = await fetch(url);
      if (!response.ok) throw new Error("Could not fetch meteorological scroll.");
      
      const data = await response.json();
      
      // Determine if it is currently night at the location
      const localTimeStr = data.current.time;
      const localHour = new Date(localTimeStr).getHours();
      const isNight = localHour >= 19 || localHour < 6;

      const windSpeed = data.current.wind_speed_10m;
      const wmoCode = data.current.weather_code;
      
      // Set Theme
      activeTheme = getDeityTheme(wmoCode, windSpeed, isNight);
      setThemeClass(activeTheme);
      
      // Render Dashboard
      renderCurrentWeather(data, cityName, countryName, isNight, isHistoricalName);
      renderHourlyForecast(data);
      renderDailyForecast(data);
      updateMesopotamianCalendar(localTimeStr);
      
      // Trigger canvas particles
      initParticles(activeTheme);
      
    } catch (error) {
      showError("The gods are silent...", error.message);
    }
  }

  // --- 5. DOM Rendering Utilities ---
  function showLoading() {
    hourlyCarousel.innerHTML = '<div class="loading-state">Gazing at the stars for coordinates...</div>';
    dailyForecastList.innerHTML = '<div class="loading-state">Consulting the clay tablets...</div>';
  }

  function showError(title, subtitle) {
    const errorHTML = `
      <div class="error-state">
        <h3 class="error-title">${title}</h3>
        <p class="error-subtitle">${subtitle}</p>
      </div>
    `;
    hourlyCarousel.innerHTML = errorHTML;
    dailyForecastList.innerHTML = errorHTML;
    conditionTextEl.textContent = "The Sky is Closed";
    deityLoreEl.textContent = "The meteorological messengers have encountered a storm. Check your connections.";
  }

  function setThemeClass(theme) {
    document.body.className = `theme-${theme}`;
  }

  function renderCurrentWeather(data, cityName, countryName, isNight, isHistoricalName) {
    cityNameEl.textContent = cityName;
    countryNameEl.textContent = isHistoricalName ? `${isHistoricalName} (${countryName})` : countryName;
    
    // Datetime format
    const timeOptions = { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false };
    const dateObj = new Date(data.current.time);
    datetimeEl.textContent = `${dateObj.toLocaleDateString('en-US', timeOptions)} (Local Time)`;

    const currentTemp = Math.round(data.current.temperature_2m);
    temperatureEl.textContent = currentTemp;

    const code = data.current.weather_code;
    conditionTextEl.textContent = weatherDescriptions[code] || "Unpredictable sky";

    // Deity Lore
    const deity = pantheonDeities[activeTheme];
    deityNameEl.textContent = deity.deity;
    deityAvatarEl.textContent = deity.avatar;
    deityLoreEl.textContent = deity.lore;

    // Metrics values
    windValEl.textContent = `${data.current.wind_speed_10m} km/h`;
    humidityValEl.textContent = `${data.current.relative_humidity_2m}%`;
    
    const uvIndex = Math.round(data.daily.uv_index_max[0]);
    let uvText = "Low";
    if (uvIndex >= 8) uvText = "Extreme";
    else if (uvIndex >= 6) uvText = "Very High";
    else if (uvIndex >= 3) uvText = "Moderate";
    uvValEl.textContent = `${uvIndex} (${uvText})`;

    pressureValEl.textContent = `${Math.round(data.current.pressure_msl)} hPa`;
    cloudsValEl.textContent = `${data.current.cloud_cover}%`;
    
    const rainChance = data.daily.precipitation_probability_max[0];
    rainChanceValEl.textContent = `${rainChance}%`;
  }

  function renderHourlyForecast(data) {
    hourlyCarousel.innerHTML = "";
    
    // We render 24 hours starting from the current hour
    const now = new Date();
    const currentHourISO = now.toISOString().substring(0, 13) + ":00";
    
    let startIndex = data.hourly.time.findIndex(t => t.startsWith(currentHourISO));
    if (startIndex === -1) startIndex = 0;
    
    const timeLimit = Math.min(startIndex + 24, data.hourly.time.length);
    
    for (let i = startIndex; i < timeLimit; i++) {
      const timeStr = data.hourly.time[i];
      const tempVal = Math.round(data.hourly.temperature_2m[i]);
      const code = data.hourly.weather_code[i];
      const popVal = data.hourly.precipitation_probability[i];
      
      const hourDate = new Date(timeStr);
      const hourString = hourDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
      
      const isNightHour = hourDate.getHours() >= 19 || hourDate.getHours() < 6;
      const hourlyTheme = getDeityTheme(code, 10, isNightHour);
      const icon = weatherIcons[hourlyTheme] || "☀️";
      
      const card = document.createElement('div');
      card.className = "hourly-card";
      
      card.innerHTML = `
        <span class="hourly-time">${hourString}</span>
        <span class="hourly-icon" aria-hidden="true">${icon}</span>
        <span class="hourly-temp">${tempVal}°</span>
        <span class="hourly-rain-pop" ${popVal > 0 ? '' : 'style="opacity:0;"'}>💧 ${popVal}%</span>
      `;
      hourlyCarousel.appendChild(card);
    }
  }

  function renderDailyForecast(data) {
    dailyForecastList.innerHTML = "";
    
    const dayOptions = { weekday: 'long' };
    const dateOptions = { month: 'short', day: 'numeric' };
    
    for (let i = 0; i < 7; i++) {
      const dateStr = data.daily.time[i];
      const code = data.daily.weather_code[i];
      const maxTemp = Math.round(data.daily.temperature_2m_max[i]);
      const minTemp = Math.round(data.daily.temperature_2m_min[i]);
      const popVal = data.daily.precipitation_probability_max[i];
      
      const dayDate = new Date(dateStr);
      const dayName = i === 0 ? "Today" : dayDate.toLocaleDateString('en-US', dayOptions);
      const formattedDate = dayDate.toLocaleDateString('en-US', dateOptions);
      
      const dailyTheme = getDeityTheme(code, 10, false);
      const icon = weatherIcons[dailyTheme] || "☀️";
      const deityName = pantheonDeities[dailyTheme]?.deity || "SHAMASH";
      
      const row = document.createElement('div');
      row.className = "daily-row";
      
      row.innerHTML = `
        <div class="daily-date-group">
          <span class="daily-day-name">${dayName}</span>
          <span class="daily-calendar-date">${formattedDate}</span>
        </div>
        <div class="daily-deity-indicator">
          <span class="daily-row-icon" aria-hidden="true">${icon}</span>
          <span class="daily-deity-text">${deityName}</span>
        </div>
        <div class="daily-precip-chance">
          <span ${popVal > 10 ? '' : 'style="opacity:0;"'}>💧 ${popVal}%</span>
        </div>
        <div class="daily-temp-range">
          <span class="daily-temp-max">${maxTemp}°</span>
          <span class="daily-temp-min">${minTemp}°</span>
        </div>
      `;
      dailyForecastList.appendChild(row);
    }
  }

  function updateMesopotamianCalendar(localTimeISO) {
    const localDate = new Date(localTimeISO);
    const monthIndex = localDate.getMonth(); // 0 = Jan, 11 = Dec
    
    const calendar = babylonianCalendar[monthIndex];
    if (calendar) {
      babylonianMonthNameEl.textContent = calendar.name;
      babylonianMonthDatesEl.textContent = calendar.dates;
      loreCalendarTextEl.textContent = calendar.lore;
      loreProverbTextEl.textContent = `"${calendar.proverb}"`;
    }
  }

  // --- 6. Autocomplete Geocoding Search Engine ---
  async function searchCities(query) {
    if (!query || query.length < 2) {
      hideSuggestions();
      return;
    }
    
    try {
      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=en&format=json`);
      if (!response.ok) throw new Error();
      
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        currentSuggestions = data.results;
        renderSuggestions(data.results);
      } else {
        currentSuggestions = [];
        suggestionsList.innerHTML = '<li style="cursor:default; text-align:center;">The search scrolls are empty...</li>';
        suggestionsList.style.display = "block";
      }
    } catch (e) {
      currentSuggestions = [];
      hideSuggestions();
    }
  }

  function renderSuggestions(results) {
    suggestionsList.innerHTML = "";
    highlightedSuggestionIdx = -1;
    
    results.forEach((city, index) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.setAttribute('id', `suggestion-opt-${index}`);
      li.dataset.index = index;
      
      const adminArea = [city.admin1, city.country].filter(Boolean).join(", ");
      
      li.innerHTML = `
        <span class="suggestion-name">${city.name}</span>
        <span class="suggestion-admin">${adminArea}</span>
      `;
      
      li.addEventListener('click', () => {
        selectSuggestion(index);
      });
      
      suggestionsList.appendChild(li);
    });
    
    suggestionsList.style.display = "block";
  }

  function selectSuggestion(index) {
    const city = currentSuggestions[index];
    if (!city) return;
    
    // De-activate chips
    cityChips.forEach(chip => chip.classList.remove('active'));
    
    const lat = city.latitude;
    const lon = city.longitude;
    const name = city.name;
    const country = city.country;
    
    searchInput.value = `${name}, ${country}`;
    hideSuggestions();
    clearSearchBtn.style.display = "block";
    
    fetchWeatherData(lat, lon, name, country);
  }

  function hideSuggestions() {
    suggestionsList.style.display = "none";
    suggestionsList.innerHTML = "";
    highlightedSuggestionIdx = -1;
  }

  // --- 7. Event Listeners ---
  
  // Search Inputs
  searchInput.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    if (val.length > 0) {
      clearSearchBtn.style.display = "block";
    } else {
      clearSearchBtn.style.display = "none";
    }

    clearTimeout(searchDebounceTimeout);
    searchDebounceTimeout = setTimeout(() => {
      searchCities(val);
    }, 350);
  });

  // Search Keyboard Navigation
  searchInput.addEventListener('keydown', (e) => {
    const items = suggestionsList.querySelectorAll('li[role="option"]');
    
    if (suggestionsList.style.display === "block" && items.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        highlightedSuggestionIdx = (highlightedSuggestionIdx + 1) % items.length;
        updateSuggestionHighlight(items);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        highlightedSuggestionIdx = (highlightedSuggestionIdx - 1 + items.length) % items.length;
        updateSuggestionHighlight(items);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (highlightedSuggestionIdx > -1) {
          selectSuggestion(highlightedSuggestionIdx);
        } else {
          // Default select the first suggestion
          selectSuggestion(0);
        }
      } else if (e.key === "Escape") {
        hideSuggestions();
      }
    }
  });

  function updateSuggestionHighlight(items) {
    items.forEach((item, idx) => {
      if (idx === highlightedSuggestionIdx) {
        item.classList.add('highlighted');
        searchInput.setAttribute('aria-activedescendant', item.id);
      } else {
        item.classList.remove('highlighted');
      }
    });
  }

  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = "";
    clearSearchBtn.style.display = "none";
    hideSuggestions();
    searchInput.focus();
  });

  // Close suggestions when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#weather-search-container')) {
      hideSuggestions();
    }
  });

  // Quick select chips
  cityChips.forEach(chip => {
    chip.addEventListener('click', () => {
      cityChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      
      const city = chip.dataset.city;
      const historical = chip.dataset.historical;
      const lat = parseFloat(chip.dataset.lat);
      const lon = parseFloat(chip.dataset.lon);
      
      searchInput.value = "";
      clearSearchBtn.style.display = "none";
      hideSuggestions();
      
      fetchWeatherData(lat, lon, chip.querySelector('.chip-title').textContent, "Iraq", historical);
    });
  });


  // --- 8. HTML5 Canvas Atmospheric Particle Engine ---
  
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles(activeTheme);
  }

  window.addEventListener('resize', () => {
    // Throttled resize
    clearTimeout(window.resizeParticlesTimeout);
    window.resizeParticlesTimeout = setTimeout(() => {
      resizeCanvas();
    }, 200);
  });

  class Particle {
    constructor(theme, width, height) {
      this.theme = theme;
      this.canvasWidth = width;
      this.canvasHeight = height;
      this.reset();
    }

    reset() {
      if (this.theme === "shamash") {
        // Floating golden solar dust
        this.x = Math.random() * this.canvasWidth;
        this.y = Math.random() * this.canvasHeight;
        this.size = Math.random() * 2.5 + 0.8;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = -Math.random() * 0.6 - 0.2;
        this.alpha = Math.random() * 0.4 + 0.1;
        this.glow = true;
      }
      else if (this.theme === "adad") {
        // Rain droplets
        this.x = Math.random() * this.canvasWidth;
        this.y = -20 - Math.random() * 100;
        this.size = Math.random() * 1.5 + 1; // actually thickness
        this.length = Math.random() * 25 + 15;
        this.speedX = -Math.random() * 2 - 1.5; // windy diagonal fall
        this.speedY = Math.random() * 12 + 10;
        this.alpha = Math.random() * 0.35 + 0.15;
      }
      else if (this.theme === "ashnan") {
        // Floating cloud mist particles
        this.x = -150 - Math.random() * 200;
        this.y = Math.random() * this.canvasHeight;
        this.size = Math.random() * 80 + 60; // Huge soft circles
        this.speedX = Math.random() * 0.35 + 0.1;
        this.speedY = (Math.random() - 0.5) * 0.15;
        this.alpha = Math.random() * 0.08 + 0.02;
      }
      else if (this.theme === "tiamat") {
        // Swirling dust storm sand particles
        this.x = this.canvasWidth + 20 + Math.random() * 100;
        this.y = Math.random() * this.canvasHeight;
        this.size = Math.random() * 4 + 1.2;
        this.speedX = -Math.random() * 4 - 3;
        this.speedY = (Math.random() - 0.5) * 2;
        this.alpha = Math.random() * 0.3 + 0.1;
        this.wobble = Math.random() * 0.1;
      }
      else if (this.theme === "nanna") {
        // Twinkling stars
        this.x = Math.random() * this.canvasWidth;
        this.y = Math.random() * this.canvasHeight * 0.7; // mostly upper sky
        this.size = Math.random() * 1.8 + 0.5;
        this.alpha = Math.random() * 0.7 + 0.2;
        this.twinkleSpeed = Math.random() * 0.02 + 0.005;
        this.twinkleDirection = Math.random() > 0.5 ? 1 : -1;
      }
    }

    update() {
      if (this.theme === "shamash") {
        this.y += this.speedY;
        this.x += this.speedX;
        if (this.y < -10) this.reset();
      }
      else if (this.theme === "adad") {
        this.y += this.speedY;
        this.x += this.speedX;
        if (this.y > this.canvasHeight || this.x < -20) this.reset();
      }
      else if (this.theme === "ashnan") {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x > this.canvasWidth + 150) this.reset();
      }
      else if (this.theme === "tiamat") {
        this.x += this.speedX;
        this.y += this.speedY + Math.sin(this.x * this.wobble) * 0.3;
        if (this.x < -10) this.reset();
      }
      else if (this.theme === "nanna") {
        this.alpha += this.twinkleSpeed * this.twinkleDirection;
        if (this.alpha > 0.95 || this.alpha < 0.15) {
          this.twinkleDirection *= -1;
        }
      }
    }

    draw() {
      ctx.beginPath();
      if (this.theme === "shamash") {
        // Golden solar dust
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(251, 191, 36, ${this.alpha})`;
        ctx.shadowBlur = 4;
        ctx.shadowColor = "rgba(251, 191, 36, 0.4)";
        ctx.fill();
      }
      else if (this.theme === "adad") {
        // Rain line
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + this.speedX * 1.5, this.y + this.length);
        ctx.strokeStyle = `rgba(186, 230, 253, ${this.alpha})`;
        ctx.lineWidth = this.size;
        ctx.stroke();
      }
      else if (this.theme === "ashnan") {
        // Muted cloud dust
        let grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
        grad.addColorStop(0, `rgba(226, 232, 240, ${this.alpha})`);
        grad.addColorStop(1, 'rgba(226, 232, 240, 0)');
        ctx.fillStyle = grad;
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
      else if (this.theme === "tiamat") {
        // Swirling dry dust circles
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(251, 146, 60, ${this.alpha})`;
        ctx.fill();
      }
      else if (this.theme === "nanna") {
        // Shimmering star
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(254, 240, 138, ${this.alpha})`;
        ctx.shadowBlur = 3;
        ctx.shadowColor = "rgba(254, 240, 138, 0.5)";
        ctx.fill();
      }
      ctx.shadowBlur = 0; // Clear shadows
    }
  }

  function initParticles(theme) {
    particlesArray = [];
    let count = 60;
    
    if (theme === "adad") count = 100;
    else if (theme === "tiamat") count = 140;
    else if (theme === "ashnan") count = 15;
    else if (theme === "nanna") count = 75;

    for (let i = 0; i < count; i++) {
      particlesArray.push(new Particle(theme, canvas.width, canvas.height));
    }
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Adad lightning flash overlay
    if (activeTheme === "adad" && Math.random() < 0.003) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    
    particlesArray.forEach(p => {
      p.update();
      p.draw();
    });
    
    particleAnimationId = requestAnimationFrame(animateParticles);
  }

  // --- 9. Initial Load Execution ---
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  // Default loading: Babylon (lat: 32.4833, lon: 44.4333)
  fetchWeatherData(32.4833, 44.4333, "Babylon", "Iraq", "Bābil / Babylon");
  animateParticles();

});
