import api from '../api/axios'
export const getMe = () => api.get('/auth/me/')
export const changePassword = (data) => api.post('/auth/change-password/', data)
export const getUsers = () => api.get('/auth/users/')
export const createUser = (data) => api.post('/auth/users/', data)
export const deleteUser = (id) => api.delete(`/auth/users/${id}/`)
