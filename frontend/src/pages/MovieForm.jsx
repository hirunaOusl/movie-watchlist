import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Film } from 'lucide-react'
import { getMovieById, getPosterUrl } from '../services/api'
import api from '../services/api'

const initialForm = {
  title: '',
  releaseYear: '',
  genre: '',
  duration: '',
  director: '',
  posterUrl: '',
  description: '',
  status: 'PLANNED',
  isFavorite: false,
  watchedDate: '',
}

function MovieForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const [form, setForm] = useState(initialForm)
  const [existingUploadedPoster, setExistingUploadedPoster] = useState('')
  const [selectedPoster, setSelectedPoster] = useState(null)
  const [posterPreview, setPosterPreview] = useState('')
  const [previewError, setPreviewError] = useState(false)
  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    return () => {
      if (posterPreview && posterPreview.startsWith('blob:')) {
        URL.revokeObjectURL(posterPreview)
      }
    }
  }, [posterPreview])

  useEffect(() => {
    if (!isEditing) return

    const fetchMovie = async () => {
      try {
        const movie = await getMovieById(id)
        const trimmedPoster = movie.posterUrl?.trim() || ''
        const isUploadedPath =
          Boolean(trimmedPoster) && !/^(https?:|blob:|data:)/i.test(trimmedPoster)

        setExistingUploadedPoster(isUploadedPath ? trimmedPoster : '')
        setForm({
          title: movie.title || '',
          releaseYear: movie.releaseYear || '',
          genre: movie.genre || '',
          duration: movie.duration || '',
          director: movie.director || '',
          posterUrl: isUploadedPath ? '' : trimmedPoster,
          description: movie.description || '',
          status: movie.status || 'PLANNED',
          isFavorite: Boolean(movie.isFavorite),
          watchedDate: movie.watchedDate || '',
        })
        setPreviewError(false)
        setPosterPreview(getPosterUrl(trimmedPoster))
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load movie.')
      } finally {
        setLoading(false)
      }
    }

    fetchMovie()
  }, [id, isEditing])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handlePosterChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) {
      setSelectedPoster(null)
      setPreviewError(false)
      setPosterPreview(getPosterUrl(form.posterUrl.trim() || existingUploadedPoster))
      return
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPG, PNG, or WEBP image.')
      e.target.value = ''
      setSelectedPoster(null)
      setPreviewError(false)
      setPosterPreview(getPosterUrl(form.posterUrl.trim() || existingUploadedPoster))
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB.')
      e.target.value = ''
      setSelectedPoster(null)
      setPreviewError(false)
      setPosterPreview(getPosterUrl(form.posterUrl.trim() || existingUploadedPoster))
      return
    }

    setError('')
    setPreviewError(false)
    setSelectedPoster(file)
    setPosterPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const payload = {
        ...form,
        releaseYear: Number(form.releaseYear),
        duration: Number(form.duration),
        director: form.director.trim(),
        posterUrl: form.posterUrl.trim() || existingUploadedPoster,
        description: form.description.trim(),
        watchedDate: form.watchedDate || '',
        }

        const formData = new FormData()

        Object.entries(payload).forEach(([key, value]) => {
        formData.append(key, value)
        })

        if (selectedPoster) {
        formData.append('poster', selectedPoster)
        }

    try {
      setSaving(true)

      if (isEditing) {
        await api.put(`/movies/${id}`, formData)
        navigate(`/movies/${id}`)
      } else {
        const response = await api.post('/movies', formData)
        navigate(`/movies/${response.data.data.id}`)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save movie. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-outline bg-surface-low px-4 py-3 text-sm text-text-main outline-none transition placeholder:text-text-muted focus:border-primary'

  const labelClass = 'mb-2 block text-sm font-medium text-text-main'

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center text-text-muted">
        Loading movie...
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to={isEditing ? `/movies/${id}` : '/movies'}
          className="rounded-lg border border-outline p-2.5 text-text-muted transition hover:border-primary hover:text-white"
        >
          <ArrowLeft size={19} />
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-text-main">
            {isEditing ? 'Edit Movie' : 'Add New Movie'}
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            {isEditing
              ? 'Update your movie information.'
              : 'Add a movie to your personal collection.'}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-7 rounded-xl border border-outline bg-surface p-5 sm:p-7"
      >
        <section className="space-y-5">
          <div className="flex items-center gap-2">
            <Film size={19} className="text-primary" />
            <h2 className="font-semibold text-text-main">Movie Information</h2>
          </div>

          <div>
            <label className={labelClass}>Movie Title *</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              className={inputClass}
              placeholder="Enter movie title"
              required
              maxLength={150}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Release Year *</label>
              <input
                name="releaseYear"
                type="number"
                value={form.releaseYear}
                onChange={handleChange}
                className={inputClass}
                placeholder="e.g. 2024"
                min="1888"
                max="2100"
                required
              />
            </div>

            <div>
              <label className={labelClass}>Genre *</label>
              <input
                name="genre"
                value={form.genre}
                onChange={handleChange}
                className={inputClass}
                placeholder="e.g. Action, Drama"
                required
              />
            </div>

            <div>
              <label className={labelClass}>Duration (minutes) *</label>
              <input
                name="duration"
                type="number"
                value={form.duration}
                onChange={handleChange}
                className={inputClass}
                placeholder="e.g. 120"
                min="1"
                required
              />
            </div>

            <div>
              <label className={labelClass}>Director</label>
              <input
                name="director"
                value={form.director}
                onChange={handleChange}
                className={inputClass}
                placeholder="Director name"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
                <label className={labelClass}>Upload Movie Poster</label>

                <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePosterChange}
                className="block w-full text-sm text-text-muted file:mr-4 file:rounded-lg file:border-0 file:bg-primary file:px-4 file:py-2.5 file:font-semibold file:text-white hover:file:bg-primary-hover"
                />

                <p className="mt-2 text-xs text-text-muted">
                JPG, PNG or WEBP. Maximum size: 5MB.
                </p>
            </div>

            {posterPreview && (
                <div className="w-48">
                <p className={labelClass}>Poster Preview</p>
                {previewError ? (
                  <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 text-xs text-yellow-300">
                    Could not load image from this URL. Please paste a direct image URL (ending in .jpg, .png, or .webp) instead of a webpage link, or upload an image file above.
                  </div>
                ) : (
                  <img
                      src={posterPreview}
                      alt="Movie poster preview"
                      onError={() => setPreviewError(true)}
                      className="aspect-[2/3] w-40 rounded-lg border border-outline object-cover"
                  />
                )}
                </div>
            )}

            <div>
                <label className={labelClass}>Or Poster URL</label>
                <input
                name="posterUrl"
                type="url"
                value={form.posterUrl}
                onChange={(e) => {
                    handleChange(e)
                    if (!selectedPoster) {
                    setPreviewError(false)
                    setPosterPreview(
                      getPosterUrl(e.target.value.trim() || existingUploadedPoster)
                    )
                    }
                }}
                className={inputClass}
                placeholder="https://example.com/poster.jpg"
                />
            </div>
            </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              className={`${inputClass} min-h-28 resize-y`}
              placeholder="Write a short movie description..."
              rows={4}
            />
          </div>
        </section>

        <div className="border-t border-outline" />

        <section className="space-y-5">
          <h2 className="font-semibold text-text-main">Watch Information</h2>

          <div>
            <label className={labelClass}>Watch Status *</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="PLANNED">Planned</option>
              <option value="WATCHING">Watching</option>
              <option value="WATCHED">Watched</option>
            </select>
          </div>

          {form.status === 'WATCHED' && (
            <div>
              <label className={labelClass}>Watched Date</label>
              <input
                name="watchedDate"
                type="date"
                value={form.watchedDate ? form.watchedDate.slice(0, 10) : ''}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          )}

          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-outline p-4">
            <input
              type="checkbox"
              name="isFavorite"
              checked={form.isFavorite}
              onChange={handleChange}
              className="h-4 w-4 accent-primary"
            />
            <span className="text-sm font-medium text-text-main">
              Add to Favorites
            </span>
          </label>
        </section>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-outline pt-5 sm:flex-row">
          <Link
            to={isEditing ? `/movies/${id}` : '/movies'}
            className="rounded-lg border border-outline px-6 py-3 text-center text-sm font-semibold text-text-muted transition hover:bg-surface-low hover:text-white"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Movie'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default MovieForm
