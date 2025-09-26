<!-- components/OrdersTable.vue -->
<template>
  <div class="orders-table-container">
    <div class="table-header">
      <h3>📋 Таблица заказов</h3>
      <div class="table-actions">
        <button @click="exportToCSV" class="export-btn">📥 Экспорт в CSV</button>
      </div>
    </div>

    <div class="table-wrapper">
      <table class="orders-table">
        <thead>
          <tr>
            <th @click="sortBy('g_number')" class="sortable">
              Номер заказа
              <span v-if="sortField === 'g_number'" class="sort-icon">
                {{ sortOrder === 'asc' ? '↑' : '↓' }}
              </span>
            </th>
            <th @click="sortBy('date')" class="sortable">
              Дата
              <span v-if="sortField === 'date'" class="sort-icon">
                {{ sortOrder === 'asc' ? '↑' : '↓' }}
              </span>
            </th>
            <th>Артикул</th>
            <th>Бренд</th>
            <th @click="sortBy('total_price')" class="sortable">
              Сумма
              <span v-if="sortField === 'total_price'" class="sort-icon">
                {{ sortOrder === 'asc' ? '↑' : '↓' }}
              </span>
            </th>
            <th>Скидка</th>
            <th>Склад</th>
            <th>Регион</th>
            <th>Статус</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="order in sortedOrders"
            :key="order.g_number"
            :class="{ canceled: order.is_cancel }"
          >
            <td class="order-number">{{ order.g_number }}</td>
            <td>{{ formatDate(order.date) }}</td>
            <td>{{ order.supplier_article }}</td>
            <td>{{ order.brand }}</td>
            <td class="price">{{ formatCurrency(order.total_price) }}</td>
            <td class="discount">{{ order.discount_percent }}%</td>
            <td>{{ order.warehouse_name }}</td>
            <td>{{ order.oblast }}</td>
            <td>
              <span class="status-badge" :class="order.is_cancel ? 'canceled' : 'active'">
                {{ order.is_cancel ? 'Отменен' : 'Активен' }}
              </span>
            </td>
            <td>
              <button @click="viewDetails(order)" class="action-btn view">👁️</button>
              <button v-if="!order.is_cancel" @click="cancelOrder(order)" class="action-btn cancel">
                ❌
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="!orders.length" class="empty-table">📭 Нет данных для отображения</div>
  </div>
</template>
<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  orders: {
    type: Array,
    required: true,
    default: () => [],
  },
})

const emit = defineEmits(['viewDetails', 'cancelOrder'])

const sortField = ref('date')
const sortOrder = ref('desc')

const sortedOrders = computed(() => {
  return [...props.orders].sort((a, b) => {
    let aValue = a[sortField.value]
    let bValue = b[sortField.value]

    // Приводим к числам если это цены
    if (sortField.value === 'total_price') {
      aValue = parseFloat(aValue) || 0
      bValue = parseFloat(bValue) || 0
    }

    if (sortOrder.value === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
    }
  })
})

const sortBy = (field) => {
  if (sortField.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortOrder.value = 'desc'
  }
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('ru-RU')
}

const formatCurrency = (amount) => {
  if (!amount) return '0 ₽'
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
  }).format(parseFloat(amount))
}

const viewDetails = (order) => {
  emit('viewDetails', order)
}

const cancelOrder = (order) => {
  emit('cancelOrder', order)
}

const exportToCSV = () => {
  const headers = [
    'Номер',
    'Дата',
    'Артикул',
    'Бренд',
    'Сумма',
    'Скидка',
    'Склад',
    'Регион',
    'Статус',
  ]
  const csvData = props.orders.map((order) => [
    order.g_number,
    order.date,
    order.supplier_article,
    order.brand,
    order.total_price,
    order.discount_percent + '%',
    order.warehouse_name,
    order.oblast,
    order.is_cancel ? 'Отменен' : 'Активен',
  ])

  const csvContent = [headers, ...csvData]
    .map((row) => row.map((field) => `"${field}"`).join(','))
    .join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)

  link.setAttribute('href', url)
  link.setAttribute('download', `orders_${new Date().toISOString().split('T')[0]}.csv`)
  link.style.visibility = 'hidden'

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
</script>

<style scoped>
.orders-table-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #eee;
}

.table-header h3 {
  margin: 0;
  color: #333;
}

.export-btn {
  padding: 8px 16px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.export-btn:hover {
  background: #45a049;
}

.table-wrapper {
  overflow-x: auto;
}

.orders-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.orders-table th,
.orders-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.orders-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #333;
  position: sticky;
  top: 0;
}

.sortable {
  cursor: pointer;
  user-select: none;
}

.sortable:hover {
  background: #e9ecef;
}

.sort-icon {
  margin-left: 5px;
  font-weight: bold;
}

.orders-table tbody tr:hover {
  background: #f8f9fa;
}

.orders-table tbody tr.canceled {
  opacity: 0.6;
  background: #fff5f5;
}

.order-number {
  font-family: monospace;
  font-weight: 600;
}

.price {
  font-weight: 600;
  color: #2e7d32;
}

.discount {
  color: #ed6c02;
  font-weight: 600;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.status-badge.active {
  background: #e8f5e8;
  color: #2e7d32;
}

.status-badge.canceled {
  background: #ffebee;
  color: #d32f2f;
}

.action-btn {
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin: 0 2px;
  font-size: 12px;
}

.action-btn.view {
  background: #e3f2fd;
  color: #1976d2;
}

.action-btn.cancel {
  background: #ffebee;
  color: #d32f2f;
}

.action-btn:hover {
  opacity: 0.8;
}

.empty-table {
  padding: 40px;
  text-align: center;
  color: #666;
  font-size: 16px;
}
</style>
