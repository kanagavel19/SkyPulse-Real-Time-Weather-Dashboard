const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

const form = document.querySelector("#search-form");
const input = document.querySelector("#city-input");
const button = document.querySelector("#search-button");
const status = document.querySelector("#status");
const card = document.querySelector("#weather-card");
let currentPlace = null;
let refreshTimer = null;
let clockTimer = null;
let currentTimezone = null;

const weatherCodes = {
  0:["Clear sky","☀️"],1:["Mainly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],
  45:["Fog","🌫️"],48:["Rime fog","🌫️"],51:["Light drizzle","🌦️"],53:["Moderate drizzle","🌦️"],55:["Dense drizzle","🌧️"],
  56:["Light freezing drizzle","🌧️"],57:["Dense freezing drizzle","🌧️"],61:["Slight rain","🌦️"],63:["Moderate rain","🌧️"],65:["Heavy rain","🌧️"],
  66:["Light freezing rain","🌧️"],67:["Heavy freezing rain","🌧️"],71:["Slight snow","🌨️"],73:["Moderate snow","🌨️"],75:["Heavy snow","❄️"],
  77:["Snow grains","🌨️"],80:["Slight rain showers","🌦️"],81:["Moderate rain showers","🌧️"],82:["Violent rain showers","⛈️"],
  85:["Slight snow showers","🌨️"],86:["Heavy snow showers","❄️"],95:["Thunderstorm","⛈️"],96:["Thunderstorm with hail","⛈️"],99:["Thunderstorm with heavy hail","⛈️"]
};

function setStatus(message, type = "") {
  status.textContent = message;
  status.className = `status ${type}`.trim();
}

function localTime(timezone) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      weekday:"long", hour:"numeric", minute:"2-digit", second:"2-digit", timeZone:timezone
    }).format(new Date());
  } catch {
    return "Unavailable";
  }
}

function updateLocalClock() {
  if (!currentTimezone) return;
  document.querySelector("#local-time").textContent = `Local time · ${localTime(currentTimezone)}`;
}

async function findCity(city) {
  const url = new URL(GEOCODING_URL);
  url.search = new URLSearchParams({name:city,count:"1",language:"en",format:"json"});
  const response = await fetch(url);
  if (!response.ok) throw new Error(`City search failed (HTTP ${response.status}). Try again.`);
  const data = await response.json();
  if (!data.results?.length) throw new Error("City not found. Check the spelling and try again.");
  return data.results[0];
}

async function fetchWeather(latitude, longitude) {
  const url = new URL(WEATHER_URL);
  url.search = new URLSearchParams({
    latitude:String(latitude),
    longitude:String(longitude),
    current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
    timezone:"auto"
  });
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Weather request failed (HTTP ${response.status}). Try again.`);
  const data = await response.json();
  if (!data.current) throw new Error("Weather data is unavailable for this location right now.");
  return data;
}

function renderWeather(place, data) {
  const current = data.current;
  const [description, daytimeIcon] = weatherCodes[current.weather_code] || ["Conditions unavailable","🌡️"];
  const icon = !current.is_day && current.weather_code <= 1 ? "🌙" : daytimeIcon;
  const theme = getWeatherTheme(current.weather_code, current.temperature_2m, current.is_day);
  const location = [place.name,place.admin1,place.country].filter(Boolean)
    .filter((value,index,array)=>array.indexOf(value)===index).join(", ");

  document.body.dataset.weather = theme;
  document.body.dataset.time = current.is_day ? "day" : "night";
  currentTimezone = data.timezone;
  document.querySelector("#city-name").textContent = location;
  updateLocalClock();
  if (!clockTimer) clockTimer = setInterval(updateLocalClock,1000);
  document.querySelector("#weather-icon").textContent = icon;
  document.querySelector("#temperature").textContent = Math.round(current.temperature_2m);
  document.querySelector("#condition").textContent = description;
  document.querySelector("#feels-like").textContent = `Feels like ${Math.round(current.apparent_temperature)}°C`;
  document.querySelector("#humidity").textContent = current.relative_humidity_2m;
  document.querySelector("#wind").textContent = Math.round(current.wind_speed_10m);
  document.querySelector("#rain").textContent = Number(current.precipitation).toFixed(1);
  document.querySelector("#day-state").textContent = current.is_day ? "☀ Daytime" : "☾ Night-time";
  document.querySelector("#observed-at").textContent = `Observation: ${current.time.replace("T"," ")} (${data.timezone})`;
  card.hidden = false;
}

function getWeatherTheme(code, temperature, isDay) {
  if (code >= 95) return "storm";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 51 && code <= 67 || code >= 80 && code <= 82) return "rain";
  if (temperature < 10) return "cold";
  if (code <= 1 && !isDay) return "clear-night";
  if (code <= 1 && isDay) return "sunny";
  return "cloudy";
}

async function searchWeather(cityName) {
  const city = cityName.trim();
  if (!city) { setStatus("Please enter a city name.","error"); input.focus(); return; }

  button.disabled = true;
  button.textContent = "Searching…";
  card.hidden = true;
  setStatus(`Finding current weather for ${city}…`);

  try {
    const place = await findCity(city);
    const weather = await fetchWeather(place.latitude,place.longitude);
    currentPlace = place;
    renderWeather(place,weather);
    setStatus(`Showing the latest available weather for ${place.name}.`,"success");
    if (refreshTimer) clearInterval(refreshTimer);
    refreshTimer = setInterval(refreshWeather,10 * 60 * 1000);
  } catch (error) {
    console.error("Weather lookup failed:",error);
    const message = error instanceof TypeError
      ? "Network error. Check your internet connection and try again."
      : (error.message || "Something went wrong. Please try again.");
    setStatus(message,"error");
  } finally {
    button.disabled = false;
    button.textContent = "Search →";
  }
}

async function refreshWeather() {
  if (!currentPlace || document.hidden) return;
  try {
    const weather = await fetchWeather(currentPlace.latitude,currentPlace.longitude);
    renderWeather(currentPlace,weather);
    setStatus(`Weather refreshed for ${currentPlace.name}.`,"success");
  } catch (error) {
    console.error("Weather refresh failed:",error);
    setStatus("The latest refresh failed. Showing the previous weather data.","error");
  }
}

document.addEventListener("visibilitychange",()=>{
  if (!document.hidden) refreshWeather();
});

form.addEventListener("submit",event=>{
  event.preventDefault();
  searchWeather(input.value);
});

// Load a useful default city when the app opens.
input.value = "Chennai";
searchWeather("Chennai");
