# SkyPulse — Weather Dashboard

A responsive, client-side weather dashboard built with HTML, CSS and vanilla JavaScript.

## Features
- Search weather by city name.
- Uses Fetch API with `async`/`await`.
- Gets city coordinates from Open-Meteo Geocoding API.
- Gets current weather from Open-Meteo Forecast API.
- Displays temperature, feels-like temperature, humidity, wind speed, precipitation and conditions.
- Refreshes the selected city's weather every 10 minutes and when returning to the tab.
- Shows a live clock in the searched city's local time zone.
- Uses the supplied night-sky image at night, with stars visible during snowfall too.
- Uses the supplied sunny-sky image during sunny daytime, preserving its natural sun rays.
- Uses the supplied snowy landscape during daytime snow or cold weather below 10°C, with layered falling flakes.
- Adds drifting night clouds and occasional animated shooting stars.
- Uses transform-based night animations to keep motion lightweight and smooth.
- Changes colors and animated background effects for sunny, rainy, snowy, cold, cloudy and stormy conditions.
- Parses nested JSON and renders results dynamically.
- Handles unknown cities, HTTP failures and network errors.
- Responsive layout and accessible status messages.

## Run locally
1. Extract this ZIP.
2. Open `Task4_Weather_Dashboard` in VS Code.
3. Open `index.html` with Live Server (recommended) or a modern browser.
4. Internet access is required for live weather data.

## APIs
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`

No API key is required for this educational project. Check Open-Meteo's current terms and attribution requirements before public or commercial use.

## Concepts demonstrated
Fetch API, async/await, try/catch/finally, HTTP status validation, JSON parsing, dynamic DOM rendering and form event handling.
