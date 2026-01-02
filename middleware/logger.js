const fs = require('fs');
const path = require('path');

const logFilePath = path.join(__dirname, '../logs/requests.log');

const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

function requestLogger(req, res, next) {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.originalUrl || req.url;
  const ip = req.ip || req.connection.remoteAddress;

  const logMessage = `[${timestamp}] ${method} ${url} - IP: ${ip}\n`;

  console.log(`📝 ${logMessage.trim()}`);

  fs.appendFile(logFilePath, logMessage, (err) => {
    if (err) {
      console.error('❌ Error writing to log file:', err);
    }
  });

  next();
}

module.exports = requestLogger;