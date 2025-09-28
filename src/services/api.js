import axios from 'axios'


const BASE_URL = import.meta.env.VITE_API_BASE_URL

if (!BASE_URL) {
  console.error('VITE_API_BASE_URL no está definida en las variables de entorno')
}

const API_BASE_URL = BASE_URL+'/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const serverService = {
  async getAll() {
    const response = await api.get('/servers')
    return response.data
  },

  async create(formData) {
    const response = await api.post('/servers', formData, {
      headers: { 
        'Content-Type': 'multipart/form-data',
        'Accept': 'application/json'
      }
    })
    return response.data
  },

  async update(id, formData) {
    // Para Laravel, si usas PUT con FormData, necesitas _method
    formData.append('_method', 'PUT')
    
    const response = await api.post(`/servers/${id}`, formData, {
      headers: { 
        'Content-Type': 'multipart/form-data',
        'Accept': 'application/json'
      }
    })
    return response.data
  },

  async delete(id) {
    await api.delete(`/servers/${id}`)
  },

  async reorder(servers) {
    await api.post('/servers/reorder', { servers })
  }
}