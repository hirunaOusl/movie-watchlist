import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Film,
  Heart,
  LoaderCircle,
  Pencil,
  Star,
  Trash2,
} from 'lucide-react'
import api, { getMovieById, getPosterUrl, deleteMovie } from '../services/api'

const STATUS_STEPS = ['PLANNED', 'WATCHING', 'WATCHED']

const statusBadgeStyles = {
  PLANNED: 'bg-[#003061] text-[#D5E3FF]',
  WATCHING: 'bg-[#3C2F00] text-[#FFF0CA]',
  WATCHED: 'bg-[#0F2E1B] text-[#BBF7D0]',
}

const activeStatusButtonStyles = {
  PLANNED: 'bg-[#003061] border-[#3F91F8] text-[#D5E3FF]',
  WATCHING: 'bg-[#3C2F00] border-[#FACC15] text-[#FFF0CA]',
  WATCHED: 'bg-[#0F2E1B] border-[#22C55E] text-[#BBF7D0]',
}

function formatAddedDate(dateValue) {
  if (!dateValue) return ''
  const parsed = new Date(dateValue)
  if (Number.isNaN(parsed.getTime())) return ''
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function MovieDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [movie, setMovie] = useState(null)
  const [posterError, setPosterError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [isModalVisible, setIsModalVisible] = useState(false)
  const closeTimerRef = useRef(null)
  const cancelButtonRef = useRef(null)

  const [status, setStatus] = useState('PLANNED')
  const [watchedDate, setWatchedDate] = useState('')
  const [rating, setRating] = useState(null)
  const [review, setReview] = useState('')
  const [savingReview, setSavingReview] = useState(false)
  const [updatingField, setUpdatingField] = useState(false)

  const syncFromMovie = (data) => {
    setMovie(data)
    setRating(data.rating ?? null)
    setReview(data.review || '')
    setStatus(data.status || 'PLANNED')
    setWatchedDate(data.watchedDate ? data.watchedDate.slice(0, 10) : '')
  }

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        setLoading(true)
        setError('')
        setPosterError(false)
        const data = await getMovieById(id)
        syncFromMovie(data)
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load movie details.')
      } finally {
        setLoading(false)
      }
    }

    fetchMovie()
  }, [id])

  const patchMovie = async (updates, fallbackMessage) => {
    try {
      setUpdatingField(true)
      setError('')
      const response = await api.put(`/movies/${id}`, updates)
      const updated = response.data.data
      setMovie(updated)
      return updated
    } catch (err) {
      setError(err.response?.data?.message || fallbackMessage)
      return null
    } finally {
      setUpdatingField(false)
    }
  }

  const handleFavoriteToggle = async () => {
    if (!movie) return
    const nextFavorite = !movie.isFavorite
    setMovie((prev) => ({ ...prev, isFavorite: nextFavorite }))

    const updated = await patchMovie(
      { isFavorite: nextFavorite },
      'Failed to update favorite status.'
    )

    if (!updated) {
      setMovie((prev) => ({ ...prev, isFavorite: !nextFavorite }))
    }
  }

  const handleStatusSelect = async (nextStatus) => {
    if (nextStatus === status && movie?.status === nextStatus) return

    const prevStatus = status
    const prevWatchedDate = watchedDate
    const nextDate =
      nextStatus === 'WATCHED'
        ? watchedDate || new Date().toISOString().slice(0, 10)
        : ''

    setStatus(nextStatus)
    setWatchedDate(nextDate)

    const updated = await patchMovie(
      {
        status: nextStatus,
        watchedDate: nextDate,
      },
      'Failed to update watch status.'
    )

    if (updated) {
      setStatus(updated.status || nextStatus)
      setWatchedDate(updated.watchedDate ? updated.watchedDate.slice(0, 10) : '')
    } else {
      setStatus(prevStatus)
      setWatchedDate(prevWatchedDate)
    }
  }

  const handleWatchedDateChange = async (nextDate) => {
    const prevWatchedDate = watchedDate
    setWatchedDate(nextDate)

    if (status !== 'WATCHED') return

    const updated = await patchMovie(
      {
        status: 'WATCHED',
        watchedDate: nextDate,
      },
      'Failed to update watched date.'
    )

    if (updated) {
      setWatchedDate(updated.watchedDate ? updated.watchedDate.slice(0, 10) : '')
    } else {
      setWatchedDate(prevWatchedDate)
    }
  }

  const handleRatingSelect = async (selectedValue) => {
    const prevRating = rating
    const nextRating = rating === selectedValue ? null : selectedValue
    setRating(nextRating)

    const updated = await patchMovie(
      { rating: nextRating },
      'Failed to update rating.'
    )

    if (updated) {
      setRating(updated.rating ?? null)
    } else {
      setRating(prevRating)
    }
  }

  const handleDiscardReview = () => {
    setReview(movie?.review || '')
    setError('')
  }

  const handleSaveReview = async () => {
    try {
      setSavingReview(true)
      setError('')

      const response = await api.put(`/movies/${id}`, {
        status,
        rating,
        review,
        watchedDate: status === 'WATCHED' ? watchedDate : '',
      })

      syncFromMovie(response.data.data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to save review. Please try again.'
      )
    } finally {
      setSavingReview(false)
    }
  }

  const openDeleteModal = () => {
    if (!movie || deleting) return
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    setShowDeleteModal(true)
    requestAnimationFrame(() => {
      setIsModalVisible(true)
    })
  }

  const closeDeleteModal = useCallback(() => {
    if (deleting) return
    setIsModalVisible(false)
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
    }
    closeTimerRef.current = setTimeout(() => {
      setShowDeleteModal(false)
      closeTimerRef.current = null
    }, 180)
  }, [deleting])

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!showDeleteModal) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    cancelButtonRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeDeleteModal()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [showDeleteModal, closeDeleteModal])

  const handleConfirmDelete = async () => {
    if (!movie || deleting) return

    try {
      setDeleting(true)
      setError('')
      await deleteMovie(id)
      setIsModalVisible(false)
      setShowDeleteModal(false)
      navigate('/movies', { replace: true })
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to delete movie. Please try again.'
      )
      setDeleting(false)
      setIsModalVisible(false)
      setShowDeleteModal(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center text-text-muted">
        Loading movie details...
      </div>
    )
  }

  if (!movie) {
    return (
      <div className="flex min-h-96 flex-col items-center justify-center gap-4 text-center">
        <Film size={42} className="text-text-muted" />
        <p className="text-sm text-[#F87171]">{error || 'Movie not found.'}</p>
        <button
          onClick={() => navigate('/movies')}
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Back to Movies
        </button>
      </div>
    )
  }

  const posterSrc = getPosterUrl(movie.posterUrl)
  const formattedAddedDate = formatAddedDate(movie.addedDate)
  const hasUnsavedReview = review !== (movie.review || '')

  return (
    <div className="-mx-4 -mt-6 flex flex-col md:-mx-6 md:-mt-8">
      {/* Contextual Header */}
      <header className="border-b border-[#3B475C] bg-background">
        <div className="mx-auto flex min-h-[80px] max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2 lg:px-8">
          <Link
            to="/movies"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-sm font-semibold text-[#A3ABBF] transition hover:bg-[#141C2B] hover:text-[#F9FAFB]"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            <span>Back to Movies</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleFavoriteToggle}
              aria-label="Toggle favorite"
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#3B475C] bg-surface px-4 text-sm font-semibold transition hover:bg-[#3B475C] ${
                movie.isFavorite ? 'text-primary' : 'text-[#A3ABBF]'
              }`}
            >
              <Heart
                className={`h-4 w-4 ${movie.isFavorite ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span className="text-[#F9FAFB]">
                {movie.isFavorite ? 'Favorited' : 'Favorite'}
              </span>
            </button>

            <Link
              to={`/movies/${movie.id}/edit`}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#6E798B] bg-surface px-4 text-sm font-semibold text-[#F9FAFB] transition hover:bg-[#3B475C]"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>Edit</span>
            </Link>

            <button
              type="button"
              onClick={openDeleteModal}
              disabled={deleting}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#F87171] bg-[#690005] px-4 text-sm font-semibold text-[#FFDAD6] transition hover:bg-[#690003] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{deleting ? 'Deleting...' : 'Delete'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Width Backdrop Header */}
      <section className="relative overflow-hidden border-b border-[#3B475C] bg-[#141C2B]">
        {posterSrc && !posterError && (
          <img
            src={posterSrc}
            alt={`${movie.title} backdrop`}
            onError={() => setPosterError(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-25 blur-md"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />

        <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col gap-5 px-4 py-6 sm:flex-row sm:items-end lg:gap-8 lg:px-8 lg:py-7">
          <div className="shrink-0">
            <div className="aspect-[2/3] w-32 overflow-hidden rounded-2xl border border-[#3B475C] bg-surface shadow-2xl sm:w-40 lg:w-44">
              {posterSrc && !posterError ? (
                <img
                  src={posterSrc}
                  alt={`${movie.title} poster`}
                  onError={() => setPosterError(true)}
                  className="h-full w-full bg-surface object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-[#A3ABBF]">
                  <Film size={48} />
                  <span className="px-3 text-center text-xs">
                    No Poster Available
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-3 pb-1">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-[0.4px] ${
                  statusBadgeStyles[status] || 'bg-surface text-[#A3ABBF]'
                }`}
              >
                {status}
              </span>
              {formattedAddedDate && (
                <span className="text-sm text-[#A3ABBF] tabular-nums">
                  Added {formattedAddedDate}
                </span>
              )}
            </div>

            <h1 className="text-[28px] leading-[36px] font-bold tracking-[-0.25px] text-[#F9FAFB] lg:text-[44px] lg:leading-[52px] lg:tracking-[-0.5px]">
              {movie.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-base text-[#A3ABBF] tabular-nums">
              {movie.releaseYear && <span>{movie.releaseYear}</span>}
              {movie.genre && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{movie.genre}</span>
                </>
              )}
              {movie.duration && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{movie.duration} min</span>
                </>
              )}
              {movie.director && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Directed by {movie.director}</span>
                </>
              )}
            </div>

            {movie.description && (
              <p className="max-w-prose text-pretty text-base leading-6 text-[#F9FAFB]">
                {movie.description}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Error Alert Banner (if an update fails) */}
      {error && (
        <div className="mx-auto mt-6 w-full max-w-[1440px] px-4 lg:px-8">
          <div className="rounded-xl border border-[#F87171] bg-[#690005]/60 px-4 py-3 text-sm text-[#FFDAD6]">
            {error}
          </div>
        </div>
      )}

      {/* Interactive Tracking & Review Workspace */}
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-8 px-4 py-10 lg:grid-cols-12 lg:px-8">
        {/* Left Column: Status Stepper, Watched Date, 10-Step Rating */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Status Stepper */}
          <section className="flex flex-col gap-4 rounded-2xl border border-[#3B475C] bg-surface p-6">
            <h2 className="text-lg font-semibold text-[#F9FAFB]">
              Watch status
            </h2>

            <div
              className="grid grid-cols-3 gap-2"
              role="group"
              aria-label="Watch status stepper"
            >
              {STATUS_STEPS.map((step) => {
                const isActive = status === step
                return (
                  <button
                    key={step}
                    type="button"
                    aria-pressed={isActive}
                    disabled={updatingField}
                    onClick={() => handleStatusSelect(step)}
                    className={`min-h-[44px] cursor-pointer rounded-xl border px-3 text-xs font-semibold tracking-[0.25px] transition ${
                      isActive
                        ? activeStatusButtonStyles[step]
                        : 'border-[#3B475C] bg-[#141C2B] text-[#A3ABBF] hover:text-[#F9FAFB]'
                    }`}
                  >
                    {step}
                  </button>
                )
              })}
            </div>

            {/* Watched Date Picker */}
            {status === 'WATCHED' && (
              <label className="flex flex-col gap-2 pt-2">
                <span className="text-xs font-semibold tracking-[0.25px] text-[#F9FAFB]">
                  Watched date
                </span>
                <input
                  type="date"
                  value={watchedDate}
                  onChange={(e) => handleWatchedDateChange(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#6E798B] bg-[#141C2B] px-4 py-2 text-sm text-[#F9FAFB] tabular-nums outline-none focus:border-primary focus:ring-1 focus:ring-primary [color-scheme:dark]"
                />
              </label>
            )}
          </section>

          {/* 10-Step Rating Selector */}
          <section className="flex flex-col gap-4 rounded-2xl border border-[#3B475C] bg-surface p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#F9FAFB]">
                Your rating
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#141C2B] px-3 py-1 text-sm font-semibold text-rating tabular-nums">
                <Star className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{rating != null ? `${rating} / 10` : '— / 10'}</span>
              </span>
            </div>

            <div
              className="grid grid-cols-5 gap-2"
              role="radiogroup"
              aria-label="Rating from 1 to 10"
            >
              {Array.from({ length: 10 }, (_, idx) => idx + 1).map((value) => {
                const isSelected = rating != null && value <= rating
                return (
                  <button
                    key={value}
                    type="button"
                    aria-checked={rating === value}
                    role="radio"
                    onClick={() => handleRatingSelect(value)}
                    className={`min-h-[44px] cursor-pointer rounded-xl text-sm font-semibold tabular-nums transition-colors duration-150 ${
                      isSelected
                        ? 'bg-rating text-[#101827]'
                        : 'border border-[#3B475C] bg-[#141C2B] text-[#A3ABBF] hover:border-rating/60 hover:text-[#F9FAFB]'
                    }`}
                  >
                    {value}
                  </button>
                )
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Personal Review Editor */}
        <section className="flex flex-col gap-4 rounded-2xl border border-[#3B475C] bg-surface p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[#F9FAFB]">
              Personal review
            </h2>
            <span className="text-sm text-[#A3ABBF]">
              {savingReview
                ? 'Saving...'
                : hasUnsavedReview
                  ? 'Unsaved changes'
                  : 'Saved locally to movies.json'}
            </span>
          </div>

          <label className="flex flex-1 flex-col gap-2">
            <span className="sr-only">Write or edit your review</span>
            <textarea
              rows={8}
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="Write your thoughts, standout moments, or critique about this movie..."
              className="min-h-[220px] w-full flex-1 resize-y rounded-xl border border-[#6E798B] bg-[#141C2B] p-4 text-base leading-relaxed text-[#F9FAFB] outline-none placeholder:text-[#A3ABBF]/60 focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleDiscardReview}
              disabled={!hasUnsavedReview || savingReview}
              className="min-h-[44px] cursor-pointer rounded-xl bg-[#3B475C] px-5 py-2.5 text-sm font-semibold text-[#F9FAFB] transition hover:bg-[#6E798B] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Discard changes
            </button>
            <button
              type="button"
              onClick={handleSaveReview}
              disabled={savingReview}
              className="min-h-[44px] cursor-pointer rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-[#F9FAFB] transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {savingReview ? 'Saving...' : 'Save review'}
            </button>
          </div>
        </section>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div
          onClick={closeDeleteModal}
          className={`fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm transition-opacity duration-200 ease-out ${
            isModalVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-movie-modal-title"
            aria-describedby="delete-movie-modal-description"
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-2xl border border-[#3B475C] bg-surface p-6 shadow-2xl transition-all duration-200 ease-out ${
              isModalVisible
                ? 'translate-y-0 scale-100 opacity-100'
                : 'translate-y-2 scale-95 opacity-0'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#F87171]/30 bg-[#690005]/70 text-[#F87171]">
                <Trash2 className="h-6 w-6" aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <h2
                  id="delete-movie-modal-title"
                  className="text-lg font-semibold text-[#F9FAFB]"
                >
                  Delete Movie?
                </h2>
                <p className="mt-1 truncate text-sm font-semibold text-[#FFDAD6]">
                  {movie.title}
                </p>
                <p
                  id="delete-movie-modal-description"
                  className="mt-2 text-sm leading-relaxed text-[#A3ABBF]"
                >
                  Are you sure you want to delete this movie? This action cannot
                  be undone.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#3B475C] pt-5 sm:flex-row sm:justify-end">
              <button
                ref={cancelButtonRef}
                type="button"
                onClick={closeDeleteModal}
                disabled={deleting}
                className="min-h-[44px] cursor-pointer rounded-xl border border-[#3B475C] bg-[#141C2B] px-5 py-2.5 text-sm font-semibold text-[#F9FAFB] transition hover:border-[#6E798B] hover:bg-[#3B475C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E798B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-[#F9FAFB] transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <LoaderCircle
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Delete Movie</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MovieDetails
