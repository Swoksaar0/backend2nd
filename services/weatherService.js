const axios = require('axios');
require('dotenv').config();

const API_KEY = process.env.OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

async function getWeatherByCity(cityName) {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        q: cityName,
        appid: API_KEY,
        units: 'metric',
        lang: 'en'
      }
    });

    const data = response.data;

    return {
      city: data.name,
      country: data.sys.country,
      temperature: data.main.temp,
      feelsLike: data.main.feels_like,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      windSpeed: data.wind.speed,
      coordinates: {
        lat: data.coord.lat,
        lon: data.coord.lon
      },
      rain: data.rain ? data.rain['3h'] : 0
    };
  } catch (error) {
    if (error.response && error.response.status === 404) {
      throw new Error(`City "${cityName}" not found`);
    }
    throw new Error(`Error fetching weather data: ${error.message}`);
  }
}

async function getTomorrowForecast(cityName) {
  try {
    const response = await axios.get('https://api.openweathermap.org/data/2.5/forecast', {
      params: {
        q: cityName,
        appid: API_KEY,
        units: 'metric',
        lang: 'en'
      }
    });

    const tomorrowData = response.data.list.find(item => {
      const date = new Date(item.dt * 1000);
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      return date.getDate() === tomorrow.getDate() && date.getHours() === 12;
    }) || response.data.list[8];

    return {
      city: cityName,
      temperature: tomorrowData.main.temp,
      description: tomorrowData.weather[0].description,
      rain: tomorrowData.rain ? tomorrowData.rain['3h'] : 0
    };
  } catch (error) {
    throw new Error(`Error fetching forecast: ${error.message}`);
  }
}

function getRecommendations(forecast) {
  const temp = forecast.temperature;
  const rain = forecast.rain;
  let recommendations = [];

  if (temp < 5) {
    recommendations.push('❄️ Cold weather! Dress warmly, take a hat and gloves.');
  } else if (temp < 15) {
    recommendations.push('🧥 Cool weather. Take a jacket or sweater.');
  } else if (temp > 25) {
    recommendations.push('☀️ Warm weather! Light clothing will be comfortable.');
  }

  if (rain > 0) {
    recommendations.push("☔ Rain expected. Don't forget your umbrella!");
  }

  return recommendations.length > 0
    ? recommendations.join('\n')
    : '👍 Weather looks good, dress comfortably!';
}

module.exports = {
  getWeatherByCity,
  getTomorrowForecast,
  getRecommendations
};