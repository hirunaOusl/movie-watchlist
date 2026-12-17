
const VALID_STATUSES = ['PLANNED', 'WATCHING', 'WATCHED'];

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 400;
  }
}

function validateMovie(data, isUpdate = false) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new ValidationError('Request body must be a valid object.');
  }

  const allowedFields = [
    'title',
    'releaseYear',
    'genre',
    'duration',
    'director',
    'posterUrl',
    'description',
    'status',
    'rating',
    'review',
    'isFavorite',
    'watchedDate',
  ];

  const fields = Object.keys(data);

  const invalidFields = fields.filter(
    (field) => !allowedFields.includes(field)
  );

  if (invalidFields.length > 0) {
    throw new ValidationError(
      `Invalid field(s): ${invalidFields.join(', ')}`
    );
  }

  if (isUpdate && fields.length === 0) {
    throw new ValidationError(
      'At least one field is required to update a movie.'
    );
  }

  if (!isUpdate || Object.hasOwn(data, 'title')) {
    if (typeof data.title !== 'string' || !data.title.trim()) {
      throw new ValidationError('Movie title is required.');
    }
  }

  const normalizedData = { ...data };

  if (Object.hasOwn(normalizedData, 'status')) {
    if (
      typeof normalizedData.status !== 'string' ||
      !VALID_STATUSES.includes(normalizedData.status.toUpperCase())
    ) {
      throw new ValidationError(
        'Status must be PLANNED, WATCHING, or WATCHED.'
      );
    }

    normalizedData.status = normalizedData.status.toUpperCase();
  }

  if (Object.hasOwn(normalizedData, 'rating')) {
    const rating = normalizedData.rating;

    if (
      rating !== null &&
      rating !== '' &&
      (
        !Number.isFinite(Number(rating)) ||
        Number(rating) < 1 ||
        Number(rating) > 10
      )
    ) {
      throw new ValidationError('Rating must be between 1 and 10.');
    }

    normalizedData.rating =
      rating === null || rating === '' ? null : Number(rating);
  }

  if (
    Object.hasOwn(normalizedData, 'isFavorite') &&
    typeof normalizedData.isFavorite !== 'boolean'
  ) {
    throw new ValidationError('isFavorite must be true or false.');
  }

  return normalizedData;
}

module.exports = {
  validateMovie,
  ValidationError,
};
