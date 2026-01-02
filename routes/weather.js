const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');
const { getWeatherByCity } = require('../services/weatherService');

const FAVORITES_FILE = path.join(__dirname, '../data/favorites.json');

async function readFavorites() {
  const data = await fs.readFile(FAVORITES_FILE, 'utf8');
  return JSON.parse(data);
}

async function writeFavorites(data) {
  await fs.writeFile(FAVORITES_FILE, JSON.stringify(data, null, 2));
}

router.get('/', async (req, res) => {
  try {
    const favorites = await readFavorites();
    const weatherData = [];

    for (const city of favorites.cities) {
      try {
        const weather = await getWeatherByCity(city.name);
        weatherData.push({
          ...city,
          weather
        });
      } catch (error) {
        weatherData.push({
          ...city,
          error: error.message
        });
      }
    }

    weatherData.sort((a, b) => a.position - b.position);

    res.json({
      success: true,
      count: weatherData.length,
      data: weatherData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get('/:city', async (req, res) => {
  try {
    const cityName = req.params.city;
    const favorites = await readFavorites();

    const city = favorites.cities.find(
      c => c.name.toLowerCase() === cityName.toLowerCase()
    );

    if (!city) {
      return res.status(404).json({
        success: false,
        error: `City "${cityName}" not found in favorites`
      });
    }

    const weather = await getWeatherByCity(city.name);

    res.json({
      success: true,
      data: {
        ...city,
        weather
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, userEmail } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'City name is required'
      });
    }

    const weather = await getWeatherByCity(name);

    const favorites = await readFavorites();

    const exists = favorites.cities.find(
      c => c.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
      return res.status(400).json({
        success: false,
        error: `City "${name}" is already in favorites`
      });
    }

    const newCity = {
      id: favorites.cities.length > 0
        ? Math.max(...favorites.cities.map(c => c.id)) + 1
        : 1,
      name: weather.city,
      position: favorites.cities.length + 1,
      userEmail: userEmail || null
    };

    favorites.cities.push(newCity);
    await writeFavorites(favorites);

    res.status(201).json({
      success: true,
      message: `City "${newCity.name}" added to favorites`,
      data: {
        ...newCity,
        weather
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.put('/:city', async (req, res) => {
  try {
    const cityName = req.params.city;
    const { position } = req.body;

    if (!position || position < 1) {
      return res.status(400).json({
        success: false,
        error: 'Please specify a valid position (from 1)'
      });
    }

    const favorites = await readFavorites();

    const cityIndex = favorites.cities.findIndex(
      c => c.name.toLowerCase() === cityName.toLowerCase()
    );

    if (cityIndex === -1) {
      return res.status(404).json({
        success: false,
        error: `City "${cityName}" not found in favorites`
      });
    }

    const city = favorites.cities[cityIndex];
    const oldPosition = city.position;
    const newPosition = Math.min(position, favorites.cities.length);

    favorites.cities.splice(cityIndex, 1);
    favorites.cities.splice(newPosition - 1, 0, city);

    favorites.cities.forEach((c, index) => {
      c.position = index + 1;
    });

    await writeFavorites(favorites);

    res.json({
      success: true,
      message: `City "${cityName}" moved from position ${oldPosition} to ${newPosition}`,
      data: city
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.delete('/:city', async (req, res) => {
  try {
    const cityName = req.params.city;
    const favorites = await readFavorites();

    const cityIndex = favorites.cities.findIndex(
      c => c.name.toLowerCase() === cityName.toLowerCase()
    );

    if (cityIndex === -1) {
      return res.status(404).json({
        success: false,
        error: `City "${cityName}" not found in favorites`
      });
    }

    const deletedCity = favorites.cities.splice(cityIndex, 1)[0];

    favorites.cities.forEach((c, index) => {
      c.position = index + 1;
    });

    await writeFavorites(favorites);

    res.json({
      success: true,
      message: `City "${deletedCity.name}" removed from favorites`,
      data: deletedCity
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;