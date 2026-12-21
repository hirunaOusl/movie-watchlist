<div align="center">

<h1>CineVault — Movie Watchlist &amp; Review Management</h1>

<p>
  <strong>A full-stack personal web application for organizing movies, tracking viewing progress, recording ratings and reviews, and exploring viewing statistics.</strong>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=101827" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=101827" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/React_Router-7-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white" alt="React Router 7" />
  <img src="https://img.shields.io/badge/Node.js-Express_5-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js & Express 5" />
  <img src="https://img.shields.io/badge/Storage-Local_JSON-FACC15?style=for-the-badge&logo=json&logoColor=101827" alt="Local JSON Storage" />
</p>

<p>
  <a href="#application-screenshots">Screenshots</a> ·
  <a href="#key-features">Features</a> ·
  <a href="#system-design--architecture">Architecture</a> ·
  <a href="#installation-and-setup">Setup</a> ·
  <a href="#api-documentation">API Docs</a> ·
  <a href="#postman-api-testing">Postman Testing</a>
</p>

</div>

---

## Project Introduction

**CineVault** is a single-user, dark-themed full-stack movie watchlist and review management web application built with **React**, **Express**, and **local JSON file persistence**. It enables users to manually catalog films, manage `PLANNED`, `WATCHING`, and `WATCHED` queues, record personal 1–10 ratings and written reviews, curate favorites, and analyze viewing habits through interactive charts.

---

## Application Screenshots

### Dashboard & Movie Collection

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/01-dashboard.png" alt="CineVault Dashboard showing Up Next hero banner, summary stat cards, recently added shelf, continue watching, and top rated movies" />
      <br />
      <sub><strong>Dashboard</strong> — Up Next banner, live collection summary cards, Recently Added shelf, Continue Watching, and Top Rated movies.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/02-all-movies.png" alt="CineVault All Movies page with search, pill filters for genre, year, status, rating, sorting, and grid or list view switcher" />
      <br />
      <sub><strong>All Movies</strong> — Searchable, filterable, and sortable catalog with Grid and List view modes.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/03-movie-details.png" alt="CineVault Movie Details page showing blurred backdrop hero, watch status stepper, watched date picker, 1 to 10 rating selector, and personal review editor" />
      <br />
      <sub><strong>Movie Details</strong> — Interactive watch status stepper, watched date picker, 1–10 rating selector, personal review editor, and delete confirmation.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/04-watchlist.png" alt="CineVault Watchlist page separated into In Progress watching cards and Up Next planned movie cards" />
      <br />
      <sub><strong>Watchlist</strong> — Dedicated queues for <em>In Progress</em> (<code>WATCHING</code>) and <em>Up Next</em> (<code>PLANNED</code>) films with quick status actions.</sub>
    </td>
  </tr>
</table>

### History, Favorites, Analytics & Movie Management

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/05-watched-history.png" alt="CineVault Watched History page listing completed movies with watch dates, ratings, and quoted personal reviews" />
      <br />
      <sub><strong>Watched History</strong> — Chronological log of completed films with recorded watch dates, ratings, and review snippets.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/06-favorites.png" alt="CineVault Favorites page displaying favorited movie cards with quick remove-from-favorites button" />
      <br />
      <sub><strong>Favorites</strong> — Personal shelf of standout films with one-click favorite removal.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/07-statistics.png" alt="CineVault Viewing Statistics page displaying total watch time, Recharts genre donut chart, monthly viewing activity bar chart, and rating distribution" />
      <br />
      <sub><strong>Viewing Statistics</strong> — Total watch time, Recharts genre distribution donut chart, 6-month viewing activity bar chart, and rating breakdown.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/08-add-edit-movie.png" alt="CineVault Add and Edit Movie form with metadata inputs, Poster URL field, and live poster preview" />
      <br />
      <sub><strong>Add / Edit Movie</strong> — Reusable form for creating and editing movie records with live HTTP/HTTPS Poster URL preview.</sub>
    </td>
  </tr>
</table>

---

## Project Overview

CineVault provides a centralized, self-contained workspace for managing a personal film library without external API or database dependencies. The React frontend communicates with an Express REST API, which validates incoming JSON requests and persists records atomically to a local JSON file (`backend/data/movies.json`).

### Scope & Limitations

- **Single-user local application** with no user authentication or multi-user accounts.
- **No external database** — all movie records are persisted locally in `backend/data/movies.json`.
- **No cloud storage or local poster file upload** — movie posters are supplied as direct HTTP/HTTPS image URLs (`posterUrl`) with graceful fallback placeholders when empty or unreachable.
- **No external movie API, streaming, or payment integrations** — movie details are entered and managed manually.

---

## Key Features

- **Full Movie CRUD:** Create, view, edit, and delete movie records through a clean REST API and reusable Add/Edit form.
- **Watch Status & History Tracking:** Organize movies across `PLANNED`, `WATCHING`, and `WATCHED` statuses, with automatic or custom `watchedDate` recording when a film is marked watched.
- **Ratings & Personal Reviews:** Assign or clear 1–10 ratings and write, save, or discard personal reviews directly from the Movie Details workspace.
- **Favorites Management:** Mark and unmark favorite films from Movie Details, Dashboard quick actions, or the dedicated Favorites view.
- **Search, Filtering & Sorting:** Search by title (synced between the top navigation bar and `/movies?search=...`), filter by genre, release year, status, or minimum rating, sort by recency/rating/year/title, and toggle between Grid and List layouts.
- **Dashboard Summary:** Live overview featuring an "Up Next" hero banner, 4 summary stat cards, Recently Added shelf with hover quick actions, Continue Watching queue, Top Rated list, and toast feedback.
- **Viewing Statistics:** Interactive **Recharts** visualizations for Genre Distribution (donut chart) and Monthly Viewing Activity (6-month bar chart), alongside Total Watch Time, Average Runtime, Average Rating, and Rating Distribution bars.
- **Poster URL Preview & Fallbacks:** Live image preview on the Add/Edit form with invalid-URL warnings, plus consistent broken-image fallback placeholders across every page.
- **Responsive Dark Cinematic UI:** Tailored for desktop (`TopNavbar`), tablet, and mobile (`MobileBottomNav`), with an accessible custom delete confirmation modal (Escape key, backdrop dismissal, and scroll lock).

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, React Router DOM 7, Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`) |
| **Data Visualization & Icons** | Recharts, Lucide React |
| **HTTP Client** | Axios |
| **Backend** | Node.js, Express 5, CORS, Dotenv |
| **Data Persistence** | Local JSON file (`backend/data/movies.json`) with serialized atomic writes |
| **Code Quality & Testing** | ESLint 10 (`@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`), Postman Collection |

---

## System Design & Architecture

### 1. Use Case Diagram

Illustrates the core user interactions supported by CineVault, including managing movie records, updating watch status, rating and reviewing films, managing favorites, searching/filtering, and viewing collection statistics.

<p align="center">
  <img src="docs/diagrams/use-case-diagram.jpg" alt="CineVault Use Case Diagram showing user interactions with movie management, watchlist, ratings, reviews, favorites, search, and statistics" width="90%" />
</p>

### 2. Data Flow Diagrams

Depicts how movie data flows between the user, React frontend, Express REST API, validation layer, statistics computation, and local `movies.json` file across **DFD Level 0**, **DFD Level 1**, and **DFD Level 2**.

<p align="center">
  <img src="docs/diagrams/dfd-diagrams.jpg" alt="CineVault Data Flow Diagrams covering DFD Level 0, DFD Level 1, and DFD Level 2" width="90%" />
</p>

### 3. System Architecture Diagram

Shows the layered client–server architecture: the **React + Vite** frontend sends JSON HTTP requests via **Axios** to the **Express 5** backend (routes, controllers, validators, services, and repository), which performs queued, atomic file operations on `backend/data/movies.json`.

<p align="center">
  <img src="docs/diagrams/system-architecture.jpg" alt="CineVault System Architecture Diagram illustrating Browser, React frontend, Express backend layers, and local JSON file persistence" width="90%" />
</p>

---

## Project Structure

```text
Movie-Watchlist/
├── backend/
│   ├── data/
│   │   └── movies.json                  # Persistent local JSON movie store
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── movie.controller.js      # HTTP handlers for movie CRUD
│   │   │   └── statistics.controller.js # HTTP handler for viewing statistics
│   │   ├── middleware/
│   │   │   └── error.middleware.js      # 404 and centralized JSON error handlers
│   │   ├── repositories/
│   │   │   └── movie.repository.js      # Queued, atomic JSON file read/write layer
│   │   ├── routes/
│   │   │   ├── movie.routes.js          # /api/movies routes
│   │   │   └── statistics.routes.js     # /api/statistics route
│   │   ├── services/
│   │   │   ├── movie.service.js         # Movie business logic & filtering
│   │   │   └── statistics.service.js    # Watch time, genre, rating & activity metrics
│   │   ├── validators/
│   │   │   └── movie.validator.js       # Input validation & ValidationError class
│   │   ├── app.js                       # Express application configuration
│   │   └── server.js                    # Server entry point (PORT || 5000)
│   └── package.json
├── docs/
│   ├── diagrams/                        # Architecture, Use Case & DFD diagrams
│   └── screenshots/                     # Application UI screenshots
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── src/
│   │   ├── components/
│   │   │   └── layout/
│   │   │       ├── AppLayout.jsx        # Shared page shell
│   │   │       ├── MobileBottomNav.jsx  # Mobile & tablet bottom navigation
│   │   │       └── TopNavbar.jsx        # Desktop/tablet header, search & interactive logo
│   │   ├── pages/
│   │   │   ├── AllMovies.jsx            # Catalog with filters, sorting & grid/list views
│   │   │   ├── Dashboard.jsx            # Summary cards, Up Next hero & shelves
│   │   │   ├── Favorites.jsx            # Favorited movies shelf
│   │   │   ├── MovieDetails.jsx         # Details, status, rating, review & delete modal
│   │   │   ├── MovieForm.jsx            # Reusable Add / Edit movie form
│   │   │   ├── Statistics.jsx           # Recharts analytics & rating breakdown
│   │   │   ├── Watched.jsx              # Completed movies history & review snippets
│   │   │   └── Watchlist.jsx            # In Progress & Up Next queues
│   │   ├── services/
│   │   │   └── api.js                   # Axios client & poster URL helper
│   │   ├── App.jsx                      # React Router route definitions
│   │   ├── index.css                    # Tailwind CSS v4 theme tokens & base styles
│   │   └── main.jsx                     # React root mount
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── postman/
│   └── Movie Watchlist API.postman_collection.json
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** (v20.19+ or v22.12+ recommended, with built-in `node --watch` support)
- **npm** (bundled with Node.js)
- **Git** (for cloning the repository)
- **Postman** *(optional, for running the included API test collection)*

---

## Installation and Setup

The **backend** and **frontend** servers must run concurrently in **two separate terminals**.

### 1. Clone the Repository

```bash
git clone https://github.com/hirunaOusl/movie-watchlist.git
cd movie-watchlist
```

### 2. Install and Start the Backend Server (Terminal 1)

```bash
cd backend
npm install
npm run dev
```

- Uses `node --watch src/server.js` for development auto-reload (or run `npm start` for standard execution).
- Runs on: **`http://localhost:5000`**

### 3. Install and Start the Frontend Server (Terminal 2)

```bash
cd frontend
npm install
npm run dev
```

- Runs Vite development server on: **`http://localhost:5173`**

### 4. Open in Browser

Visit **`http://localhost:5173`** to launch CineVault.

### Additional Frontend Scripts

```bash
cd frontend
npm run lint     # Run ESLint across the frontend codebase
npm run build    # Build production bundle to frontend/dist
npm run preview  # Preview the production build locally
```

---

## API Documentation

Base URL: **`http://localhost:5000`**  
All request and response bodies use `application/json`.

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check confirming the Express API is running. |
| `GET` | `/api/movies` | Retrieve all movies with optional query filters. |
| `GET` | `/api/movies/:id` | Retrieve a single movie by its UUID. |
| `POST` | `/api/movies` | Create a new movie record after validation. |
| `PUT` | `/api/movies/:id` | Update movie details, watch status, watched date, rating, review, or favorite flag. |
| `DELETE` | `/api/movies/:id` | Permanently delete a movie record by its UUID. |
| `GET` | `/api/statistics` | Return calculated viewing statistics across stored movies. |

### Query Parameters for `GET /api/movies`

| Parameter | Type | Description |
| :--- | :--- | :--- |
| `search` | `string` | Case-insensitive partial match against `title`. |
| `genre` | `string` | Case-insensitive exact match against `genre` (safely skips empty/missing values). |
| `year` | `number` | Exact match against `releaseYear`. |
| `status` | `string` | Exact match against `status` (`PLANNED`, `WATCHING`, or `WATCHED`, case-insensitive). |
| `rating` | `number` | Exact match against numeric `rating` (the frontend provides a minimum-rating filter). |

### Example Request (`POST /api/movies`)

```json
{
  "title": "Interstellar",
  "releaseYear": 2014,
  "genre": "Sci-Fi",
  "duration": 169,
  "director": "Christopher Nolan",
  "posterUrl": "https://example.com/interstellar.jpg",
  "description": "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
  "status": "PLANNED",
  "isFavorite": false
}
```

### Example Response (`GET /api/statistics`)

```json
{
  "success": true,
  "data": {
    "totalMovies": 12,
    "watchedCount": 7,
    "averageRating": 8.43,
    "recentlyAdded": [],
    "genreDistribution": [
      { "genre": "Sci-Fi", "count": 5 }
    ],
    "viewingActivity": [
      { "month": "2026-12", "count": 3 }
    ],
    "totalWatchTime": 940
  }
}
```

---

## Postman API Testing

A ready-to-import Postman collection is included in the repository:

```text
postman/Movie Watchlist API.postman_collection.json
```

### How to Run the Collection

1. Start the backend server (`cd backend && npm run dev`) so it is listening on `http://localhost:5000`.
2. Open **Postman** and import `postman/Movie Watchlist API.postman_collection.json`.
3. Select the **`Movie Watchlist Local`** environment (configured with `baseUrl` set to `http://localhost:5000` and `testMovieId` populated automatically during test execution).
4. Run individual requests or execute the full sequence using the Postman Collection Runner.

### Collection Coverage (20 Requests)

- **Health check:** `GET /api/health`
- **Movie CRUD operations:** Create, read all, read single, update metadata, update watch status (`WATCHING` and `WATCHED`), rating, review, and favorite flag
- **Search and filtering:** `search`, `genre`, `status`, `year`, `rating`, and combined `genre` + `status`
- **Movie statistics:** `GET /api/statistics` structure, numeric ranges, and genre total consistency
- **Validation and error responses:** Non-existent movie (`404`), missing title (`400`), invalid rating `11` (`400`), invalid status (`400`)
- **Delete verification:** Delete created test movie (`200`) and verify subsequent lookup returns `404`

> **Testing Note:** Automated assertions are implemented inside the Postman collection (`pm.test(...)` scripts). No separate automated unit-test or integration-test runner is configured in the project, and the backend `npm test` script is currently a placeholder.

### Postman Collection Test Results

The Postman Collection Runner completed successfully with **58 passed tests and 0 failed tests**.

<p align="center">
  <img src="postman/test%20results.png" alt="Postman Collection Runner showing 58 passed tests and 0 failed tests" width="90%" />
</p>

---

## Data Storage and Data Model

### File-Based Persistence

Movie records are stored in `backend/data/movies.json` and managed by `backend/src/repositories/movie.repository.js`:

- Automatically creates `backend/data/movies.json` initialized with `[]` if the file does not exist.
- Serializes concurrent writes through an in-memory promise queue (`writeQueue`).
- Writes updates to a temporary file (`movies.json.<pid>.<uuid>.tmp`) and atomically replaces `movies.json` using `fs.rename()` to prevent partial writes or file corruption.

### Movie Record Schema

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` (UUID) | Auto-generated unique identifier (`crypto.randomUUID()`). |
| `title` | `string` | Required movie title. |
| `releaseYear` | `number` | Release year of the film. |
| `genre` | `string` | Movie genre/category. |
| `duration` | `number` | Runtime in minutes. |
| `director` | `string` | Optional director name. |
| `posterUrl` | `string` | Optional direct HTTP/HTTPS poster image URL. |
| `description` | `string` | Optional synopsis/summary. |
| `status` | `string` | Watch status: `PLANNED`, `WATCHING`, or `WATCHED`. |
| `rating` | `number \| null` | Optional personal rating from `1` to `10`, or `null` if unrated. |
| `review` | `string` | Optional personal written review. |
| `isFavorite` | `boolean` | Indicates whether the movie is marked as a favorite. |
| `addedDate` | `string` (ISO 8601) | Timestamp when the record was created. |
| `watchedDate` | `string` | Completion date (`YYYY-MM-DD` or ISO timestamp) when `WATCHED`; empty string `""` otherwise. |

---

## Error Handling

### Backend

- **`400 Bad Request` (`ValidationError`):** Returned when the request body is not a valid object, contains unrecognized fields, omits `title`, provides a `status` outside `PLANNED` / `WATCHING` / `WATCHED`, provides a `rating` outside `1–10`, sends a non-boolean `isFavorite`, or submits an empty update payload.
- **`404 Not Found`:** Returned for unknown API routes (`notFoundHandler`) or requests targeting a non-existent movie `id`.
- **`500 Internal Server Error`:** Handled by the centralized `errorHandler` middleware in `backend/src/middleware/error.middleware.js`, returning a consistent `{ "success": false, "message": "..." }` JSON payload.

### Frontend

- Displays dedicated loading states (spinners and skeleton cards), empty-collection prompts, and clear API error messages with **Try Again** / **Retry request** actions.
- Handles empty, malformed, or unreachable `posterUrl` values gracefully via `getPosterUrl()` and `onError` handlers, rendering fallback placeholders without breaking page layouts.

---

## Author

**Hiruna Kaushika Mudannayake**  
Bachelor of Software Engineering (Honours)  
The Open University of Sri Lanka
