export default async function handler(req, res) {
    if (req.method !== "GET") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: "Server API key not configured" });
    }

    const { type, q, lat, lon } = req.query;

    const endpoints = {
        weather: "https://api.openweathermap.org/data/2.5/weather",
        forecast: "https://api.openweathermap.org/data/2.5/forecast",
        geo: "https://api.openweathermap.org/geo/1.0/direct"
    };

    const baseUrl = endpoints[type];
    if (!baseUrl) {
        return res.status(400).json({ error: "Invalid request type" });
    }

    const params = new URLSearchParams({ appid: apiKey });
    if (type === "geo") {
        params.set("limit", "5");
    } else {
        params.set("units", "metric");
    }

    if (q) {
        params.set("q", q);
    } else if (lat !== undefined && lon !== undefined) {
        params.set("lat", lat);
        params.set("lon", lon);
    } else {
        return res.status(400).json({ error: "Missing location parameters" });
    }

    try {
        const upstream = await fetch(`${baseUrl}?${params.toString()}`);
        const data = await upstream.json();
        return res.status(upstream.status).json(data);
    } catch (err) {
        return res.status(500).json({ error: "Failed to fetch weather data" });
    }
}
