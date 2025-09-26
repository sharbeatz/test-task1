// router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import OrdersPage from '@/views/OrdersPage.vue'

const routes = [
  {
    path: '/',
    redirect: '/orders' // перенаправление с главной на заказы
  },
  {
    path: '/orders',
    name: 'Orders',
    component: OrdersPage
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router