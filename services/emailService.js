const nodemailer = require('nodemailer');
const { getWeatherByCity, getTomorrowForecast, getRecommendations } = require('./weatherService');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

transporter.verify(function (error, success) {
  if (error) {
    console.log(' SMTP Connection Error:', error);
  } else {
    console.log(' Email server is ready to send messages');
  }
});

async function sendCurrentWeather(email, city, timeOfDay) {
  try {
    const weather = await getWeatherByCity(city);

    const greetings = {
      morning: ' Good Morning!',
      afternoon: ' Good Afternoon!',
      evening: ' Good Evening!'
    };

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `${greetings[timeOfDay]} Weather in ${city}`,
      html: `
        <h2>${greetings[timeOfDay]}</h2>
        <h3>Weather in ${weather.city}, ${weather.country}</h3>
        <p><strong> Temperature:</strong> ${weather.temperature}°C (feels like ${weather.feelsLike}°C)</p>
        <p><strong> Description:</strong> ${weather.description}</p>
        <p><strong> Wind:</strong> ${weather.windSpeed} m/s</p>
        <p><strong> Humidity:</strong> ${weather.humidity}%</p>
        <p><strong> Pressure:</strong> ${weather.pressure} hPa</p>
        ${weather.rain > 0 ? `<p><strong> Rain (3h):</strong> ${weather.rain} mm</p>` : ''}
        <br>
        <p>Have a great day! </p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email sent: ${email} - ${city} (${timeOfDay})`);
  } catch (error) {
    console.error(`Error sending email: ${error.message}`);
  }
}

async function sendTomorrowForecast(email, city) {
  try {
    const forecast = await getTomorrowForecast(city);
    const recommendations = getRecommendations(forecast);

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Tomorrow's Weather Forecast - ${city}`,
      html: `
        <h2>Tomorrow's Weather Forecast</h2>
        <h3>City: ${city}</h3>
        <p><strong>Temperature:</strong> ${forecast.temperature}°C</p>
        <p><strong>Description:</strong> ${forecast.description}</p>
        ${forecast.rain > 0 ? `<p><strong>Rain:</strong> ${forecast.rain} mm</p>` : ''}
        <br>
        <h3>💡 Recommendations:</h3>
        <p>${recommendations.replace(/\n/g, '<br>')}</p>
        <br>
        <p>Good night!</p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Forecast sent: ${email} - ${city}`);
  } catch (error) {
    console.error(`Error sending forecast: ${error.message}`);
  }
}

module.exports = {
  sendCurrentWeather,
  sendTomorrowForecast
};