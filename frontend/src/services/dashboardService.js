import api from '../api/axios'
export const getDashboardStats = () => api.get('/dashboard/stats/')
export const getDepartmentDetail = (department) =>
  api.get('/dashboard/department/', { params: department ? { department } : {} })
