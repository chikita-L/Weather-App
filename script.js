

// Get HTML Elements
const button = document.getElementById("getWeather");
const searchButton = document.getElementById("searchCityBtn");
const cityInput = document.getElementById("cityInput");

// Search Any City
async function searchCity() {

    const cityName = cityInput.value.trim();

    if (cityName === "") {
        alert("Please enter city name!");
        return;
    }

    try {

        // Geocoding API
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=5&language=en&countryCode=IN`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("City search failed");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            alert("City not found! Please try another city.");
            return;
        }

        // Get First Matching City
        const city = geoData.results[0];

        // Get Weather Using Coordinates
        await getWeather(city.latitude, city.longitude, city.name);

    }
    catch (error) {

        console.log(error);
        alert("Unable to search city. Check your internet connection.");

    }
}


// Get Weather
async function getWeather(
    latitude = 17.6599,
    longitude = 75.9064,
    cityName = "Solapur"
) {

    try {

        const url =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Weather data unavailable");
        }

        const data = await response.json();

        const current = data.current;

        // Display City
        document.getElementById("city").innerText = cityName;

        // Display Temperature
        document.getElementById("temperature").innerText =
            current.temperature_2m + " °C";

        // Display Humidity
        document.getElementById("humidity").innerText =
            current.relative_humidity_2m + "%";

        // Display Wind
        document.getElementById("wind").innerText =
            current.wind_speed_10m + " km/h";


// Feels Like Temperature
document.getElementById("feelsLike").innerText =
    current.apparent_temperature + " °C";

// Precipitation
document.getElementById("precipitation").innerText =
    current.precipitation + " mm";

// Day or Night
document.getElementById("dayNight").innerText =
    current.is_day === 1 ? "☀️ Day" : "🌙 Night";


        // Weather Description
        const code = current.weather_code;

        let description = "";

        if (code === 0) {
            description = "☀️ Clear Sky";
        }
        else if (code <= 3) {
            description = "⛅ Partly Cloudy";
        }
        else if (code <= 48) {
            description = "🌫️ Foggy";
        }
        else if (code <= 67) {
            description = "🌧️ Rainy";
        }
        else if (code <= 77) {
            description = "❄️ Snowy";
        }
        else if (code <= 82) {
            description = "🌦️ Rain Showers";
        }
        else {
            description = "⛈️ Thunderstorm";
        }

        document.getElementById("description").innerText =
            description;

        // Display 5-Day Forecast
        const daily = data.daily;

        let forecastHTML = "";

        for (let i = 0; i < daily.time.length; i++) {

            const date = new Date(daily.time[i] + "T00:00:00");

            const day = date.toLocaleDateString("en-US", {
                weekday: "short"
            });

        


forecastHTML += `
    <div class="forecast-card">

        <h3>${day}</h3>

        <h1>${getWeatherIcon(daily.weather_code[i])}</h1>

        <p>Max: ${daily.temperature_2m_max[i]}°C</p>

        <p>Min: ${daily.temperature_2m_min[i]}°C</p>

    </div>
`;

        }

        document.getElementById("forecast").innerHTML =
            forecastHTML;

        // Reset AI Message
        document.getElementById("ai-message").innerText =
            "Click below to get weather advice!";

    }
    catch (error) {

        console.log(error);

        document.getElementById("description").innerText =
            "Unable to fetch weather data!";

    }
}


// AI Weather Assistant
function getAIAdvice() {

    const temperature = parseFloat(
        document.getElementById("temperature").innerText
    );

    const description =
        document.getElementById("description").innerText;

    let advice = "";

    if (Number.isNaN(temperature)) {
        advice = "Please load weather data first!";
    }
    else if (
        description.includes("Rain") ||
        description.includes("Thunderstorm")
    ) {
        advice = "🌧️ Carry an umbrella when going outside!";
    }
    else if (temperature >= 35) {
        advice = "☀️ Very hot! Drink plenty of water.";
    }
    else if (temperature >= 28) {
        advice = "🌤️ Warm weather! Stay hydrated.";
    }
    else if (temperature <= 15) {
        advice = "❄️ Wear warm clothes!";
    }
    else {
        advice = "😊 Pleasant weather! Have a wonderful day!";
    }

    document.getElementById("ai-message").innerText = advice;

}


// Button Events
button.addEventListener("click", () => getWeather());

searchButton.addEventListener("click", searchCity);

// Search using Enter key
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        searchCity();
    }

});


// Load Default Weather
getWeather();


// Weather Chatbot Functionality

const chatInput = document.getElementById("chatInput");

const sendMessage = document.getElementById("sendMessage");

const chatMessages = document.getElementById("chatMessages");


// Add Message Function

function addMessage(message, className) {

    const messageDiv = document.createElement("div");

    messageDiv.className = className;

    messageDiv.textContent = message;

    chatMessages.appendChild(messageDiv);

    chatMessages.scrollTop = chatMessages.scrollHeight;

}


// Chatbot Reply Function

function chatbotReply(question) {

    const userQuestion = question.toLowerCase();

    const temperature = parseFloat(
        document.getElementById("temperature").innerText
    );

    const city = document.getElementById("city").innerText;

    const description = document.getElementById("description").innerText;

    const humidity = document.getElementById("humidity").innerText;

    const wind = document.getElementById("wind").innerText;


    if (Number.isNaN(temperature)) {
        return "Please load weather data first!";
    }

    if (
        userQuestion.includes("temperature") ||
        userQuestion.includes("hot") ||
        userQuestion.includes("cold")
    ) {

        return `🌡️ Current temperature in ${city} is ${temperature}°C. ${description}`;

    }

    else if (
        userQuestion.includes("rain") ||
        userQuestion.includes("umbrella")
    ) {

        if (
            description.includes("Rain") ||
            description.includes("Thunderstorm")
        ) {
            return "🌧️ Rain is expected according to the current conditions. Carry an umbrella!";
        }

        return "☀️ Current conditions show no rain. Check the forecast before going outside.";
    }

    else if (userQuestion.includes("humidity")) {

        return `💧 Humidity in ${city} is ${humidity}.`;

    }

    else if (
        userQuestion.includes("wind") ||
        userQuestion.includes("speed")
    ) {

        return `💨 Wind speed in ${city} is ${wind}.`;

    }

    else if (userQuestion.includes("weather")) {

        return `🌤️ Current weather in ${city}: ${temperature}°C, ${description}.`;

    }

    else if (userQuestion.includes("hello") ||
             userQuestion.includes("hi")) {

        return "Hello! 👋 How can I help you with the weather today?";

    }

    else if (userQuestion.includes("thank")) {

        return "😊 You're welcome! Have a wonderful day!";

    }

    else {

        return "🤖 I can answer questions about temperature, rain, humidity, wind and current weather.";

    }

}


// Send Message Function

function sendChatMessage() {

    const question = chatInput.value.trim();

    if (question === "") {
        return;
    }

    // Display User Message
    addMessage(question, "user-message");

    // Get Chatbot Reply
    const reply = chatbotReply(question);

    // Display Bot Reply
    addMessage(reply, "bot-message");

    // Clear Input
    chatInput.value = "";

}


// Button Click

sendMessage.addEventListener("click", sendChatMessage);


// Enter Key

chatInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {

        sendChatMessage();

    }

});


function getWeatherIcon(code) {

    if (code === 0) {
        return "☀️";
    }
    else if (code <= 3) {
        return "⛅";
    }
    else if (code <= 48) {
        return "🌫️";
    }
    else if (code <= 67) {
        return "🌧️";
    }
    else if (code <= 77) {
        return "❄️";
    }
    else if (code <= 82) {
        return "🌦️";
    }
    else {
        return "⛈️";
    }

}

function getWeatherIcon(code) {
    if (code === 0) return "☀️";
    else if (code <= 3) return "⛅";
    else if (code <= 48) return "🌫️";
    else if (code <= 67) return "🌧️";
    else if (code <= 77) return "❄️";
    else if (code <= 82) return "🌦️";
    else return "⛈️";
}
