
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

export const getMovies = async (params = {}) => {
  const response = await api.get('/movies', { params })
  return response.data.data
}

export const getMovieById = async (id) => {
  const response = await api.get(`/movies/${id}`)
  return response.data.data
}

export const getStatistics = async () => {
  const response = await api.get('/statistics')
  return response.data.data
}

export default api
