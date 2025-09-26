// composables/useOrdersAdvanced.js
import { ref, reactive, computed } from 'vue'
import { api } from '@/utils/api'

export function useOrdersAdvanced() {
  // Основные состояния
  const orders = ref([])
  const loading = ref(false)
  const error = ref(null)
  const totalOrders = ref(0)

  // Фильтры
  const filters = reactive({
    dateFrom: '2024-01-01',
    dateTo: '2024-12-31',
    page: 1,
    limit: 50,
    warehouse: '',
    brand: '',
    status: 'all', // all, active, canceled
  })

  // Данные для графиков
  const chartData = ref({
    dailySales: [],
    brandDistribution: [],
    warehouseDistribution: [],
    priceDistribution: [],
  })

  // Вычисляемые свойства
  const filteredOrders = computed(() => {
    let filtered = orders.value

    // Фильтр по складу
    if (filters.warehouse) {
      filtered = filtered.filter((order) =>
        order.warehouse_name.toLowerCase().includes(filters.warehouse.toLowerCase()),
      )
    }

    // Фильтр по бренду
    if (filters.brand) {
      filtered = filtered.filter((order) =>
        order.brand.toLowerCase().includes(filters.brand.toLowerCase()),
      )
    }

    // Фильтр по статусу
    if (filters.status === 'active') {
      filtered = filtered.filter((order) => !order.is_cancel)
    } else if (filters.status === 'canceled') {
      filtered = filtered.filter((order) => order.is_cancel)
    }

    return filtered
  })

  const paginatedOrders = computed(() => {
    const start = (filters.page - 1) * filters.limit
    const end = start + parseInt(filters.limit)
    return filteredOrders.value.slice(start, end)
  })

  const totalPages = computed(() => {
    return Math.ceil(filteredOrders.value.length / filters.limit)
  })

  // Методы
  const fetchOrders = async () => {
    loading.value = true
    error.value = null

    try {
      const response = await api.getOrders(filters)

      if (response.data && Array.isArray(response.data)) {
        orders.value = response.data
        totalOrders.value = response.data.length
        prepareChartData()
        console.log('✅ Данные загружены:', orders.value.length)
      }
    } catch (err) {
      error.value = err.message
      console.error('❌ Ошибка:', err)
    } finally {
      loading.value = false
    }
  }

  const prepareChartData = () => {
    if (!orders.value.length) return

    // График 1: Продажи по дням
    const dailySales = {}
    orders.value.forEach((order) => {
      if (order.is_cancel) return

      const date = order.date.split(' ')[0] // Берем только дату
      const price = parseFloat(order.total_price) || 0

      dailySales[date] = (dailySales[date] || 0) + price
    })

    chartData.value.dailySales = Object.entries(dailySales)
      .map(([date, total]) => ({ date, total }))
      .sort((a, b) => a.date.localeCompare(b.date))

    // График 2: Распределение по брендам
    const brandStats = {}
    orders.value.forEach((order) => {
      if (order.is_cancel) return

      const brand = order.brand || 'Неизвестно'
      const price = parseFloat(order.total_price) || 0

      if (!brandStats[brand]) {
        brandStats[brand] = { count: 0, total: 0 }
      }
      brandStats[brand].count++
      brandStats[brand].total += price
    })

    chartData.value.brandDistribution = Object.entries(brandStats)
      .map(([brand, stats]) => ({
        brand,
        count: stats.count,
        total: stats.total,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10) // Топ 10 брендов

    // График 3: Распределение по складам
    const warehouseStats = {}
    orders.value.forEach((order) => {
      const warehouse = order.warehouse_name || 'Неизвестно'
      warehouseStats[warehouse] = (warehouseStats[warehouse] || 0) + 1
    })

    chartData.value.warehouseDistribution = Object.entries(warehouseStats)
      .map(([warehouse, count]) => ({ warehouse, count }))
      .sort((a, b) => b.count - a.count)
  }

  const updateFilters = (newFilters) => {
    Object.assign(filters, newFilters)
    filters.page = 1 // Сбрасываем на первую страницу
  }

  const nextPage = () => {
    if (filters.page < totalPages.value) {
      filters.page++
    }
  }

  const prevPage = () => {
    if (filters.page > 1) {
      filters.page--
    }
  }

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages.value) {
      filters.page = page
    }
  }

  const resetFilters = () => {
    Object.assign(filters, {
      dateFrom: '2024-01-01',
      dateTo: '2024-12-31',
      page: 1,
      limit: 50,
      warehouse: '',
      brand: '',
      status: 'all',
    })
  }

  // Загружаем данные при инициализации
  fetchOrders()

  return {
    // Данные
    orders: paginatedOrders,
    allOrders: filteredOrders,
    loading,
    error,
    filters,
    totalOrders,
    chartData,

    // Пагинация
    pagination: {
      currentPage: computed(() => filters.page),
      totalPages,
      limit: computed(() => parseInt(filters.limit)),
    },

    // Методы
    fetchOrders,
    updateFilters,
    nextPage,
    prevPage,
    goToPage,
    resetFilters,
  }
}
