RealWeather - Weather App with API Integration

Author: Nurbol K., group CSC-25

About
A simple website that shows the current weather in any city.
Design: RealWeather (Figma) https://www.figma.com/community/plugin/1381540434278081469/realweather

Features
- Search weather by city name
- Temperature in Celsius, date, city and sky condition
- Hold FIND (or right-click it) to open saved cities: add, choose, delete
- Three card themes: Classic, Light, Dark
- Error messages for unknown city or no internet
- Works on phone and computer

Installation
1. git clone https://github.com/forsultandron-create/Weather-App-with-A.git
2. cd Weather-App-with-A
No packages and no API key are needed.

How to run
Open index.html in a browser (internet is required).
Or run: python -m http.server 8000 and open http://localhost:8000

API
Open-Meteo (https://open-meteo.com)
1. Geocoding API turns the city name into coordinates.
2. Forecast API returns the current temperature and weather code.

Files
index.html - page structure
style.css - design
script.js - API requests and logic
site icon is built into index.html

Live site
https://forsultandron-create.github.io/Weather-App-with-A/
