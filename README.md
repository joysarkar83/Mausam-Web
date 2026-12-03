# Mausam-Web 🌦️

Mausam-Web is a lightweight weather web application that allows users to search for real-time weather information of any city.  
The project is built using **vanilla HTML, CSS, and JavaScript**, focusing on API integration and DOM manipulation.

🔗 Live Demo: https://mausam-webapp.vercel.app

---

## 🚀 Features

- Search weather details by **city name** with live **location recommendations**
- Automatic **geolocation** detection on load (with fallback)
- Displays:
  - Temperature
  - Weather condition (Dynamic Background)
  - Pressure
  - Wind Speed
  - Humidity
  - Hourly Forecast
  - Upcoming 5 Days Forecast
  - Maximum & Minimum Temperature
- Real-time data fetched using a weather API
- Clean and responsive UI
- No frameworks — pure frontend fundamentals

---

## 📸 Screenshot
![Homepage Screenshot 1](Resources/Overview/overview1.png)
![Homepage Screenshot 2](Resources/Overview/overview2.png)

---

## 🧠 What This Project Demonstrates

- Fetching data from an **external REST API**
- Handling **asynchronous JavaScript** using `fetch()`
- Parsing and displaying JSON data dynamically
- DOM manipulation based on user input
- Error handling for invalid city names

---

## 🛠️ Tech Stack

| Technology | Usage |
|----------|-------|
| HTML | Page structure |
| CSS | Styling & layout |
| JavaScript | Logic, API calls, DOM updates |

---

## 📂 Project Structure

```
Mausam-Web/
├── api/
│   └── weather.js
├── Resources/
├── index.html
├── style.css
├── script.js
└── .env.example
```
---

## ⚙️ How to Run Locally
1. Clone the repository:
```
git clone https://github.com/joysarkar83/Mausam-Web.git
```
2. Generate your own API key from: https://openweathermap.org/api
3. Copy `.env.example` to `.env.local` and add your API key:
```
OPENWEATHER_API_KEY=your_openweathermap_api_key
```
4. Start the local dev server with Vercel CLI (so the `/api/weather` proxy runs):
```
npx vercel dev
```
5. Open the local URL shown in your terminal, then enter a city name or grant location access.

---

## ☁️ Deploying on Vercel
1. Push your repository to GitHub (`.env.local` is gitignored).
2. Import the project on [Vercel](https://vercel.com).
3. In **Project Settings → Environment Variables**, add `OPENWEATHER_API_KEY` with your OpenWeatherMap API key.
4. Deploy — the serverless function in `api/weather.js` keeps your API key hidden on the server.
