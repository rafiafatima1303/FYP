import { useState, useEffect, useCallback } from 'react'
import { doctorService } from '../services/api'
import { doctors as localDoctors } from '../data/doctors'

export function useDoctors(initialFilters = {}) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState({
    search: '',
    specialty: 'All Specialties',
    location: 'All Areas',
    availableToday: false,
    ...initialFilters,
  })

  const fetchDoctors = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {}
      if (filters.search) params.search = filters.search
      if (filters.specialty && filters.specialty !== 'All Specialties') {
        params.specialty = filters.specialty
      }
      if (filters.availableToday) params.availableToday = true

      const res = await doctorService.getAll(params)
      let result = res.data.doctors || []

      if (filters.location && filters.location !== 'All Areas') {
        result = result.filter(d => d.area === filters.location)
      }

      setData(result)
    } catch (err) {
      console.warn('Backend unavailable, using local data')
      let result = [...localDoctors]

      if (filters.search) {
        const q = filters.search.toLowerCase()
        result = result.filter(d =>
          d.name.toLowerCase().includes(q) ||
          d.specialty.toLowerCase().includes(q) ||
          d.area.toLowerCase().includes(q) ||
          d.tags.some(t => t.toLowerCase().includes(q))
        )
      }

      if (filters.specialty && filters.specialty !== 'All Specialties') {
        result = result.filter(d => d.specialty === filters.specialty)
      }

      if (filters.location && filters.location !== 'All Areas') {
        result = result.filter(d => d.area === filters.location)
      }

      if (filters.availableToday) {
        result = result.filter(d => d.availableToday)
      }

      setData(result)
      setError(null)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchDoctors()
  }, [fetchDoctors])

  return { doctors: data, loading, error, filters, setFilters, refetch: fetchDoctors }
}

