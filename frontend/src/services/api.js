
import axios from 'axios'

export const BACKEND_URL = 'http://localhost:5000'

const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
})

export const getPosterUrl = (posterUrl) => {
  if (!posterUrl || typeof posterUrl !== 'string') return ''

  const trimmed = posterUrl.trim()
  if (!trimmed) return ''

  if (/^(https?:|blob:|data:)/i.test(trimmed)) {
    return trimmed
  }

  const normalizedPath = trimmed.replace(/\\/g, '/')
  return `${BACKEND_URL}${normalizedPath.startsWith('/') ? '' : '/'}${normalizedPath}`
}

export const getMovies = async (params = {}) => {
  const response = await api.get('/movies', { params })
  return response.data.data
}

export const getMovieById = async (id) => {
  const response = await api.get(`/movies/${id}`)
  return response.data.data
}

export const deleteMovie = async (id) => {
  const response = await api.delete(`/movies/${id}`)
  return response.data
}

export const getStatistics = async () => {
  const response = await api.get('/statistics')
  return response.data.data
}

export default api
