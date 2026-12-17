
const express = require('express');
const cors = require('cors');

const movieRoutes = require('./routes/movie.routes');
const statisticsRoutes = require('./routes/statistics.routes');

const {
  notFoundHandler,
  errorHandler,
} = require('./middleware/error.middleware');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Movie Watchlist API is running.',
  });
});

app.use('/api/movies', movieRoutes);
app.use('/api/statistics', statisticsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
