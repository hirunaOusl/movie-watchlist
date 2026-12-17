
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const DATA_FILE = path.resolve(__dirname, '../../data/movies.json');

let writeQueue = Promise.resolve();

async function ensureDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }

    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, '[]\n', 'utf8');
  }
}

async function readMovies() {
  await ensureDataFile();

  const content = await fs.readFile(DATA_FILE, 'utf8');

  try {
    const movies = JSON.parse(content);

    if (!Array.isArray(movies)) {
      throw new Error('Movie data must be a JSON array.');
    }

    return movies;
  } catch (error) {
    throw new Error(`Failed to read movie data: ${error.message}`);
  }
}

async function writeMoviesAtomically(movies) {
  const tempFile = `${DATA_FILE}.${process.pid}.${randomUUID()}.tmp`;

  try {
    const content = `${JSON.stringify(movies, null, 2)}\n`;

    await fs.writeFile(tempFile, content, 'utf8');
    await fs.rename(tempFile, DATA_FILE);
  } finally {
    await fs.rm(tempFile, { force: true });
  }
}

async function modifyMovies(modifier) {
  const operation = writeQueue.then(async () => {
    await ensureDataFile();

    const movies = await readMovies();
    const { result, changed = true } = await modifier(movies);

    if (changed) {
      await writeMoviesAtomically(movies);
    }

    return result;
  });

  // Keep the queue running even if one operation fails.
  writeQueue = operation.catch(() => {});

  return operation;
}

module.exports = {
  readMovies,
  modifyMovies,
};
