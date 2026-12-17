const express = require('express');
const movieController = require('../controllers/movie.controller');
const upload = require('../middleware/upload.middleware');

const router = express.Router();

router
  .route('/')
  .get(movieController.getAllMovies)
  .post(upload.single('poster'), movieController.createMovie);

router
  .route('/:id')
  .get(movieController.getMovieById)
  .put(upload.single('poster'), movieController.updateMovie)
  .delete(movieController.deleteMovie);

module.exports = router;