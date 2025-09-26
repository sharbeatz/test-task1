<!-- components/OrdersChart.vue -->
<template>
  <div class="charts-container">
    <div class="chart-section">
      <h3>📈 Продажи по дням</h3>
      <div ref="salesChart" class="chart"></div>
    </div>

    <div class="chart-section">
      <h3>🏷️ Топ брендов по выручке</h3>
      <div ref="brandsChart" class="chart"></div>
    </div>

    <div class="chart-section">
      <h3>📊 Распределение по складам</h3>
      <div ref="warehouseChart" class="chart"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  chartData: {
    type: Object,
    required: true,
  },
})

const salesChart = ref(null)
const brandsChart = ref(null)
const warehouseChart = ref(null)

let salesInstance = null
let brandsInstance = null
let warehouseInstance = null

const initCharts = () => {
  if (salesChart.value) {
    salesInstance = echarts.init(salesChart.value)
  }
  if (brandsChart.value) {
    brandsInstance = echarts.init(brandsChart.value)
  }
  if (warehouseChart.value) {
    warehouseInstance = echarts.init(warehouseChart.value)
  }

  updateCharts()
}

const updateCharts = () => {
  // График продаж по дням
  if (salesInstance && props.chartData.dailySales.length) {
    const option = {
      tooltip: {
        trigger: 'axis',
        formatter: '{b}<br/>Выручка: {c} ₽',
      },
      xAxis: {
        type: 'category',
        data: props.chartData.dailySales.map((item) => item.date),
        axisLabel: {
          rotate: 45,
        },
      },
      yAxis: {
        type: 'value',
        name: 'Рубли',
      },
      series: [
        {
          data: props.chartData.dailySales.map((item) => item.total),
          type: 'line',
          smooth: true,
          itemStyle: {
            color: '#1976d2',
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(25, 118, 210, 0.3)' },
              { offset: 1, color: 'rgba(25, 118, 210, 0.1)' },
            ]),
          },
        },
      ],
    }
    salesInstance.setOption(option)
  }

  // График топ брендов
  if (brandsInstance && props.chartData.brandDistribution.length) {
    const option = {
      tooltip: {
        trigger: 'axis',
        formatter: (params) => {
          const data = params[0]
          return `${data.name}<br/>Выручка: ${data.value} ₽<br/>Заказов: ${data.data.count}`
        },
      },
      xAxis: {
        type: 'category',
        data: props.chartData.brandDistribution.map((item) => item.brand.substring(0, 15)),
        axisLabel: {
          rotate: 45,
        },
      },
      yAxis: {
        type: 'value',
        name: 'Рубли',
      },
      series: [
        {
          data: props.chartData.brandDistribution.map((item) => ({
            value: item.total,
            count: item.count,
          })),
          type: 'bar',
          itemStyle: {
            color: '#4caf50',
          },
        },
      ],
    }
    brandsInstance.setOption(option)
  }

  // График складов
  if (warehouseInstance && props.chartData.warehouseDistribution.length) {
    const option = {
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)',
      },
      series: [
        {
          name: 'Склады',
          type: 'pie',
          radius: '70%',
          data: props.chartData.warehouseDistribution.map((item, index) => ({
            value: item.count,
            name: item.warehouse,
            itemStyle: {
              color: echarts.color.modifyHSL('#ff9800', index * 30),
            },
          })),
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        },
      ],
    }
    warehouseInstance.setOption(option)
  }
}

const resizeCharts = () => {
  salesInstance?.resize()
  brandsInstance?.resize()
  warehouseInstance?.resize()
}

onMounted(() => {
  initCharts()
  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCharts)
  salesInstance?.dispose()
  brandsInstance?.dispose()
  warehouseInstance?.dispose()
})

watch(
  () => props.chartData,
  () => {
    updateCharts()
  },
  { deep: true },
)

watch([salesChart, brandsChart, warehouseChart], () => {
  initCharts()
})
</script>

<style scoped>
.charts-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.chart-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.chart-section h3 {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 16px;
}

.chart {
  height: 300px;
  width: 100%;
}
</style>
