const express = require('express');
const cron = require('node-cron');
const path = require('path');
const fs = require('fs').promises;
require('dotenv').config();

const requestLogger = require('./middleware/logger');
const weatherRoutes = require('./routes/weather');
const { sendCurrentWeather, sendTomorrowForecast } = require('./services/emailService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/weather', weatherRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

async function sendNotifications(timeOfDay, isForecast = false) {
  try {
    const data = await fs.readFile(path.join(__dirname, 'data/favorites.json'), 'utf8');
    const favorites = JSON.parse(data);

    for (const city of favorites.cities) {
      if (city.userEmail) {
        if (isForecast) {
          await sendTomorrowForecast(city.userEmail, city.name);
        } else {
          await sendCurrentWeather(city.userEmail, city.name, timeOfDay);
        }
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
  } catch (error) {
    console.error(`Error sending notifications: ${error.message}`);
  }
}

cron.schedule('0 9 * * *', () => {
  console.log('Sending morning notifications...');
  sendNotifications('morning');
}, {
  timezone: "Asia/Almaty"
});

cron.schedule('0 13 * * *', () => {
  console.log('☀Sending afternoon notifications...');
  sendNotifications('afternoon');
}, {
  timezone: "Asia/Almaty"
});

cron.schedule('0 20 * * *', () => {
  console.log('🌆 Sending evening notifications...');
  sendNotifications('evening');
}, {
  timezone: "Asia/Almaty"
});

cron.schedule('0 22 * * *', () => {
  console.log('Sending tomorrow forecast...');
  sendNotifications('evening', true);
}, {
  timezone: "Asia/Almaty"
});

app.post('/api/test-email', async (req, res) => {
  const { email, city } = req.body;

  if (!email || !city) {
    return res.status(400).json({
      success: false,
      error: 'Please specify email and city'
    });
  }

  try {
    await sendCurrentWeather(email, city, 'morning');
    res.json({
      success: true,
      message: 'Test email sent successfully!'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║     Weather API Server Started      ║
╠════════════════════════════════════════╣
║    Server: http://localhost:${PORT}    ║
║    API: http://localhost:${PORT}/api  ║
╚════════════════════════════════════════╝
  `);
  console.log('✅ Server started successfully!');
  console.log('📧 CRON tasks for email activated');
  console.log('📝 Request logging enabled\n');
});