const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');

const routes = require('./routes');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');
const { clientUrl, nodeEnv } = require('./config/env');

const app = express();

app.use(helmet());

// credentials: true is required so the browser will send/receive the
// httpOnly refreshToken cookie on cross-origin requests from the Vite dev server.
app.use(cors({ origin: clientUrl, credentials: true }));

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

if (nodeEnv === 'development') {
  app.use(morgan('dev'));
}

app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'MeetMind API is healthy' });
});

app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler); // must be registered last

module.exports = app;
