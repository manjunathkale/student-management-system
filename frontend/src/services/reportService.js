import api from '../api/axios'

export const exportExcel = (params) =>
  api.get('/reports/export/excel/', { params, responseType: 'blob' })

export const exportPDF = (params) =>
  api.get('/reports/export/pdf/', { params, responseType: 'blob' })

export const importCSV = (file) => {
  const fd = new FormData()
  fd.append('file', file)
  return api.post('/reports/import/csv/', fd, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export const downloadCSVTemplate = () =>
  api.get('/reports/template/csv/', { responseType: 'blob' })

export const getActivityLogs = (params) => api.get('/logs/', { params })
