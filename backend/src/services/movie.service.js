
const { randomUUID } = require('node:crypto');
const movieRepository = require('../repositories/movie.repository');

const VALID_STATUSES = ['PLANNED', 'WATCHING', 'WATCHED'];

async function getAllMovies(filters = {}) {
  let movies = await movieRepository.readMovies();

  const { search, genre, year, status, rating } = filters;

  if (search) {
    const query = search.trim().toLowerCase();

    movies = movies.filter((movie) =>
      movie.title.toLowerCase().includes(query)
    );
  }

  if (genre) {
    movies = movies.filter(
      (movie) => movie.genre.toLowerCase() === genre.toLowerCase()
    );
  }

  if (year) {
    movies = movies.filter(
      (movie) => Number(movie.releaseYear) === Number(year)
    );
  }

  if (status) {
    movies = movies.filter(
      (movie) => movie.status === status.toUpperCase()
    );
  }

  if (rating) {
    movies = movies.filter(
      (movie) => Number(movie.rating) === Number(rating)
    );
  }

  return movies;
}

async function getMovieById(id) {
  const movies = await movieRepository.readMovies();

  return movies.find((movie) => movie.id === id) || null;
}

async function createMovie(movieData) {
  return movieRepository.modifyMovies((movies) => {
    const status = movieData.status || 'PLANNED';

    const newMovie = {
      id: randomUUID(),
      title: movieData.title.trim(),
      releaseYear: movieData.releaseYear,
      genre: movieData.genre,
      duration: movieData.duration,
      director: movieData.director || '',
      posterUrl: movieData.posterUrl || '',
      description: movieData.description || '',
      status,
      rating: movieData.rating ?? null,
      review: movieData.review || '',
      isFavorite: false,
      addedDate: new Date().toISOString(),
      watchedDate: status === 'WATCHED'
        ? new Date().toISOString()
        : '',
    };

    movies.push(newMovie);

    return { result: newMovie };
  });
}

async function updateMovie(id, updates) {
  return movieRepository.modifyMovies((movies) => {
    const movieIndex = movies.findIndex((movie) => movie.id === id);

    if (movieIndex === -1) {
      return { result: null, changed: false };
    }

    const currentMovie = movies[movieIndex];

    const updatedMovie = {
      ...currentMovie,
      ...updates,
      id: currentMovie.id,
      addedDate: currentMovie.addedDate,
    };

    if (updatedMovie.status !== 'WATCHED') {
      updatedMovie.watchedDate = '';
    } else if (
      updatedMovie.status === 'WATCHED' &&
      currentMovie.status !== 'WATCHED' &&
      !updates.watchedDate
    ) {
      updatedMovie.watchedDate = new Date().toISOString();
    }

    movies[movieIndex] = updatedMovie;

    return { result: updatedMovie };
  });
}

async function deleteMovie(id) {
  return movieRepository.modifyMovies((movies) => {
    const movieIndex = movies.findIndex((movie) => movie.id === id);

    if (movieIndex === -1) {
      return { result: false, changed: false };
    }

    movies.splice(movieIndex, 1);

    return { result: true };
  });
}

module.exports = {
  VALID_STATUSES,
  getAllMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
};
