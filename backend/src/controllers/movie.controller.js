
const movieService = require('../services/movie.service');
const { validateMovie } = require('../validators/movie.validator');

const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

// GET /api/movies
const getAllMovies = asyncHandler(async (req, res) => {
  const movies = await movieService.getAllMovies(req.query);

  res.status(200).json({
    success: true,
    count: movies.length,
    data: movies,
  });
});

// GET /api/movies/:id
const getMovieById = asyncHandler(async (req, res) => {
  const movie = await movieService.getMovieById(req.params.id);

  if (!movie) {
    return res.status(404).json({
      success: false,
      message: 'Movie not found.',
    });
  }

  res.status(200).json({
    success: true,
    data: movie,
  });
});

// POST /api/movies
const createMovie = asyncHandler(async (req, res) => {
  const { poster, ...bodyData } = req.body || {};

  if (typeof bodyData.posterUrl === 'string') {
    bodyData.posterUrl = bodyData.posterUrl.trim();
  }

  const movieData = {
    ...bodyData,
    ...(req.file && {
      posterUrl: `/uploads/posters/${req.file.filename}`,
    }),
  };

  if (typeof movieData.isFavorite === 'string') {
  movieData.isFavorite = movieData.isFavorite === 'true';
}

  const validatedData = validateMovie(movieData);
  const movie = await movieService.createMovie(validatedData);

  res.status(201).json({
    success: true,
    message: 'Movie created successfully.',
    data: movie,
  });
});

// PUT /api/movies/:id
const updateMovie = asyncHandler(async (req, res) => {
  const { poster, ...bodyData } = req.body || {};

  if (typeof bodyData.posterUrl === 'string') {
    bodyData.posterUrl = bodyData.posterUrl.trim();
  }

  const movieData = {
    ...bodyData,
    ...(req.file && {
      posterUrl: `/uploads/posters/${req.file.filename}`,
    }),
  };

  if (typeof movieData.isFavorite === 'string') {
    movieData.isFavorite = movieData.isFavorite === 'true';
  }

  const validatedData = validateMovie(movieData, true);

  const movie = await movieService.updateMovie(
    req.params.id,
    validatedData
  );

  if (!movie) {
    return res.status(404).json({
      success: false,
      message: 'Movie not found.',
    });
  }

  res.status(200).json({
    success: true,
    message: 'Movie updated successfully.',
    data: movie,
  });
});

// DELETE /api/movies/:id
const deleteMovie = asyncHandler(async (req, res) => {
  const deleted = await movieService.deleteMovie(req.params.id);

  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: 'Movie not found.',
    });
  }

  res.status(200).json({
    success: true,
    message: 'Movie deleted successfully.',
  });
});

module.exports = {
  getAllMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
};
