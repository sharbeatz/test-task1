<!-- components/Pagination.vue -->
<template>
  <div class="pagination" v-if="totalPages > 1">
    <button @click="goToPage(currentPage - 1)" :disabled="currentPage === 1" class="pagination-btn">
      ← Назад
    </button>

    <div class="pagination-pages">
      <button
        v-for="page in visiblePages"
        :key="page"
        @click="goToPage(page)"
        :class="{
          'pagination-btn': true,
          active: page === currentPage,
        }"
      >
        {{ page }}
      </button>

      <span v-if="showEllipsis" class="pagination-ellipsis">...</span>
    </div>

    <button
      @click="goToPage(currentPage + 1)"
      :disabled="currentPage === totalPages"
      class="pagination-btn"
    >
      Вперед →
    </button>

    <div class="pagination-info">
      Страница {{ currentPage }} из {{ totalPages }} (всего {{ totalItems }} записей)
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  currentPage: {
    type: Number,
    required: true,
  },
  totalPages: {
    type: Number,
    required: true,
  },
  totalItems: {
    type: Number,
    required: true,
  },
  maxVisiblePages: {
    type: Number,
    default: 5,
  },
})

const emit = defineEmits(['pageChange'])

const visiblePages = computed(() => {
  const pages = []
  let start = Math.max(1, props.currentPage - Math.floor(props.maxVisiblePages / 2))
  let end = Math.min(props.totalPages, start + props.maxVisiblePages - 1)

  start = Math.max(1, end - props.maxVisiblePages + 1)

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  return pages
})

const showEllipsis = computed(() => {
  return (
    props.totalPages > props.maxVisiblePages &&
    visiblePages.value[visiblePages.value.length - 1] < props.totalPages
  )
})

const goToPage = (page) => {
  if (page >= 1 && page <= props.totalPages) {
    emit('pageChange', page)
  }
}
</script>

<style scoped>
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  padding: 20px;
  background: white;
  border-top: 1px solid #eee;
}

.pagination-pages {
  display: flex;
  gap: 5px;
}

.pagination-btn {
  padding: 8px 12px;
  border: 1px solid #ddd;
  background: white;
  cursor: pointer;
  border-radius: 4px;
  min-width: 40px;
  transition: all 0.3s;
}

.pagination-btn:hover:not(:disabled) {
  background: #1976d2;
  color: white;
  border-color: #1976d2;
}

.pagination-btn.active {
  background: #1976d2;
  color: white;
  border-color: #1976d2;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-ellipsis {
  padding: 8px 5px;
  color: #666;
}

.pagination-info {
  margin-left: 20px;
  color: #666;
  font-size: 14px;
}
</style>
