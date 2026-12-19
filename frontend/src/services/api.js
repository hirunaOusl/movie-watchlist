
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
})

export const getPosterUrl = (posterUrl) => {
  if (!posterUrl || typeof posterUrl !== 'string') return ''

  const trimmed = posterUrl.trim()
  if (!trimmed) return ''

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed
  }

  return ''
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
