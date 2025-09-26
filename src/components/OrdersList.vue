<!-- components/OrdersList.vue -->
<template>
  <div class="orders-list">
    <div v-if="loading" class="loading">⏳ Загрузка заказов...</div>

    <div v-else-if="error" class="error">
      ❌ Ошибка: {{ error }}
      <button @click="$emit('fetchOrders')" class="retry-btn">Повторить попытку</button>
    </div>

    <div v-else-if="orders.length > 0" class="orders-container">
      <div class="orders-header">
        <h2>📦 Заказы ({{ totalOrders }})</h2>
        <div class="pagination">
          <button @click="prevPage" :disabled="filters.page === 1">← Назад</button>
          <span>Страница {{ filters.page }}</span>
          <button @click="nextPage">Вперед →</button>
        </div>
      </div>

      <div class="filters-info">
        <p>Период: {{ filters.dateFrom }} - {{ filters.dateTo }}</p>
      </div>

      <div class="orders-grid">
        <div
          v-for="order in orders"
          :key="order.g_number"
          class="order-card"
          :class="{ canceled: order.is_cancel }"
        >
          <div class="order-header">
            <h3>Заказ #{{ order.g_number }}</h3>
            <span v-if="order.is_cancel" class="cancel-badge">Отменен</span>
          </div>

          <div class="order-details">
            <div class="detail-row">
              <span class="label">Дата заказа:</span>
              <span class="value">{{ formatDate(order.date) }}</span>
            </div>

            <div class="detail-row">
              <span class="label">Артикул:</span>
              <span class="value">{{ order.supplier_article }}</span>
            </div>

            <div class="detail-row">
              <span class="label">Размер:</span>
              <span class="value">{{ order.tech_size }}</span>
            </div>

            <div class="detail-row">
              <span class="label">Цена:</span>
              <span class="value price">{{ formatCurrency(order.total_price) }}</span>
            </div>

            <div class="detail-row">
              <span class="label">Скидка:</span>
              <span class="value discount">{{ order.discount_percent }}%</span>
            </div>

            <div class="detail-row">
              <span class="label">Склад:</span>
              <span class="value">{{ order.warehouse_name }}</span>
            </div>

            <div class="detail-row">
              <span class="label">Регион:</span>
              <span class="value">{{ order.oblast }}</span>
            </div>

            <div class="detail-row">
              <span class="label">Бренд:</span>
              <span class="value">{{ order.brand }}</span>
            </div>

            <div class="detail-row">
              <span class="label">Категория:</span>
              <span class="value">{{ order.category }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty">
      📭 Заказы не найдены
      <p>Попробуйте изменить даты или параметры фильтрации</p>
      <button @click="$emit('fetchOrders')" class="retry-btn">Обновить</button>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  orders: {
    type: Array,
    required: true,
    default: () => [],
  },
  loading: Boolean,
  error: String,
  filters: Object,
  totalOrders: Number,
})

const emit = defineEmits(['fetchOrders', 'nextPage', 'prevPage'])

const nextPage = () => emit('nextPage')
const prevPage = () => emit('prevPage')

const formatDate = (dateString) => {
  if (!dateString) return 'Не указана'
  return new Date(dateString).toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const formatCurrency = (amount) => {
  if (!amount) return '0 ₽'
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
  }).format(parseFloat(amount))
}
</script>

<style scoped>
.orders-list {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.loading,
.error,
.empty {
  text-align: center;
  padding: 60px 20px;
  font-size: 18px;
  background: white;
  border-radius: 8px;
  margin: 20px 0;
}

.error {
  color: #d32f2f;
  background: #ffebee;
}

.empty {
  color: #666;
}

.retry-btn {
  margin-top: 15px;
  padding: 10px 20px;
  background: #1976d2;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.retry-btn:hover {
  background: #1565c0;
}

.orders-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.filters-info {
  background: #f5f5f5;
  padding: 15px;
  border-radius: 5px;
  margin-bottom: 20px;
}

.pagination {
  display: flex;
  align-items: center;
  gap: 15px;
}

.pagination button {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: white;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.3s;
}

.pagination button:hover:not(:disabled) {
  background: #1976d2;
  color: white;
}

.pagination button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.orders-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
}

.order-card {
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.order-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.order-card.canceled {
  opacity: 0.7;
  background: #f5f5f5;
  border-color: #ffcdd2;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.order-header h3 {
  margin: 0;
  color: #1976d2;
  font-size: 16px;
}

.cancel-badge {
  background: #f44336;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: bold;
}

.order-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.label {
  font-weight: 600;
  color: #666;
  font-size: 14px;
}

.value {
  color: #333;
  font-size: 14px;
}

.value.price {
  font-weight: bold;
  color: #2e7d32;
}

.value.discount {
  color: #ed6c02;
  font-weight: bold;
}
</style>
