// get the things from the html page
var searchInput = document.getElementById("searchInput");
var searchBtn = document.getElementById("searchBtn");
var message = document.getElementById("message");
var result = document.getElementById("result");

// click the button to search
searchBtn.addEventListener("click", getWeather);

// press Enter to search
searchInput.addEventListener("keypress", function (event) {
  if (event.key == "Enter") {
    getWeather();
  }
});

// this changes the weather code number into words
function getWeatherText(code) {
  if (code == 0) {
    return "Clear sky";
  } else if (code == 1) {
    return "Mostly clear";
  } else if (code == 2) {
    return "Partly cloudy";
  } else if (code == 3) {
    return "Cloudy";
  } else if (code == 45 || code == 48) {
    return "Fog";
  } else if (code >= 51 && code <= 57) {
    return "Drizzle";
  } else if (code >= 61 && code <= 67) {
    return "Rain";
  } else if (code >= 71 && code <= 77) {
    return "Snow";
  } else if (code >= 80 && code <= 82) {
    return "Rain showers";
  } else if (code == 85 || code == 86) {
    return "Snow showers";
  } else if (code >= 95) {
    return "Thunderstorm";
  } else {
    return "Unknown";
  }
}

async function getWeather() {
  var city = searchInput.value.trim();



  
  // check if the user typed something
  if (city == "") {
    message.innerText = "Please type a city or country name.";
    return;
  }

  message.innerText = "Loading...";
  result.style.display = "none";

  try {
    // step 1: find the latitude and longitude of the place
    var geoUrl =
      "https://geocoding-api.open-meteo.com/v1/search?name=" +
      encodeURIComponent(city) +
      "&count=1";

    var geoResponse = await fetch(geoUrl);
    var geoData = await geoResponse.json();

    if (geoData.results == undefined) {
      message.innerText = "Location not found. Try another name.";
      return;
    }

    var place = geoData.results[0];








    // step 2: get the weather using latitude and longitude
    var weatherUrl =
      "https://api.open-meteo.com/v1/forecast?latitude=" +
      place.latitude +
      "&longitude=" +
      place.longitude +
      "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
      "&timezone=auto";











    var weatherResponse = await fetch(weatherUrl);
    var weatherData = await weatherResponse.json();

    var now = weatherData.current;
    var daily = weatherData.daily;




    // step 3: show the data on the page
    document.getElementById("placeName").innerText =
      place.name + ", " + place.country;
    document.getElementById("description").innerText = getWeatherText(
      now.weather_code
    );
    document.getElementById("temp").innerText = now.temperature_2m + "°C";
    document.getElementById("feels").innerText = now.apparent_temperature + "°C";
    document.getElementById("humidity").innerText =
      now.relative_humidity_2m + "%";
    document.getElementById("wind").innerText = now.wind_speed_10m + " km/h";

    // next 5 days (index 0 is today, so we start from 1)
    var dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    var forecastHtml = "";

    for (var i = 1; i <= 5; i++) {
      var date = new Date(daily.time[i] + "T00:00:00");
      var dayName = dayNames[date.getDay()];
      var text = getWeatherText(daily.weather_code[i]);
      var max = daily.temperature_2m_max[i];
      var min = daily.temperature_2m_min[i];

      forecastHtml +=
        '<div class="day">' +
        "<span>" + dayName + " - " + text + "</span>" +
        "<span>" + min + "° / " + max + "°C</span>" +
        "</div>";
    }

    document.getElementById("forecast").innerHTML = forecastHtml;

    message.innerText = "";
    result.style.display = "block";
  } catch (error) {
    message.innerText = "Something went wrong. Check your internet.";
  }
}
