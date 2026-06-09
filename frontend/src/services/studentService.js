import api from '../api/axios'

export const getStudents = (params) => api.get('/students/', { params })
export const getStudent = (id) => api.get(`/students/${id}/`)
export const createStudent = (data) => api.post('/students/', data, {
  headers: { 'Content-Type': 'multipart/form-data' }
})
export const updateStudent = (id, data) => api.patch(`/students/${id}/`, data, {
  headers: { 'Content-Type': 'multipart/form-data' }
})
export const deleteStudent = (id) => api.delete(`/students/${id}/`)
export const hardDeleteStudent = (id) => api.delete(`/students/${id}/hard-delete/`)
export const activateStudent = (id) => api.patch(`/students/${id}/activate/`)
