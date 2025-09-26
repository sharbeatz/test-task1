// utils/api.js
const BASE_URL = 'http://109.73.206.144:6969/api'
const API_KEY = 'E6kUTYrYwZq2tN4QEtyzsbEBk3ie'

export const api = {
  async getOrders(params = {}) {
    const defaultParams = {
      dateFrom: '2024-01-01',
      dateTo: '2024-12-31',
      page: 1,
      limit: 50,
      key: API_KEY,
    }

    const queryParams = new URLSearchParams({
      ...defaultParams,
      ...params,
    })

    const url = `${BASE_URL}/orders?${queryParams}`

    try {
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error('❌ Ошибка при запросе:', error)
      throw error
    }
  },
}
