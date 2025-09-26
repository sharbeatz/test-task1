<!-- views/OrdersPage.vue -->
<template>
  <div class="orders-page">
    <div class="page-header">
      <h1>📦 Система управления заказами</h1>
      <p>Аналитика и управление заказами в реальном времени</p>
    </div>

    <!-- Фильтры -->
    <div class="filters-section">
      <h3>🔍 Фильтры и поиск</h3>
      <div class="filters-grid">
        <div class="filter-group">
          <label>Дата с:</label>
          <input type="date" v-model="filters.dateFrom" @change="applyFilters" />
        </div>

        <div class="filter-group">
          <label>Дата по:</label>
          <input type="date" v-model="filters.dateTo" @change="applyFilters" />
        </div>

        <div class="filter-group">
          <label>Склад:</label>
          <input
            type="text"
            v-model="filters.warehouse"
            placeholder="Введите склад"
            @input="debouncedApplyFilters"
          />
        </div>

        <div class="filter-group">
          <label>Бренд:</label>
          <input
            type="text"
            v-model="filters.brand"
            placeholder="Введите бренд"
            @input="debouncedApplyFilters"
          />
        </div>

        <div class="filter-group">
          <label>Статус:</label>
          <select v-model="filters.status" @change="applyFilters">
            <option value="all">Все заказы</option>
            <option value="active">Только активные</option>
            <option value="canceled">Только отмененные</option>
          </select>
        </div>

        <div class="filter-group">
          <label>На странице:</label>
          <select v-model="filters.limit" @change="applyFilters">
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </select>
        </div>

        <div class="filter-actions">
          <button @click="applyFilters" class="filter-btn apply">🔍 Применить</button>
          <button @click="resetFilters" class="filter-btn reset">🔄 Сбросить</button>
          <button @click="fetchOrders" class="filter-btn refresh">📥 Обновить данные</button>
        </div>
      </div>
    </div>

    <!-- Статистика -->
    <div class="stats-section" v-if="!loading">
      <div class="stat-card">
        <div class="stat-icon">📦</div>
        <div class="stat-info">
          <div class="stat-value">{{ totalOrders }}</div>
          <div class="stat-label">Всего заказов</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">💰</div>
        <div class="stat-info">
          <div class="stat-value">{{ formatCurrency(totalRevenue) }}</div>
          <div class="stat-label">Общая выручка</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">✅</div>
        <div class="stat-info">
          <div class="stat-value">{{ activeOrders }}</div>
          <div class="stat-label">Активных заказов</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">❌</div>
        <div class="stat-info">
          <div class="stat-value">{{ canceledOrders }}</div>
          <div class="stat-label">Отмененных заказов</div>
        </div>
      </div>
    </div>

    <!-- Графики -->
    <OrdersChart :chartData="chartData" v-if="!loading && allOrders.length" />

    <!-- Таблица -->
    <OrdersTable :orders="orders" @viewDetails="viewOrderDetails" @cancelOrder="cancelOrder" />

    <!-- Пагинация -->
    <Pagination
      :current-page="pagination.currentPage"
      :total-pages="pagination.totalPages"
      :total-items="allOrders.length"
      @pageChange="goToPage"
      v-if="!loading"
    />

    <!-- Загрузка -->
    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner"></div>
      <p>Загрузка данных...</p>
    </div>

    <!-- Ошибка -->
    <div v-if="error" class="error-message">
      ❌ Ошибка: {{ error }}
      <button @click="fetchOrders" class="retry-btn">Повторить попытку</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useOrdersAdvanced } from '@/composables/useOrdersAdvanced'
import OrdersChart from '@/components/OrdersChart.vue'
import OrdersTable from '@/components/OrdersTable.vue'
import Pagination from '@/components/Pagination.vue'

const {
  orders,
  allOrders,
  loading,
  error,
  filters,
  totalOrders,
  chartData,
  pagination,
  fetchOrders,
  updateFilters,
  goToPage,
  resetFilters,
} = useOrdersAdvanced()

// Вычисляемая статистика
const totalRevenue = computed(() => {
  return allOrders.value
    .filter((order) => !order.is_cancel)
    .reduce((sum, order) => sum + (parseFloat(order.total_price) || 0), 0)
})

const activeOrders = computed(() => {
  return allOrders.value.filter((order) => !order.is_cancel).length
})

const canceledOrders = computed(() => {
  return allOrders.value.filter((order) => order.is_cancel).length
})

// Дебаунс для поиска
let searchTimeout = null
const debouncedApplyFilters = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(applyFilters, 500)
}

const applyFilters = () => {
  updateFilters({ ...filters })
}

const viewOrderDetails = (order) => {
  console.log('Просмотр заказа:', order)
  // Здесь можно открыть модальное окно с деталями
  alert(
    `Детали заказа #${order.g_number}\nСумма: ${order.total_price} ₽\nСтатус: ${order.is_cancel ? 'Отменен' : 'Активен'}`,
  )
}

const cancelOrder = (order) => {
  if (confirm(`Вы уверены, что хотите отменить заказ #${order.g_number}?`)) {
    console.log('Отмена заказа:', order)
    // Здесь можно отправить запрос на отмену
    alert(`Заказ #${order.g_number} отменен`)
  }
}

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
  }).format(amount)
}

onMounted(() => {
  console.log('🚀 Страница заказов инициализирована')
})
</script>

<style scoped>
.orders-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 20px;
}

.page-header {
  background: white;
  padding: 30px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.page-header h1 {
  margin: 0 0 10px 0;
  color: #1976d2;
  font-size: 28px;
}

.page-header p {
  margin: 0;
  color: #666;
  font-size: 16px;
}

.filters-section {
  background: white;
  padding: 25px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.filters-section h3 {
  margin: 0 0 20px 0;
  color: #333;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  align-items: end;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-group label {
  font-weight: 600;
  font-size: 14px;
  color: #555;
}

.filter-group input,
.filter-group select {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.filter-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 10px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  white-space: nowrap;
}

.filter-btn.apply {
  background: #1976d2;
  color: white;
}

.filter-btn.reset {
  background: #ff9800;
  color: white;
}

.filter-btn.refresh {
  background: #4caf50;
  color: white;
}

.filter-btn:hover {
  opacity: 0.9;
}

.stats-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  font-size: 32px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #1976d2;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #1976d2;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.error-message {
  background: #ffebee;
  color: #d32f2f;
  padding: 20px;
  border-radius: 8px;
  text-align: center;
  margin: 20px 0;
}

.retry-btn {
  margin-top: 10px;
  padding: 8px 16px;
  background: #d32f2f;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
</style>
