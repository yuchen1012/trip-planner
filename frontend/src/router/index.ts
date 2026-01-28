import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue')
    },
    {
      path: '/plan',
      name: 'plan',
      component: () => import('@/views/PlanView.vue')
    },
    {
      path: '/day/:dayIndex',
      name: 'day-detail',
      component: () => import('@/views/DayDetailView.vue'),
      props: true
    }
  ]
})

export default router
