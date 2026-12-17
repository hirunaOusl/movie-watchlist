
const movieRepository = require('../repositories/movie.repository');

async function getStatistics() {
  const movies = await movieRepository.readMovies();

  const watchedMovies = movies.filter(
    (movie) => movie.status === 'WATCHED'
  );

  const ratedMovies = movies.filter(
    (movie) => Number.isFinite(Number(movie.rating)) &&
      movie.rating !== null &&
      movie.rating !== ''
  );

  // Collection statistics
  const totalMovies = movies.length;
  const watchedCount = watchedMovies.length;

  const averageRating = ratedMovies.length
    ? Number(
        (
          ratedMovies.reduce(
            (total, movie) => total + Number(movie.rating),
            0
          ) / ratedMovies.length
        ).toFixed(2)
      )
    : 0;

  // Recently added movies
  const recentlyAdded = [...movies]
    .sort(
      (a, b) =>
        new Date(b.addedDate).getTime() -
        new Date(a.addedDate).getTime()
    )
    .slice(0, 5);

  // Genre distribution
  const genreCounts = {};

  movies.forEach((movie) => {
    const genre = movie.genre?.trim() || 'Unknown';
    genreCounts[genre] = (genreCounts[genre] || 0) + 1;
  });

  const genreDistribution = Object.entries(genreCounts).map(
    ([genre, count]) => ({
      genre,
      count,
    })
  );

  // Viewing activity grouped by month
  const activityCounts = {};

  watchedMovies.forEach((movie) => {
    if (!movie.watchedDate) return;

    const date = new Date(movie.watchedDate);

    if (Number.isNaN(date.getTime())) return;

    const month = date.toISOString().slice(0, 7);

    activityCounts[month] = (activityCounts[month] || 0) + 1;
  });

  const viewingActivity = Object.entries(activityCounts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({
      month,
      count,
    }));

  // Total watch time in minutes
  const totalWatchTime = watchedMovies.reduce(
    (total, movie) => total + (Number(movie.duration) || 0),
    0
  );

  return {
    totalMovies,
    watchedCount,
    averageRating,
    recentlyAdded,
    genreDistribution,
    viewingActivity,
    totalWatchTime,
  };
}

module.exports = {
  getStatistics,
};
