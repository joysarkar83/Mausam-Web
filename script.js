const bg = document.querySelector('.bg');
const searchForm = document.querySelector('#searchForm');
const searchWrapper = document.querySelector('.search-wrapper');
const searchbox = document.querySelector('#searchbox');
const suggestionsList = document.querySelector('#suggestions');

const currTemp = document.querySelector('#currTemp');
const tempDesc = document.querySelector('#tempDesc');
const place = document.querySelector('#location');
const feelsLike = document.querySelector('#feelsLike');
const pressure = document.querySelector('#pressure');
const wind = document.querySelector('#wind');
const humidity = document.querySelector('#humidity');
const maxTemp = document.querySelector('#maxTemp');
const minTemp = document.querySelector('#minTemp');
const cityTime = document.querySelector('#cityTime');

const API_KEY = (typeof CONFIG !== 'undefined' && CONFIG.API_KEY) ? CONFIG.API_KEY : '';
const URL1 = `https://api.openweathermap.org/data/2.5/weather?units=metric&appid=${API_KEY}&q=`;
const URL2 = `https://api.openweathermap.org/data/2.5/forecast?units=metric&appid=${API_KEY}&q=`;
const GEO_URL = `https://api.openweathermap.org/geo/1.0/direct?limit=5&appid=${API_KEY}&q=`;

async function fetchWeatherJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
    }
    return response.json();
}

async function getLiveData(url1) {
    try {
        const data = await fetchWeatherJson(url1);
        triggerLiveChanges(data);
    } catch (err) {
        console.error("Unable to fetch live data!", err);
        searchBarError();
    }
}

async function getFutureData(url2) {
    try {
        const data = await fetchWeatherJson(url2);
        triggerFutureChanges(data);
    } catch (err) {
        console.error("Unable to fetch future data!", err);
        searchBarError();
    }
}

const getWeatherAssetName = (code) => {
    const num = Number(code);
    if (!num) return null;
    if (num === 800) return 'clear';
    if (num >= 200 && num <= 299) return 'thunderstorm';
    if (num >= 300 && num <= 599) return 'rain';
    if (num >= 600 && num <= 699) return 'snow';
    if (num >= 700 && num <= 799) return 'fog';
    if (num >= 801 && num <= 899) return 'cloud';
    return null;
};

const changeBG = (val) => {
    const asset = getWeatherAssetName(val);
    if (asset) {
        bg.setAttribute('src', `Resources/Videos/${asset}.mp4`);
    }
};

const changeIMG = (code, elem) => {
    const asset = getWeatherAssetName(code);
    if (asset) {
        elem.setAttribute('src', `Resources/SVGs/${asset}.png`);
    } else {
        elem.removeAttribute('src');
    }
};

const changeTemp = (val) => currTemp.innerText = Math.round(val) + "°C";
const changeTempDesc = (val) => tempDesc.innerText = val ? val[0].toUpperCase() + val.slice(1) : "";
const changeLocation = (val1, val2) => place.innerText = `${val1}, ${val2}`;
const changeFeelsLike = (val) => feelsLike.innerText = val + "°C";
const changePressure = (val) => pressure.innerText = val + ' hPa';
const changeWind = (val) => wind.innerText = val + ' m/s';
const changeHumidity = (val) => humidity.innerText = val + '%';
const changeMaxTemp = (val) => maxTemp.innerText = val + "°C";
const changeMinTemp = (val) => minTemp.innerText = val + "°C";
const changeCityTime = (unixUTC, timezoneOffset) => {
    const localTimestamp = (unixUTC + timezoneOffset) * 1000;
    const localTime = new Date(localTimestamp);
    const timeStr = localTime.toISOString().substring(11, 16);
    cityTime.innerText = timeStr;
};

const changeHour = (hours) => {
    for (let i = 0; i < 5; i++) {
        document.querySelector(`#hour${i + 1}`).innerText = hours[i] ?? "--";
    }
};
const changeHourlyTemp = (hourlyTemp) => {
    for (let i = 0; i < 5; i++) {
        const temp = hourlyTemp[i];
        document.querySelector(`#h${i + 1}`).innerText = (temp !== null && temp !== undefined) ? `${temp}°C` : "--";
    }
};
const changeHourlyImg = (hourlyTempCodes) => {
    for (let i = 0; i < 5; i++) {
        changeIMG(hourlyTempCodes[i], document.querySelector(`#h-img${i + 1}`));
    }
};
const changeDate = (dates) => {
    for (let i = 0; i < 5; i++) {
        document.querySelector(`#date${i + 1}`).innerText = dates[i] ?? "--";
    }
};
const changeDailyTemp = (dailyTemp) => {
    for (let i = 0; i < 5; i++) {
        const temp = dailyTemp[i];
        document.querySelector(`#d${i + 1}`).innerText = (temp !== null && temp !== undefined) ? `${temp}°C` : "--";
    }
};
const changeDailyImg = (dailyTempCodes) => {
    for (let i = 0; i < 5; i++) {
        changeIMG(dailyTempCodes[i], document.querySelector(`#d-img${i + 1}`));
    }
};

const getDominantCode = (codes) => {
    const counts = new Map();
    let bestCode = null;
    let bestCount = 0;
    for (const code of codes) {
        const nextCount = (counts.get(code) || 0) + 1;
        counts.set(code, nextCount);
        if (nextCount > bestCount) {
            bestCount = nextCount;
            bestCode = code;
        }
    }
    return bestCode;
};

const triggerLiveChanges = (liveData) => {
    changeTemp(liveData.main.temp);
    changeTempDesc(liveData.weather[0].description);
    changeFeelsLike(liveData.main.feels_like);
    changePressure(liveData.main.pressure);
    changeWind(liveData.wind.speed);
    changeHumidity(liveData.main.humidity);
    changeMaxTemp(liveData.main.temp_max);
    changeMinTemp(liveData.main.temp_min);
    changeCityTime(liveData.dt, liveData.timezone);
    changeBG(liveData.weather[0].id);
    changeLocation(liveData.name, liveData.sys.country);
};

const triggerFutureChanges = (futureData) => {
    // ---------- HOURLY FORECAST ----------
    const timezoneOffset = futureData.city.timezone;
    const currentUTC = Math.floor(Date.now() / 1000);
    const cityCurrentTime = currentUTC + timezoneOffset;
    const futureList = futureData.list.filter(item => (item.dt + timezoneOffset) >= cityCurrentTime);
    const nextFive = futureList.slice(0, 5);

    const hours = [], hourlyTemp = [], hourlyTempCodes = [];

    nextFive.forEach(entry => {
        const utcTime = new Date((entry.dt + timezoneOffset) * 1000);
        const hour = utcTime.getUTCHours().toString().padStart(2, "0");
        const minutes = utcTime.getUTCMinutes().toString().padStart(2, "0");
        hours.push(`${hour}:${minutes}`);
        hourlyTemp.push(Math.round(entry.main.temp));
        hourlyTempCodes.push(entry.weather[0].id);
    });

    changeHour(hours);
    changeHourlyTemp(hourlyTemp);
    changeHourlyImg(hourlyTempCodes);

    // ---------- DAILY FORECAST ----------
    const dailyAggregates = {};
    const todayKey = new Date(cityCurrentTime * 1000).toISOString().slice(0, 10);

    for (const forecastItem of futureData.list) {
        const forecastDate = new Date((forecastItem.dt + timezoneOffset) * 1000).toISOString().slice(0, 10);
        if (!dailyAggregates[forecastDate]) {
            dailyAggregates[forecastDate] = { sum: 0, count: 0, codes: [] };
        }
        dailyAggregates[forecastDate].sum += forecastItem.main.temp;
        dailyAggregates[forecastDate].count++;
        dailyAggregates[forecastDate].codes.push(forecastItem.weather[0].id);
    }

    const allDates = Object.keys(dailyAggregates).sort();
    const futureDates = allDates.filter(dateKey => dateKey > todayKey);
    const targetDates = (futureDates.length >= 5 ? futureDates : allDates).slice(0, 5);

    const dailyAvgTemps = [], formattedDates = [], dailyTempCodes = [];
    targetDates.forEach(dateKey => {
        const aggregate = dailyAggregates[dateKey];
        if (aggregate && aggregate.count > 0) {
            const avg = parseFloat((aggregate.sum / aggregate.count).toFixed(2));
            dailyAvgTemps.push(avg);
            dailyTempCodes.push(getDominantCode(aggregate.codes));
        } else {
            dailyAvgTemps.push(null);
            dailyTempCodes.push(null);
        }
        formattedDates.push(`${dateKey.slice(8, 10)}/${dateKey.slice(5, 7)}`);
    });

    changeDate(formattedDates);
    changeDailyTemp(dailyAvgTemps);
    changeDailyImg(dailyTempCodes);
};

const searchBarError = () => {
    searchbox.classList.add('error');
    setTimeout(() => searchbox.classList.remove('error'), 1000);
};

const defaultCity = "Kolkata";
async function main(city = defaultCity) {
    const trimmedCity = city.trim();
    if (!trimmedCity) {
        searchBarError();
        return;
    }
    if (!API_KEY) {
        console.error("Missing OpenWeatherMap API key. Copy config.example.js to config.js and add your key.");
        searchBarError();
        return;
    }
    const encodedCity = encodeURIComponent(trimmedCity);
    getLiveData(URL1 + encodedCity);
    getFutureData(URL2 + encodedCity);
}

async function initWeather() {
    if (!API_KEY) {
        console.error("Missing OpenWeatherMap API key. Copy config.example.js to config.js and add your key.");
        return;
    }
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(successCallback, errorCallback);
    } else {
        console.log("Geolocation not supported, using default city.");
        main(defaultCity);
    }
}

function fetchWeatherByCoords(lat, lon) {
    const url1 = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
    const url2 = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;

    getLiveData(url1);
    getFutureData(url2);
}

async function successCallback(position) {
    fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
}

function errorCallback(error) {
    console.warn("Location access denied or unavailable:", error.message);
    main(defaultCity);
}

// ---------- LOCATION RECOMMENDATIONS ----------
let currentSuggestions = [];
let activeSuggestionIndex = -1;
let geoDebounceTimer = null;
let geoAbortController = null;

function hideSuggestions() {
    currentSuggestions = [];
    activeSuggestionIndex = -1;
    suggestionsList.innerHTML = '';
    suggestionsList.hidden = true;
    searchbox.setAttribute('aria-expanded', 'false');
}

function formatLocationLabel(placeItem) {
    return [placeItem.name, placeItem.state, placeItem.country].filter(Boolean).join(', ');
}

function selectSuggestion(index) {
    const chosen = currentSuggestions[index];
    if (!chosen) return;
    searchbox.value = formatLocationLabel(chosen);
    hideSuggestions();
    fetchWeatherByCoords(chosen.lat, chosen.lon);
}

function updateActiveSuggestion() {
    const items = suggestionsList.querySelectorAll('.suggestion-item');
    items.forEach((item, idx) => {
        const isActive = idx === activeSuggestionIndex;
        item.classList.toggle('active', isActive);
        item.setAttribute('aria-selected', String(isActive));
    });
}

function renderSuggestions(places) {
    suggestionsList.innerHTML = '';
    currentSuggestions = places;
    activeSuggestionIndex = -1;

    if (places.length === 0) {
        hideSuggestions();
        return;
    }

    places.forEach((placeItem, index) => {
        const li = document.createElement('li');
        li.className = 'suggestion-item';
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', 'false');

        const nameSpan = document.createElement('span');
        nameSpan.textContent = placeItem.name;

        const subSpan = document.createElement('span');
        subSpan.className = 'suggestion-sub';
        subSpan.textContent = [placeItem.state, placeItem.country].filter(Boolean).join(', ');

        li.appendChild(nameSpan);
        li.appendChild(subSpan);

        li.addEventListener('mousedown', (event) => {
            event.preventDefault();
            selectSuggestion(index);
        });

        suggestionsList.appendChild(li);
    });

    suggestionsList.hidden = false;
    searchbox.setAttribute('aria-expanded', 'true');
}

async function fetchLocationSuggestions(query) {
    if (!API_KEY) return;
    if (geoAbortController) {
        geoAbortController.abort();
    }
    geoAbortController = new AbortController();

    try {
        const response = await fetch(GEO_URL + encodeURIComponent(query), {
            signal: geoAbortController.signal
        });
        if (!response.ok) return;
        const data = await response.json();

        const seen = new Set();
        const unique = data.filter((item) => {
            const key = `${item.name}|${item.state || ''}|${item.country}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });

        renderSuggestions(unique);
    } catch (err) {
        if (err.name !== 'AbortError') {
            console.error("Unable to fetch location suggestions!", err);
        }
    }
}

searchbox.addEventListener('input', () => {
    clearTimeout(geoDebounceTimer);
    const query = searchbox.value.trim();

    if (query.length < 2) {
        if (geoAbortController) geoAbortController.abort();
        hideSuggestions();
        return;
    }

    geoDebounceTimer = setTimeout(() => {
        fetchLocationSuggestions(query);
    }, 300);
});

searchbox.addEventListener('keydown', (event) => {
    if (suggestionsList.hidden || currentSuggestions.length === 0) return;

    if (event.key === 'ArrowDown') {
        event.preventDefault();
        activeSuggestionIndex = (activeSuggestionIndex + 1) % currentSuggestions.length;
        updateActiveSuggestion();
    } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        activeSuggestionIndex = (activeSuggestionIndex - 1 + currentSuggestions.length) % currentSuggestions.length;
        updateActiveSuggestion();
    } else if (event.key === 'Enter' && activeSuggestionIndex >= 0) {
        event.preventDefault();
        selectSuggestion(activeSuggestionIndex);
    } else if (event.key === 'Escape') {
        hideSuggestions();
    }
});

document.addEventListener('click', (event) => {
    if (!searchWrapper.contains(event.target)) {
        hideSuggestions();
    }
});

searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    hideSuggestions();
    main(searchbox.value);
});
window.addEventListener('load', initWeather);
