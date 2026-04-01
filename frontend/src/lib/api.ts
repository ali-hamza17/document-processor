import axios from 'axios'
import { auth } from './auth'

export const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

// Attach access token
api.interceptors.request.use((config) => {
  const token = auth.getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = auth.getRefreshToken()
      if (refresh) {
        try {
          const { data } = await axios.post('/api/v1/auth/refresh', { refresh_token: refresh })
          auth.setTokens(data.access_token, data.refresh_token)
          original.headers.Authorization = `Bearer ${data.access_token}`
          return api(original)
        } catch {
          auth.clear()
          window.location.href = '/login'
        }
      } else {
        auth.clear()
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  },
)

// --- Auth ---
export const login = (email: string, password: string) =>
  api.post('/auth/login', { email, password }).then((r) => r.data)

export const register = (data: {
  email: string
  password: string
  full_name: string
  organization_name: string
}) => api.post('/auth/register', data).then((r) => r.data)

export const getMe = () => api.get('/auth/me').then((r) => r.data)

// --- Documents ---
export const uploadDocument = (file: File, onProgress?: (pct: number) => void) => {
  const form = new FormData()
  form.append('file', file)
  return api
    .post('/documents/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100))
      },
    })
    .then((r) => r.data)
}

export const listDocuments = (page = 1, pageSize = 20, status?: string) =>
  api.get('/documents', { params: { page, page_size: pageSize, status } }).then((r) => r.data)

export const getDocument = (id: string) => api.get(`/documents/${id}`).then((r) => r.data)

export const deleteDocument = (id: string) => api.delete(`/documents/${id}`)

// --- API Keys ---
export const listApiKeys = () => api.get('/api-keys').then((r) => r.data)
export const createApiKey = (name: string) =>
  api.post('/api-keys', { name }).then((r) => r.data)
export const revokeApiKey = (id: string) => api.delete(`/api-keys/${id}`)

// --- Org ---
export const getMyOrg = () => api.get('/organizations/me').then((r) => r.data)

// --- Usage ---
export const getUsage = (days = 30) =>
  api.get('/usage', { params: { days } }).then((r) => r.data)
