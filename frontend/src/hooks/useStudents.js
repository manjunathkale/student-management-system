import { useState, useEffect, useCallback } from 'react'
import { getStudents } from '../services/studentService'

export function useStudents(initialParams = {}) {
  const [students, setStudents] = useState([])
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [params, setParams] = useState(initialParams)

  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await getStudents(params)
      setStudents(data.results || data)
      setCount(data.count || (data.results ? data.results.length : data.length))
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load students')
    } finally {
      setLoading(false)
    }
  }, [params])

  useEffect(() => { fetch() }, [fetch])

  return { students, count, loading, error, params, setParams, refetch: fetch }
}
