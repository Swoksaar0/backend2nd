# Weather API Application

A Node.js weather service application that provides real-time weather data, RESTful API endpoints, automated email notifications, and interactive map visualization.

## Features

- Real-time weather data from OpenWeatherMap API
- Interactive map with city locations
- RESTful API for managing favorite cities
- Automated email notifications (morning, afternoon, evening, tomorrow forecast)
- Request logging middleware
- Responsive design

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Gmail account (for SMTP email notifications)
- OpenWeatherMap API key

## Installation

1. Clone the repository:
```bash
git clone <your-repository-url>
cd weather-api-app
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file in the root directory:
```env
PORT=3000
OPENWEATHER_API_KEY=your_openweather_api_key_here
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password_here
```

**Important:** For Gmail, you need to generate an App Password:
- Go to Google Account Settings
- Security → 2-Step Verification → App passwords
- Generate a 16-character password for your app

4. Create required directories and files:
```bash
mkdir data logs
echo '{"cities":[]}' > data/favorites.json
```

5. Start the server:
```bash
npm start
```

6. Open your browser and navigate to:
```
http://localhost:3000
```

## API Endpoints

### 1. GET /api/weather
Get weather data for all favorite cities.

**Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "name": "London",
      "position": 1,
      "userEmail": "user@example.com",
      "weather": {
        "city": "London",
        "country": "GB",
        "temperature": 15.5,
        "feelsLike": 14.2,
        "description": "clear sky",
        "icon": "01d",
        "humidity": 65,
        "pressure": 1013,
        "windSpeed": 3.5,
        "coordinates": {"lat": 51.5074, "lon": -0.1278},
        "rain": 0
      }
    }
  ]
}
```

### 2. GET /api/weather/:city
Get weather data for a specific city.

**Example:**
```bash
GET http://localhost:3000/api/weather/London
```

### 3. POST /api/weather
Add a new city to favorites.

**Request Body:**
```json
{
  "name": "Paris",
  "userEmail": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "City 'Paris' added to favorites",
  "data": {
    "id": 2,
    "name": "Paris",
    "position": 2,
    "userEmail": "user@example.com",
    "weather": {...}
  }
}
```

### 4. PUT /api/weather/:city
Change city position in favorites list.

**Request Body:**
```json
{
  "position": 1
}
```

**Example:**
```bash
PUT http://localhost:3000/api/weather/Paris
Content-Type: application/json

{"position": 1}
```

### 5. DELETE /api/weather/:city
Remove a city from favorites.

**Example:**
```bash
DELETE http://localhost:3000/api/weather/Paris
```

### Test Endpoint
POST /api/test-email - Send a test email immediately.

**Request Body:**
```json
{
  "email": "recipient@example.com",
  "city": "London"
}
```

## Email Notification Schedule

The application automatically sends email notifications:

- **09:00** - Morning weather update
- **13:00** - Afternoon weather update
- **20:00** - Evening weather update
- **22:00** - Tomorrow's weather forecast with recommendations

### Personalized Recommendations

Based on weather conditions:
- **Cold (< 5°C)**: Dress warmly, take hat and gloves
- **Cool (5-15°C)**: Take a jacket or sweater
- **Warm (> 25°C)**: Light clothing recommended
- **Rain expected**: Don't forget your umbrella

## Project Structure

```
weather-api-app/
├── data/
│   └── favorites.json          # Stores favorite cities
├── logs/
│   └── requests.log            # HTTP request logs
├── middleware/
│   └── logger.js               # Request logging middleware
├── public/
│   ├── index.html              # Frontend interface
│   └── style.css               # Styles
├── routes/
│   └── weather.js              # API routes
├── services/
│   ├── weatherService.js       # Weather API integration
│   └── emailService.js         # Email notification service
├── .env                        # Environment variables (not in Git)
├── .gitignore                  # Git ignore file
├── server.js                   # Main server file
└── README.md                   # This file
```

## Design Decisions

### 1. Data Storage
Uses a simple JSON file (`favorites.json`) for storing favorite cities. This approach:
- Eliminates database setup complexity
- Suitable for small-scale applications
- Easy to backup and restore
- Readable and editable

### 2. Email Service Architecture
- **nodemailer** with Gmail SMTP for reliability
- **node-cron** for scheduled tasks (simpler than separate cron jobs)
- Timezone support (Asia/Almaty) for accurate scheduling
- 2-second delay between emails to avoid rate limiting

### 3. Middleware Pattern
Custom logging middleware captures all requests before route handlers:
- Consistent logging format
- Both console and file output
- Non-blocking file writes
- IP address tracking for security

### 4. Weather Service
- Axios for HTTP requests with better error handling
- Separate service layer for business logic
- Error handling with meaningful messages
- Data formatting for consistent API responses

### 5. Frontend Design
- Vanilla JavaScript for simplicity
- Leaflet.js for interactive maps
- Responsive design with CSS Grid
- Real-time updates without page refresh

## Technologies Used

- **Backend**: Node.js, Express.js
- **Weather API**: OpenWeatherMap
- **Email**: Nodemailer (SMTP)
- **Scheduling**: node-cron
- **Maps**: Leaflet.js
- **HTTP Client**: Axios

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| PORT | Server port | 3000 |
| OPENWEATHER_API_KEY | OpenWeatherMap API key | abc123... |
| EMAIL_USER | Gmail address | your@gmail.com |
| EMAIL_PASS | Gmail app password | 16-char password |

## Logging

All HTTP requests are logged with:
- Timestamp (ISO format)
- HTTP method
- Request URL
- Client IP address

Logs are stored in `logs/requests.log` and displayed in console.

## Testing

### Manual API Testing

Use curl or Postman to test endpoints:

```bash
# Get all cities
curl http://localhost:3000/api/weather

# Add a city
curl -X POST http://localhost:3000/api/weather \
  -H "Content-Type: application/json" \
  -d '{"name":"Tokyo","userEmail":"test@example.com"}'

# Test email
curl -X POST http://localhost:3000/api/test-email \
  -H "Content-Type: application/json" \
  -d '{"email":"your@email.com","city":"London"}'
```

### Frontend Testing

1. Open `http://localhost:3000`
2. Use the test buttons in the API Testing section
3. Check console for responses

## Troubleshooting

### City not found
- Use English city names (e.g., "Moscow" not "Москва")
- Check spelling
- Try major cities first

### Port already in use
```bash
# Change PORT in .env file
PORT=3000
```



## Author

Yessenkhossov Dinmukhammed